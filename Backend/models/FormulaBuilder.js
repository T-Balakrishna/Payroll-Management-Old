const { DataTypes } = require('sequelize');
const seq = require('../config/db');

const Formula = seq.define('Formula', {
    formulaId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false, comment: 'Formula name for identification' },
    description: { type: DataTypes.TEXT, allowNull: true, comment: 'Description of what this formula calculates' },
    formulaType: {
        type: DataTypes.ENUM('Simple', 'Conditional', 'Complex'),
        allowNull: false,
        defaultValue: 'Simple',
        comment: 'Type of formula structure',
    },
    formulaExpression: { 
        type: DataTypes.TEXT,
        allowNull: false,
        comment: 'The actual formula expression (e.g., BASIC + HRA * 0.5)',
    },
    formulaJson: { type: DataTypes.JSON, allowNull: false, comment: 'JSON structure of formula for visual builder' },
    variables: { type: DataTypes.JSON, allowNull: true, comment: 'List of component codes used in this formula' },
    targetComponentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'salaryComponents', key: 'salaryComponentId' },
        onDelete: 'SET NULL',
    },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    validFrom: { type: DataTypes.DATE, allowNull: true },
    validTo: { type: DataTypes.DATE, allowNull: true },
    priority: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    companyId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'company', key: 'companyId' },
        onDelete: 'CASCADE',
    },
    createdBy: { type: DataTypes.STRING, allowNull: true },
    updatedBy: { type: DataTypes.STRING, allowNull: true },
}, {
    tableName: 'formulas',
    timestamps: true,
    indexes: [
        { fields: ['companyId', 'isActive'] },
        { fields: ['targetComponentId'] },
    ],
});

module.exports = Formula; 
