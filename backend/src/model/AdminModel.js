const { DataTypes } = require('sequelize');
const sequelize = require('../database/dbConnection');
const bcrypt = require('bcrypt');

const Admin = sequelize.define('Admin', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    username: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false
    },
    secret_code: {
        type: DataTypes.STRING,
        allowNull: true
    },
    refresh_token: {
        type: DataTypes.STRING,
        allowNull: true
    },
    role: {
        type: DataTypes.ENUM('superadmin', 'admin'),
        allowNull: false,
        defaultValue: 'admin'
    },
    permissions: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: {
            home: false,
            students: false,
            oldStudents: false,
            teachers: false,
            marks: false,
            classSubject: false,
            payments: false,
            termConfig: false,
            userManagement: false
        }
    }
}, {
    tableName: 'sms_admins',
    timestamps: true,
    hooks: {
        beforeCreate: async (admin) => {
            if (admin.password) {
                admin.password = await bcrypt.hash(admin.password, 10);
            }
        }
    }
});

module.exports = Admin;