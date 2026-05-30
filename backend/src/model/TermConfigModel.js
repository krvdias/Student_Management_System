const { DataTypes } = require("sequelize");
const sequelize = require('../database/dbConnection');

const TermConfig = sequelize.define('TermConfig', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    class_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'sms_class',
            key: 'id'
        }
    },
    terms_count: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 3,
        validate: {
            isIn: [[2, 3]]
        }
    },
    term_1_start: {
        type: DataTypes.STRING,
        allowNull: true
    },
    term_1_end: {
        type: DataTypes.STRING,
        allowNull: true
    },
    term_2_start: {
        type: DataTypes.STRING,
        allowNull: true
    },
    term_2_end: {
        type: DataTypes.STRING,
        allowNull: true
    },
    term_3_start: {
        type: DataTypes.STRING,
        allowNull: true
    },
    term_3_end: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    tableName: 'sms_term_configs',
    timestamps: true,
    createdAt: true,
    updatedAt: true
});

module.exports = TermConfig;
