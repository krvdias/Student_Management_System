const nodemailer = require('nodemailer');
// Note: Use environment variables for sensitive data
const user_mail = process.env.SENDER_MAIL;
const mailer_password = process.env.PASSWORD;
const SENDER_NAME = process.env.SENDER_NAME; 

/**
 * Sends an email using nodemailer.
 * @param {string} to - The recipient's email address.
 * @param {string} subject - The subject line of the email.
 * @param {string} text - The plain text body of the email.
 * @param {string} [from=user_mail] - The sender's email address (defaults to SENDER_MAIL).
 */

const sendEmail = async (to, subject, text, from = user_mail) => {
    
    const transport = nodemailer.createTransport({
        host: 'smtp.gmail.com', // Gmail SMTP server
        port: 587, // Standard port for TLS
        secure: false, // True for 465, false for other ports
        auth: {
            user: user_mail,
            pass: mailer_password // Use app-specific password for Gmail
        }
    });

    // Email options
    const mailOptions = {
        from: `"${SENDER_NAME}" <${from}>`, // Format: "Name" <email>
        to,
        subject,
        text
    };

    try {
        const info = await transport.sendMail(mailOptions);
        console.log('Email sent successfully:', info.messageId);
        return true;
    } catch (error) {
        console.error('Error sending email:', error);
        // You might want to throw the error or return false to handle it in the calling controller
        throw new Error('Failed to send email.');
    }
};

module.exports = { sendEmail };