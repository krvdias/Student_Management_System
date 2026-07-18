const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
const REFRESH_SECRET = process.env.REFRESH_SECRET;

const authMiddleware = {
    verifyAdminUser: (req, res, next) => {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ message: 'No token provided' });
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }

        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            req.admin = decoded;
            next();
        } catch (error) {
            return res.status(401).json({ message: 'Invalid token' });
        }
    },

    // Helper method to generate admin access token
    generateAccessToken(admin) {
        return jwt.sign({ id: admin.id, username: admin.username, role: admin.role }, JWT_SECRET, { expiresIn: '1d' });
    },

    generateRefreshToken(admin) {
        return jwt.sign({ id: admin.id, username: admin.username, role: admin.role }, REFRESH_SECRET, { expiresIn: '2d' });
    },

    verifyRefreshToken(token) {
        if (!token) {
            throw new Error('No token provided');
        }
        
        return jwt.verify(token, REFRESH_SECRET);
    },

    verifySuperAdmin: (req, res, next) => {
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ message: 'No token provided' });
        const token = authHeader.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'No token provided' });
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            if (decoded.role !== 'superadmin') {
                return res.status(403).json({ message: 'Access denied. Super admin only.' });
            }
            req.admin = decoded;
            next();
        } catch (error) {
            return res.status(401).json({ message: 'Invalid token' });
        }
    }};

module.exports = authMiddleware; 