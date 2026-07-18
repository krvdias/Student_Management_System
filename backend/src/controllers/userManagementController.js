const Admin = require('../model/AdminModel');

const userManagementController = {

    // Get all admin users (superadmin only)
    async getAllAdmins(req, res) {
        try {
            const admins = await Admin.findAll({
                attributes: ['id', 'username', 'email', 'role', 'permissions', 'createdAt'],
                order: [['createdAt', 'ASC']]
            });
            res.status(200).json({ success: true, data: admins });
        } catch (error) {
            console.error('Error fetching admins:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    },

    // Update an admin's permissions (superadmin only)
    async updateAdminPermissions(req, res) {
        try {
            const { id } = req.params;
            const { permissions } = req.body;

            const admin = await Admin.findByPk(id);
            if (!admin) {
                return res.status(404).json({ success: false, message: 'Admin not found' });
            }

            if (admin.role === 'superadmin') {
                return res.status(400).json({ success: false, message: 'Cannot modify superadmin permissions' });
            }

            await admin.update({ permissions });

            res.status(200).json({
                success: true,
                message: 'Permissions updated successfully',
                data: { id: admin.id, username: admin.username, permissions: admin.permissions }
            });
        } catch (error) {
            console.error('Error updating permissions:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    },

    // Create a new admin user (superadmin only)
    async createAdmin(req, res) {
        try {
            const { username, email, password, permissions } = req.body;

            if (!username || !email || !password) {
                return res.status(400).json({ success: false, message: 'username, email and password are required' });
            }

            const existing = await Admin.findOne({ where: { username } });
            if (existing) {
                return res.status(400).json({ success: false, message: 'Username already taken' });
            }

            const admin = await Admin.create({
                username,
                email,
                password,
                role: 'admin',
                permissions: permissions || {
                    home: false, students: false, oldStudents: false,
                    teachers: false, marks: false, classSubject: false,
                    payments: false, termConfig: false, userManagement: false
                }
            });

            res.status(201).json({
                success: true,
                message: 'Admin created successfully',
                data: { id: admin.id, username: admin.username, email: admin.email, permissions: admin.permissions }
            });
        } catch (error) {
            console.error('Error creating admin:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    },

    // Delete an admin user (superadmin only)
    async deleteAdmin(req, res) {
        try {
            const { id } = req.params;
            const admin = await Admin.findByPk(id);
            if (!admin) {
                return res.status(404).json({ success: false, message: 'Admin not found' });
            }
            if (admin.role === 'superadmin') {
                return res.status(400).json({ success: false, message: 'Cannot delete superadmin account' });
            }
            await admin.destroy();
            res.status(200).json({ success: true, message: 'Admin deleted successfully' });
        } catch (error) {
            console.error('Error deleting admin:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    }
};

module.exports = userManagementController;
