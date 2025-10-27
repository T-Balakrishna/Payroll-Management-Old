const { DataTypes } = require('sequelize');
const seq = require('../config/db');

const SalaryComponent = seq.define('SalaryComponent', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    code: { type: DataTypes.STRING(20), allowNull: false },
    type: { type: DataTypes.ENUM('Earning', 'Deduction'), allowNull: false },
    calculationType: {
        type: DataTypes.ENUM('Fixed', 'Percentage', 'Formula'),
        allowNull: false,
        defaultValue: 'Fixed',
    },
    percentage: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    affectsGrossSalary: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    affectsNetSalary: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    isTaxable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    isStatutory: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    status: { type: DataTypes.ENUM('Active', 'Inactive'), allowNull: false, defaultValue: 'Active' },
    companyId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'company', key: 'companyId' },
        onDelete: 'CASCADE',
    },
}, {
    tableName: 'salary_components',
    timestamps: true,
    indexes: [{ unique: true, fields: ['code', 'companyId'] }],
});

module.exports = SalaryComponent;
