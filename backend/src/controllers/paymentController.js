const StudentFees = require('../model/StudentFeesModel');
const Fees = require('../model/FeesModel');
const Student = require('../model/StudentModel');
const Class = require('../model/ClassModel');
const TermConfig = require('../model/TermConfigModel');
const Notification = require('../model/NotificationModel');
const PaymentTransaction = require('../model/PaymentTransactionModel');
const { calculateFees, checkCurrentTerm } = require('../utils/functions');
const { Op } = require('sequelize');
const { updatePaymentStatuses } = require('../auto/crons');


const paymentController = {

    async syncPayments(req, res) {
        try {
            const result = await updatePaymentStatuses();
            res.status(200).json(result);
        } catch (error) {
            console.error('Manual sync error:', error);
            res.status(500).json({ success: false, message: 'Sync failed', error: error.message });
        }
    },

    async addPayment(req, res) {
        try {
            const { student, billId, term, method, discount, discount_type, user_id, payment_type, amount_paid } = req.body;

            // Validate required fields
            if (!student || !term || !billId || !method) {
                return res.status(400).json({ message: "All fields are required." });
            }

            // Check student exists
            const existingStudent = await Student.findByPk(student);
            if (!existingStudent) {
                return res.status(404).json({ message: `Student not found with this ID` });
            }

            // Check bill_id is globally unique
            const existingBillId = await StudentFees.findOne({ where: { bill_id: billId } });
            if (existingBillId) {
                return res.status(409).json({
                    success: false,
                    message: `Bill ID "${billId}" has already been used. Please enter a unique Bill ID.`
                });
            }

            // Get student's fees amount
            const studentWithFees = await Student.findOne({
                where: { id: student },
                include: [{
                    model: Class,
                    as: 'classStudent',
                    include: [{
                        model: Fees,
                        as: 'feesClass',
                        attributes: ['id', 'amount', 'service_charge']
                    }]
                }]
            });

            if (!studentWithFees?.classStudent?.feesClass) {
                return res.status(400).json({ message: "Student's class or fees not found" });
            }

            const feeAmount = studentWithFees.classStudent.feesClass.amount;
            const serviceCharge = studentWithFees.classStudent.feesClass.service_charge || 0;
            const originalFee = parseFloat(feeAmount) + parseFloat(serviceCharge);
            // For arrears-only payment, skip term discount recalculation entirely
            // The existing term records already have the correct discount stored
            let discountedFee;
            if (payment_type === 'arrears') {
                // Don't calculate a new discountedFee – we won't create/update a term record
                discountedFee = 0;
            } else {
                discountedFee = calculateFees(feeAmount, discount, discount_type, serviceCharge);
            }

            // Check whether the selected term already has a record in the database
            // This determines whether we're paying a new term vs. settling an existing partial payment
            let existingTermRecord = null;
            if (payment_type !== 'arrears') {
                existingTermRecord = await StudentFees.findOne({
                    where: { student, term: term }
                });
            }
            const termAlreadyExists = !!existingTermRecord;

            // Determine pay amount (new money handed over)
            // KEY FIX: If the term already exists (e.g. was partially paid), the student's
            // `arrears` field already tracks ONLY the remaining balance for that term.
            // Adding discountedFee on top would double-count the fee.
            // Only add discountedFee to the calculation when creating a brand-new term record.
            let payAmount;
            if (payment_type === 'partial' || payment_type === 'arrears') {
                payAmount = parseFloat(amount_paid);
            } else if (termAlreadyExists) {
                // Term exists → student.arrears already reflects the real remaining balance
                payAmount = Math.max(0, existingStudent.arrears || 0);
            } else {
                // Brand-new term → total owed = new term fee + any prior arrears
                const totalOwed = discountedFee + (existingStudent.arrears || 0);
                payAmount = Math.max(0, totalOwed);
            }
            if (isNaN(payAmount)) payAmount = 0;

            // Total funds available to distribute = new money + any existing credit
            let existingCredit = (existingStudent.arrears && existingStudent.arrears < 0) ? Math.abs(existingStudent.arrears) : 0;
            let totalFundsToDistribute = payAmount + existingCredit;

            // For arrears-only: only distribute to already-existing unpaid terms (do NOT create/touch current term)
            if (payment_type !== 'arrears') {
                if (!existingTermRecord) {
                    // Create a new term record
                    existingTermRecord = await StudentFees.create({
                        student: student,
                        bill_id: discountedFee === 0 ? billId : null,
                        fees: originalFee,
                        discount: discount || 0,
                        discounted_amount: discountedFee,
                        paid_amount: 0,
                        method: discountedFee === 0 ? method : null,
                        term: term,
                        payed_date: discountedFee === 0 ? new Date() : null,
                        status: discountedFee === 0 ? "paid" : "not paid"
                    });
                } else {
                    // Term already exists — only update discount info if it hasn't been partially paid yet.
                    // If a partial payment exists, preserve the existing discounted_amount to avoid
                    // recalculating balance incorrectly.
                    const hasPartialPayment = existingTermRecord.paid_amount > 0;
                    if (!hasPartialPayment) {
                        existingTermRecord.fees = originalFee;
                        existingTermRecord.discount = discount || 0;
                        existingTermRecord.discounted_amount = discountedFee;
                    }

                    const effectiveFee = hasPartialPayment
                        ? parseFloat(existingTermRecord.discounted_amount)
                        : discountedFee;

                    if (existingTermRecord.paid_amount >= effectiveFee || effectiveFee === 0) {
                        existingTermRecord.status = "paid";
                        if (effectiveFee === 0) existingTermRecord.payed_date = new Date();
                    }
                    await existingTermRecord.save();
                }
            }

            // Now get all unpaid terms to distribute payment
            const allUnpaidTerms = await StudentFees.findAll({
                where: {
                    student: student,
                    status: {
                        [Op.in]: ["not paid", "pending", "partial paid"]
                    }
                },
                order: [['createdAt', 'ASC']] // Oldest first
            });

            let remainingPayment = totalFundsToDistribute;

            for (let record of allUnpaidTerms) {
                if (remainingPayment <= 0) break;

                // Make sure to use discounted_amount if present, else fallback to fees
                const finalTermFee = record.discounted_amount !== undefined ? record.discounted_amount : record.fees;
                const amountNeeded = finalTermFee - record.paid_amount;
                
                if (amountNeeded <= 0) continue;

                if (remainingPayment >= amountNeeded) {
                    // Pay this term fully
                    record.paid_amount = finalTermFee;
                    record.status = "paid";
                    record.payed_date = new Date();
                    
                    if (record.term === term || !record.bill_id) {
                        record.bill_id = billId;
                        record.method = method;
                    }

                    await PaymentTransaction.create({
                        student_fee_id: record.id,
                        bill_id: billId,
                        amount_paid: amountNeeded,
                        method: method,
                        payed_date: new Date()
                    });

                    remainingPayment -= amountNeeded;
                } else {
                    // Pay partially
                    record.paid_amount += remainingPayment;
                    record.status = "partial paid";
                    record.payed_date = new Date();
                    
                    if (record.term === term || !record.bill_id) {
                        record.bill_id = billId;
                        record.method = method;
                    }

                    await PaymentTransaction.create({
                        student_fee_id: record.id,
                        bill_id: billId,
                        amount_paid: remainingPayment,
                        method: method,
                        payed_date: new Date()
                    });

                    remainingPayment = 0;
                }
                await record.save();
            }

            // Recalculate total arrears
            const allRemainingTerms = await StudentFees.findAll({
                where: {
                    student: student,
                    status: {
                        [Op.in]: ["not paid", "pending", "partial paid"]
                    }
                }
            });

            let newArrears = 0;
            allRemainingTerms.forEach(record => {
                const finalTermFee = record.discounted_amount !== undefined ? record.discounted_amount : record.fees;
                newArrears += (finalTermFee - record.paid_amount);
            });

            if (remainingPayment > 0) {
                newArrears -= remainingPayment;
            }

            // Update student arrears
            existingStudent.arrears = newArrears;
            await existingStudent.save();

            await Notification.create({
                user_id: user_id,
                message: "Payment details have been updated.",
                is_read: false,
                type: "payment_updated"
            });

            return res.status(200).json({
                success: true,
                message: "Payment processed successfully",
            });

        } catch (error) {
            console.error('Error in addPayment:', error);
            return res.status(500).json({
                message: "Internal server error",
                error: error.message
            });
        }
    },

    async searchPayment(req, res) {
        try {
            const { searchTerm } = req.body;

            let whereCondition = {};
            if (searchTerm && searchTerm.trim() !== "") {
                whereCondition = {
                    [Op.or]: [
                        { term: { [Op.like]: `%${searchTerm}%` } },
                        { bill_id: { [Op.like]: `%${searchTerm}%` } },
                        { status: { [Op.like]: `%${searchTerm}%` } },
                        // Correct way to search in associated model
                        { '$studentTFees.register_no$': { [Op.like]: `%${searchTerm}%` } },
                        { '$studentTFees.first_name$': { [Op.like]: `%${searchTerm}%` } },
                        { '$studentTFees.last_name$': { [Op.like]: `%${searchTerm}%` } }
                    ]
                }
            }

            let payments = await StudentFees.findAll({
                where: whereCondition,
                include: [{
                    model: Student,
                    as: 'studentTFees',
                    attributes: ['id', 'first_name', 'last_name', 'register_no'],
                    include: [{
                        model: Class,
                        as: 'classStudent',
                        attributes: ['id', 'name']
                    }]
                }],
                attributes: ['id', 'term', 'bill_id', 'payed_date', 'fees', 'discount', 'discounted_amount', 'paid_amount', 'method', 'status', 'createdAt'],
                order: [['createdAt', 'DESC']]
            });

            res.status(200).json({
                success: true,
                message: searchTerm ? "Payements fetch with search term" : "All paymentd fetched",
                data: payments
            });
        } catch (error) {
            console.error('Error fetching payments:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    },

    async getStudentPayments(req, res) {
        try {
            const { id } = req.params;

            const existingStudent = await Student.findByPk(id);
            if (!existingStudent) {
                return res.status(404).json({ message: `There is no any student in this id` });
            }

            const student = await Student.findOne({
                where: { id },
                include: [
                    {
                        model: StudentFees,
                        as: 'feesTStudent',
                        attributes: ['id', 'term', 'bill_id', 'payed_date', 'fees', 'discount', 'discounted_amount', 'paid_amount', 'method', 'status', 'createdAt'],
                        include: [{
                            model: PaymentTransaction,
                            as: 'transactions',
                            attributes: ['id', 'bill_id', 'amount_paid', 'method', 'payed_date']
                        }]
                    },
                    {
                        model: Class,
                        as: 'classStudent',
                        attributes: ['id', 'name']
                    }
                ],
                attributes: ['id', 'first_name', 'last_name', 'register_no', 'religion', 'thired_or_upper', 'teacher_child', 'class', 'arrears']
            });
            
            if (!student) {
                return res.status(404).json({ message: `Student not found` });
            }

            const studentData = {
                id: student.id,
                first_name: student.first_name,
                last_name: student.last_name,
                register_no: student.register_no,
                religion: student.religion,
                thired_or_upper: student.thired_or_upper,
                teacher_child: student.teacher_child,
                class: student.class,
                class_name: student.classStudent?.name || null,
                arrears: student.arrears,
                feesTStudent: student.feesTStudent || []
            };

            res.status(200).json({
                success: true,
                message: "Payment data found",
                data: studentData
            });
        } catch (error) {
            console.error('Payment fetch error:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },
    async getNextBillId(req, res) {
        try {
            const { Sequelize } = require('sequelize');

            // Get max bill_id from StudentFees
            const sfMax = await StudentFees.findOne({
                attributes: [[Sequelize.fn('MAX', Sequelize.cast(Sequelize.col('bill_id'), 'UNSIGNED')), 'maxId']],
                raw: true
            });

            // Get max bill_id from PaymentTransaction
            const ptMax = await PaymentTransaction.findOne({
                attributes: [[Sequelize.fn('MAX', Sequelize.cast(Sequelize.col('bill_id'), 'UNSIGNED')), 'maxId']],
                raw: true
            });

            const sfMaxId = sfMax?.maxId ? parseInt(sfMax.maxId, 10) : 0;
            const ptMaxId = ptMax?.maxId ? parseInt(ptMax.maxId, 10) : 0;

            const nextId = Math.max(sfMaxId, ptMaxId) + 1;
            const formatted = String(nextId).padStart(5, '0');

            return res.status(200).json({ success: true, next_bill_id: formatted });
        } catch (error) {
            console.error('Error getting next bill ID:', error);
            return res.status(500).json({ success: false, message: 'Internal server error' });
        }
    }
}

module.exports = paymentController;