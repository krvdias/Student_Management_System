const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../middleware/authMiddleware');
const { sendEmail } = require('../utils/mail');
const { generateOTP } = require('../utils/codeGenerator');
const Admin = require('../model/AdminModel');
const Notification = require('../model/NotificationModel');
const bcrypt = require('bcrypt');

const authController = {

    async login(req, res) {
        try {
            const { username, password } = req.body;

            // Validate inputs are non-empty strings
            if (!username || typeof username !== 'string' || !username.trim()) {
                return res.status(400).json({ success: false, message: 'Username is required.' });
            }
            if (!password || typeof password !== 'string' || !password.trim()) {
                return res.status(400).json({ success: false, message: 'Password is required.' });
            }

            const admin = await Admin.findOne({ where: { username: username.trim() } });

            if (!admin) {
                return res.status(404).json({ success: false, message: 'No account found with this username.' });
            }

            // Guard: admin record must have a hashed password stored
            if (!admin.password || typeof admin.password !== 'string') {
                console.error(`Login: admin "${username}" has no password hash stored (id=${admin.id}).`);
                return res.status(500).json({ success: false, message: 'Account configuration error. Please contact the super admin.' });
            }

            let isValidPassword = false;
            try {
                isValidPassword = await bcrypt.compare(password, admin.password);
            } catch (bcryptError) {
                console.error('Login: bcrypt.compare failed:', bcryptError.message);
                return res.status(500).json({ success: false, message: 'Authentication error. Please try again.' });
            }

            if (!isValidPassword) {
                return res.status(401).json({ success: false, message: 'Incorrect password.' });
            }

            const accessToken = generateAccessToken(admin);
            const refreshToken = generateRefreshToken(admin);

            admin.refresh_token = refreshToken;
            await admin.save();

            // Best-effort notification — never crash login over a notification failure
            try {
                await Notification.create({
                    user_id: admin.id,
                    type: 'login',
                    message: 'You have successfully logged in.',
                    is_read: false
                });
            } catch (notifError) {
                console.warn('Login: could not create login notification:', notifError.message);
            }

            return res.status(200).json({
                success: true,
                accessToken,
                refreshToken,
                username: admin.username,
                id: admin.id,
                role: admin.role,
                permissions: admin.permissions
            });

        } catch (error) {
            console.error('Login error:', error);
            return res.status(500).json({ success: false, message: 'An unexpected error occurred. Please try again.' });
        }
    },

    async renewToken(req, res) {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken || typeof refreshToken !== 'string') {
                return res.status(400).json({ success: false, message: 'Refresh token is required.' });
            }

            const isTokenCorrect = verifyRefreshToken(refreshToken);

            if (!isTokenCorrect) {
                return res.status(401).json({ success: false, message: 'Invalid or expired refresh token. Please log in again.' });
            }

            const admin = await Admin.findOne({ where: { refresh_token: refreshToken } });

            if (!admin) {
                return res.status(401).json({ success: false, message: 'Session not found. Please log in again.' });
            }

            const accessToken = generateAccessToken(admin);
            const newRefreshToken = generateRefreshToken(admin);

            admin.refresh_token = newRefreshToken;
            await admin.save();

            return res.status(200).json({
                success: true,
                accessToken,
                refreshToken: newRefreshToken
            });

        } catch (error) {
            console.error('Refresh token error:', error);
            return res.status(500).json({ success: false, message: 'An unexpected error occurred. Please log in again.' });
        }
    },

    async logout(req, res) {
        try {
            const { id } = req.body;

            if (!id) {
                return res.status(400).json({ success: false, message: 'User ID is required.' });
            }

            const admin = await Admin.findByPk(id);

            if (!admin) {
                // Already gone — treat as successful logout
                return res.status(200).json({ success: true, message: 'Logged out successfully.' });
            }

            admin.refresh_token = null;
            await admin.save();

            return res.status(200).json({ success: true, message: 'Logged out successfully.' });

        } catch (error) {
            console.error('Logout error:', error);
            return res.status(500).json({ success: false, message: 'An unexpected error occurred during logout.' });
        }
    },

    async register(req, res) {
        try {
            const { username, email, password } = req.body;

            if (!username || !email || !password) {
                return res.status(400).json({ success: false, message: 'Username, email, and password are all required.' });
            }

            const existing = await Admin.findOne({ where: { username } });
            if (existing) {
                return res.status(409).json({ success: false, message: 'An account with this username already exists.' });
            }

            const admin = await Admin.create({ username, email, password });

            return res.status(201).json({
                success: true,
                message: 'Admin registered successfully.',
                data: { id: admin.id, username: admin.username }
            });

        } catch (error) {
            console.error('Register error:', error);
            return res.status(500).json({ success: false, message: 'An unexpected error occurred during registration.' });
        }
    },

    async requestPasswordReset(req, res) {
        try {
            const { email } = req.body;

            if (!email || typeof email !== 'string' || !email.trim()) {
                return res.status(400).json({ success: false, message: 'Email address is required.' });
            }

            const admin = await Admin.findOne({ where: { email: email.trim() } });

            if (!admin) {
                return res.status(404).json({ success: false, message: 'No account found with this email address.' });
            }

            const secret_code = generateOTP();
            await admin.update({ secret_code });

            const subject = 'Password Recovery';
            const text = `Hello,\n\nYou requested a password reset. Use the following Secret Code to verify your identity.\n\nSecret Code: ${secret_code}\n\nDo not share this code with anyone. This code is valid for a short time.\n\nIf you did not request this, please ignore this email.`;

            try {
                await sendEmail(admin.email, subject, text);
                return res.status(200).json({ success: true, message: 'A password recovery code has been sent to your email.' });
            } catch (mailError) {
                console.error('Password reset: failed to send email:', mailError.message);
                return res.status(500).json({ success: false, message: 'Failed to send recovery email. Please try again later.' });
            }

        } catch (error) {
            console.error('Request password reset error:', error);
            return res.status(500).json({ success: false, message: 'An unexpected error occurred. Please try again.' });
        }
    },

    async verifyOtp(req, res) {
        try {
            const { email, secretCode } = req.body;

            if (!email || !secretCode) {
                return res.status(400).json({ success: false, message: 'Email and Secret Code are required.' });
            }

            const admin = await Admin.findOne({ where: { email } });

            if (!admin) {
                return res.status(404).json({ success: false, message: 'No account found with this email address.' });
            }

            if (!admin.secret_code) {
                return res.status(400).json({ success: false, message: 'No reset code was requested. Please request a new one.' });
            }

            if (String(admin.secret_code) !== String(secretCode)) {
                return res.status(400).json({ success: false, message: 'Invalid Secret Code. Please check and try again.' });
            }

            return res.status(200).json({ success: true, message: 'Secret Code verified successfully.' });

        } catch (error) {
            console.error('Verify OTP error:', error);
            return res.status(500).json({ success: false, message: 'An unexpected error occurred. Please try again.' });
        }
    },

    async resetPassword(req, res) {
        try {
            const { email, newPassword } = req.body;

            if (!email || !newPassword) {
                return res.status(400).json({ success: false, message: 'Email and new password are required.' });
            }

            if (typeof newPassword !== 'string' || newPassword.length < 6) {
                return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
            }

            const admin = await Admin.findOne({ where: { email } });

            if (!admin) {
                return res.status(404).json({ success: false, message: 'No account found with this email address.' });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 10);

            await Admin.update(
                { password: hashedPassword, secret_code: null },
                { where: { id: admin.id } }
            );

            // Best-effort notification
            try {
                await Notification.create({
                    user_id: admin.id,
                    message: 'Your password has been reset successfully.',
                    is_read: false,
                    type: 'password_reset'
                });
            } catch (notifError) {
                console.warn('Reset password: could not create notification:', notifError.message);
            }

            return res.status(200).json({ success: true, message: 'Password reset successfully.' });

        } catch (error) {
            console.error('Reset password error:', error);
            return res.status(500).json({ success: false, message: 'An unexpected error occurred. Please try again.' });
        }
    }
}

module.exports = authController;