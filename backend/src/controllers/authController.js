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

            if (!username || !password ) {
                return res.status(401).json({ message: 'All fields required' });
            }

            const admin = await Admin.findOne({ where: { username }});

            if (admin) {
                const isValidPassword = await bcrypt.compare(password, admin.password);
                if (!isValidPassword) {
                    return res.status(401).json({ message: 'Invalid credentials' });
                }

                const accessToken = generateAccessToken(admin);
                const refreshToken = generateRefreshToken(admin);

                admin.refresh_token = refreshToken;
                await admin.save();

                const notification = await Notification.create({
                    user_id: admin.id,
                    type: "login",
                    message: "You have successfully logged in.",
                    is_read: false
                });

                res.json({
                    accessToken,
                    refreshToken,
                    username: admin.username,
                    id: admin.id
                });
            } else {
                return res.status(404).json({ message: 'There is no admin using this username' });
            }
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }, 

    async renewToken(req, res) {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken) {
                return res.status(401).json({ message: 'Refresh token required' });
            }

            const isTokenCorrect = verifyRefreshToken(refreshToken);

            if (isTokenCorrect) {
                const admin = await Admin.findOne({ where: { refresh_token: refreshToken } });

                if (!admin) {
                    return res.status(401).json({ message: "Can't renew token. Login again" });
                }

                const accessToken = generateAccessToken(admin);
                const newRefreshToken = generateRefreshToken(admin);

                res.json({
                    accessToken,
                    refreshToken: newRefreshToken
                });
            } else {
                return res.status(401).json({ message: 'Invalid refresh token' });
            }
        } catch (error) {
            console.error('Refresh token error:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

    async logout(req, res) {
        try {
            const { id } = req.body;

            if (!id) {
                return res.status(401).json({ message: 'ID required' });
            }

            const admin = await Admin.findByPk(id);

            admin.refresh_token = null;
            await admin.save();

            res.json({ 
                success: true,
                message: 'Logged out successfully'
            });
        } catch (error) {
            console.error('Logout error:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

    async register(req, res) {
        try {
            const { username, email, password } = req.body;

            if (!username || !email || !password) {
                return res.status(401).json({message: "required all fields."});
            }

            const admin = await Admin.create({
                username,
                email,
                password
            });

            res.status(200).json({ success: true, message: "Admin Register Successfully", data: admin });
        } catch (error) {
            console.error('Register error:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

    async requestPasswordReset(req, res) {
        try {
            const { email } = req.body;

            if (!email) {
                return res.status(401).json({ message: 'Email required' });
            }

            const admin = await Admin.findOne({ where: { email } });

            if (!admin) {
                return res.status(404).json({ message: 'No admin found with this email' });
            }

            // 2. Generate Secret Code (OTP)
            const secret_code = generateOTP();

            // 3. Save the secret code to the admin record (Assuming you have a 'secretCode' column)
            await admin.update({ secret_code }); 

            // 4. Prepare Email Content
            const to_mail = admin.email;
            const subject = "Password Recovery";
            const text = `
Hello,

You requested a password reset. Use the following Secret Code to verify your identity.

Secret Code: ${secret_code}

Do not share this code with anyone. This code is valid for a short time.

If you did not request this, please ignore this email.
`;

            // 5. Send Email
            try {
                await sendEmail(to_mail, subject, text);
                // Email sent successfully
                res.json({ 
                    message: 'A password recovery code has been sent to your email.', 
                    
                });
            } catch (mailError) {
                console.error('Error sending password reset email:', mailError.message);
                
                return res.status(500).json({ message: 'Internal server error: Failed to send recovery email.' });
            }
            
        } catch (error) {
            console.error('Forget password error:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

    async verifyOtp(req, res) {
        try {
            const { email, secretCode } = req.body;

            if (!email || !secretCode) {
                return res.status(401).json({ message: 'Email and Secret Code required' });
            }

            const admin = await Admin.findOne({ where: { email } });

            if (!admin) {
                return res.status(404).json({ message: 'No admin found with this email' });
            }

            if (admin.secret_code !== secretCode) {
                return res.status(400).json({ message: 'Invalid Secret Code' });
            }

            res.status(200).json({ success: true, message: 'Secret Code verified successfully' });
        } catch (error) {
            console.error('Verify OTP error:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

    async resetPassword(req, res) {
        try {
            const { email, newPassword } = req.body;

            if (!email || !newPassword) {
                return res.status(401).json({ message: 'Email and New Password required' });
            }

            const admin = await Admin.findOne({ where: { email } });

            if (!admin) {
                return res.status(404).json({ message: 'No admin found with this email' });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 10);

            await Admin.update(
                { password: hashedPassword, secret_code: null },
                { where: { id: admin.id } }
            );

            const notification = await Notification.create({
                user_id: admin.id,
                message: "Your password has been reset successfully.",
                is_read: false,
                type: "password_reset"
            });

            res.status(200).json({ success: true, message: 'Password reset successfully' });
        } catch (error) {
            console.error('Reset Password error:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
}

module.exports = authController;