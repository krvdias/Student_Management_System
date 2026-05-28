const cron = require("node-cron");
const { checkCurrentTerm } = require("../utils/functions");
const StudentFees = require("../model/StudentFeesModel");
const Students = require('../model/StudentModel');

async function updatePaymentStatuses() {
    try {
        console.log("Auto-checking current term and updating payment statuses for next term...");

        const currentTermInfo = checkCurrentTerm();
        const currentTerm = currentTermInfo.term;
        const termsOrder = ["1st Term", "2nd Term", "3rd Term"];

        const students = await Students.findAll();
        for (const student of students) {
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

            // Case 3: Latest payment is for previous term and is paid - create new pending for current term
            if (latestPayment.term !== currentTerm && latestPayment.status === 'paid') {
                console.log(`Student ${student.id} paid previous term - creating pending for ${currentTerm}`);
                await StudentFees.create({
                    student: student.id,
                    term: currentTerm,
                    status: 'pending'
                });
                continue;
            }

            // Case 4: Latest payment is for previous term but pending - update to 'not paid'
            if (latestPayment.term !== currentTerm && latestPayment.status === 'pending') {
                console.log(`Student ${student.id} has unpaid previous term - updating to 'not paid'`);
                await latestPayment.update({
                    status: 'not paid'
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