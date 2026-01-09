const { DataTypes } = require("sequelize");
const sequelize = require('../database/dbConnection');

const Notifications = sequelize.define('Notifications', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    type: {
        type: DataTypes.STRING,
        allowNull: false
    },
    message: {
        type: DataTypes.STRING,
        allowNull: false
    },
    is_read: {
        type: DataTypes.BOOLEAN,
        allowNull: false
    }
},{
    tableName: 'sms_notifications',
    timestamps: true,
    createdAt: true,
    updatedAt: true
});

module.exports = Notifications;