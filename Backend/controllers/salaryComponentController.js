const { SalaryComponent, Company } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all salary components for a specific company
// @route   GET /api/salary-components?companyId=1&type=Earning&status=Active
// @access  Private
exports.getSalaryComponentsByCompany = async (req, res) => {
    const { companyId, type, status } = req.query;

    if (!companyId) {
        return res.status(400).json({ message: 'Company ID is required' });
    }

    try {
        // Build where clause dynamically
        const whereClause = { companyId };
        
        if (type) {
            whereClause.type = type;
        }
        
        if (status) {
            whereClause.status = status;
        }

        const salaryComponents = await SalaryComponent.findAll({
            where: whereClause,
            include: [{ model: Company, attributes: ['name'] }],
            order: [['displayOrder', 'ASC'], ['name', 'ASC']]
        });
        
        res.status(200).json(salaryComponents);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get a single salary component by ID
// @route   GET /api/salary-components/:id
// @access  Private
exports.getSalaryComponentById = async (req, res) => {
    const { id } = req.params;

    try {
        const salaryComponent = await SalaryComponent.findByPk(id, {
            include: [{ model: Company, attributes: ['name'] }]
        });

        if (!salaryComponent) {
            return res.status(404).json({ message: 'Salary component not found' });
        }

        res.status(200).json(salaryComponent);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Create a new salary component
// @route   POST /api/salary-components
// @access  Private
exports.createSalaryComponent = async (req, res) => {
    const { 
        name, 
        code, 
        type, 
        calculationType, 
        percentage,
        affectsGrossSalary,
        affectsNetSalary,
        isTaxable,
        isStatutory,
        displayOrder,
        status, 
        companyId 
    } = req.body;

    if (!name || !code || !type || !calculationType || !companyId) {
        return res.status(400).json({ 
            message: 'Missing required fields: name, code, type, calculationType, or companyId' 
        });
    }

    // Validate percentage for Percentage calculation type
    if (calculationType === 'Percentage' && !percentage) {
        return res.status(400).json({ 
            message: 'Percentage value is required for Percentage calculation type' 
        });
    }

    try {
        // Check if code already exists for this company
        const existingComponent = await SalaryComponent.findOne({
            where: { code, companyId }
        });

        if (existingComponent) {
            return res.status(409).json({ 
                message: 'Salary component with this code already exists for this company' 
            });
        }

        const newSalaryComponent = await SalaryComponent.create({
            name,
            code,
            type,
            calculationType,
            percentage: calculationType === 'Percentage' ? percentage : null,
            affectsGrossSalary: affectsGrossSalary !== undefined ? affectsGrossSalary : true,
            affectsNetSalary: affectsNetSalary !== undefined ? affectsNetSalary : true,
            isTaxable: isTaxable !== undefined ? isTaxable : true,
            isStatutory: isStatutory !== undefined ? isStatutory : false,
            displayOrder: displayOrder || 0,
            status: status || 'Active',
            companyId,
        });
        
        res.status(201).json(newSalaryComponent);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update a salary component
// @route   PUT /api/salary-components/:id
// @access  Private
exports.updateSalaryComponent = async (req, res) => {
    const { id } = req.params;
    const { 
        name, 
        code, 
        type, 
        calculationType, 
        percentage,
        affectsGrossSalary,
        affectsNetSalary,
        isTaxable,
        isStatutory,
        displayOrder,
        status, 
        companyId 
    } = req.body;

    try {
        const salaryComponent = await SalaryComponent.findByPk(id);
        
        if (!salaryComponent) {
            return res.status(404).json({ message: 'Salary component not found' });
        }

        // Optional: Add authorization check
        // if (salaryComponent.companyId !== req.user.companyId) {
        //     return res.status(403).json({ message: 'Forbidden' });
        // }

        // Check if code is being changed and if new code already exists
        if (code && code !== salaryComponent.code) {
            const existingComponent = await SalaryComponent.findOne({
                where: { 
                    code, 
                    companyId: salaryComponent.companyId,
                    id: { [Op.ne]: id }
                }
            });

            if (existingComponent) {
                return res.status(409).json({ 
                    message: 'Salary component with this code already exists for this company' 
                });
            }
        }

        // Validate percentage for Percentage calculation type
        if (calculationType === 'Percentage' && !percentage && !salaryComponent.percentage) {
            return res.status(400).json({ 
                message: 'Percentage value is required for Percentage calculation type' 
            });
        }

        await salaryComponent.update({ 
            name, 
            code, 
            type, 
            calculationType,
            percentage: calculationType === 'Percentage' ? percentage : null,
            affectsGrossSalary,
            affectsNetSalary,
            isTaxable,
            isStatutory,
            displayOrder,
            status, 
            companyId 
        });
        
        res.status(200).json(salaryComponent);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete a salary component
// @route   DELETE /api/salary-components/:id
// @access  Private
exports.deleteSalaryComponent = async (req, res) => {
    const { id } = req.params;

    try {
        const salaryComponent = await SalaryComponent.findByPk(id);
        
        if (!salaryComponent) {
            return res.status(404).json({ message: 'Salary component not found' });
        }

        // Optional: Add authorization check
        // if (salaryComponent.companyId !== req.user.companyId) {
        //     return res.status(403).json({ message: 'Forbidden' });
        // }

        // Optional: Check if component is being used in any salary structures
        // before allowing deletion

        await salaryComponent.destroy();
        res.status(200).json({ message: 'Salary component deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};