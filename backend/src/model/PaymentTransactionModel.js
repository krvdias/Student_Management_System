const { DataTypes } = require("sequelize");
const sequelize = require('../database/dbConnection');

const PaymentTransaction = sequelize.define('PaymentTransaction', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    student_fee_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'sms_student_fees',
            key: 'id'
        }
    },
    bill_id: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    amount_paid: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0,
    },
    method: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    payed_date: {
        type: DataTypes.DATE,
        allowNull: true,
    }
}, {
    tableName: 'sms_payment_transactions',
    timestamps: true,
    createdAt: true,
    updatedAt: true
});

module.exports = PaymentTransaction;
