const cron = require("node-cron");
const { checkCurrentTerm } = require("../utils/functions");
const StudentFees = require("../model/StudentFeesModel");
const Students = require('../model/StudentModel');
const TermConfig = require('../model/TermConfigModel');

async function updatePaymentStatuses() {
    try {
        console.log("Auto-checking current term and updating payment statuses for next term...");

        const termConfigs = await TermConfig.findAll();

        const students = await Students.findAll();
        for (const student of students) {
            const studentTermConfig = termConfigs.find(c => c.class_id === student.class);
            const currentTermInfo = checkCurrentTerm(studentTermConfig);
            const currentTerm = currentTermInfo.term;
            const latestPayment = await StudentFees.findOne({
                where: { student: student.id },
                order: [['createdAt', 'DESC']]
            });

            // Case 1: No payment record exists at all
            if (!latestPayment) {
                console.log(`No payment record for student ${student.id} - creating pending for ${currentTerm}`);
                await StudentFees.create({
                    student: student.id,
                    term: currentTerm,
                    status: 'pending'
                });
                continue;
            }

            // Case 2: Latest payment is for current term and is paid or pending - skip
            if (latestPayment.term === currentTerm) {
                console.log(`Student ${student.id} already has a record for ${currentTerm} (${latestPayment.status}) - skipping`);
                continue;
            }

            // Case 3: Latest payment is for previous term
            if (latestPayment.term !== currentTerm) {
                // If it was pending, mark as not paid
                if (latestPayment.status === 'pending') {
                    console.log(`Student ${student.id} has unpaid previous term - updating to 'not paid'`);
                    await latestPayment.update({ status: 'not paid' });
                    
                    // Add missed fee to arrears
                    student.arrears = (student.arrears || 0) + (latestPayment.fees || 0);
                    await student.save();
                }

                console.log(`Creating pending record for ${currentTerm} for student ${student.id}`);
                await StudentFees.create({
                    student: student.id,
                    term: currentTerm,
                    status: 'pending'
                });
            }
        }

        console.log("Payment status update completed successfully.");
        return { success: true, message: "Sync completed successfully" };
    } catch (error) {
        console.error('Error in payment status update:', error);
        throw error;
    }
}

function startPaymentStatusCronJob() {
    // Runs every day at 1 AM
    cron.schedule('0 1 * * *', async () => {
        await updatePaymentStatuses();
    });
}

// Export the function to be called from index.js
module.exports = { startPaymentStatusCronJob, updatePaymentStatuses };