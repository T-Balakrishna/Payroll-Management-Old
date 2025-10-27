const { Formula, SalaryComponent, Company } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all formulas for a specific company
// @route   GET /api/formulas?companyId=1&isActive=true
// @access  Private
exports.getFormulasByCompany = async (req, res) => {
    const { companyId, isActive } = req.query;

    if (!companyId) {
        return res.status(400).json({ message: 'Company ID is required' });
    }

    try {
        const whereClause = { companyId };
        
        if (isActive !== undefined) {
            whereClause.isActive = isActive === 'true';
        }

        const formulas = await Formula.findAll({
            where: whereClause,
            include: [
                { 
                    model: Company, 
                    attributes: ['name'] 
                },
                { 
                    model: SalaryComponent, 
                    as: 'targetComponent',
                    attributes: ['id', 'name', 'code', 'type'] 
                }
            ],
            order: [['priority', 'ASC'], ['createdAt', 'DESC']]
        });
        
        res.status(200).json(formulas);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get a single formula by ID
// @route   GET /api/formulas/:id
// @access  Private
exports.getFormulaById = async (req, res) => {
    const { id } = req.params;

    try {
        const formula = await Formula.findByPk(id, {
            include: [
                { model: Company, attributes: ['name'] },
                { 
                    model: SalaryComponent, 
                    as: 'targetComponent',
                    attributes: ['id', 'name', 'code', 'type'] 
                }
            ]
        });

        if (!formula) {
            return res.status(404).json({ message: 'Formula not found' });
        }

        res.status(200).json(formula);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Create a new formula
// @route   POST /api/formulas
// @access  Private
exports.createFormula = async (req, res) => {
    const { 
        name, 
        description,
        formulaType,
        formulaExpression,
        formulaJson,
        variables,
        targetComponentId,
        isActive,
        validFrom,
        validTo,
        priority,
        companyId,
        createdBy
    } = req.body;

    if (!name || !formulaExpression || !formulaJson || !companyId) {
        return res.status(400).json({ 
            message: 'Missing required fields: name, formulaExpression, formulaJson, or companyId' 
        });
    }

    try {
        // Validate formula expression
        const validationResult = validateFormula(formulaExpression, formulaJson, variables);
        if (!validationResult.valid) {
            return res.status(400).json({ 
                message: 'Formula validation failed', 
                errors: validationResult.errors 
            });
        }

        // Check if target component exists and belongs to the same company
        if (targetComponentId) {
            const targetComponent = await SalaryComponent.findOne({
                where: { id: targetComponentId, companyId }
            });

            if (!targetComponent) {
                return res.status(400).json({ 
                    message: 'Target component not found or does not belong to this company' 
                });
            }
        }

        const newFormula = await Formula.create({
            name,
            description,
            formulaType: formulaType || 'Simple',
            formulaExpression,
            formulaJson,
            variables: variables || [],
            targetComponentId,
            isActive: isActive !== undefined ? isActive : true,
            validFrom,
            validTo,
            priority: priority || 0,
            companyId,
            createdBy
        });
        
        res.status(201).json(newFormula);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update a formula
// @route   PUT /api/formulas/:id
// @access  Private
exports.updateFormula = async (req, res) => {
    const { id } = req.params;
    const { 
        name, 
        description,
        formulaType,
        formulaExpression,
        formulaJson,
        variables,
        targetComponentId,
        isActive,
        validFrom,
        validTo,
        priority,
        companyId,
        updatedBy
    } = req.body;

    try {
        const formula = await Formula.findByPk(id);
        
        if (!formula) {
            return res.status(404).json({ message: 'Formula not found' });
        }

        // Optional: Add authorization check
        // if (formula.companyId !== req.user.companyId) {
        //     return res.status(403).json({ message: 'Forbidden' });
        // }

        // Validate formula if expression or JSON changed
        if (formulaExpression || formulaJson) {
            const validationResult = validateFormula(
                formulaExpression || formula.formulaExpression,
                formulaJson || formula.formulaJson,
                variables || formula.variables
            );
            
            if (!validationResult.valid) {
                return res.status(400).json({ 
                    message: 'Formula validation failed', 
                    errors: validationResult.errors 
                });
            }
        }

        // Check target component if changed
        if (targetComponentId && targetComponentId !== formula.targetComponentId) {
            const targetComponent = await SalaryComponent.findOne({
                where: { 
                    id: targetComponentId, 
                    companyId: formula.companyId 
                }
            });

            if (!targetComponent) {
                return res.status(400).json({ 
                    message: 'Target component not found or does not belong to this company' 
                });
            }
        }

        await formula.update({ 
            name, 
            description,
            formulaType,
            formulaExpression,
            formulaJson,
            variables,
            targetComponentId,
            isActive,
            validFrom,
            validTo,
            priority,
            companyId,
            updatedBy
        });
        
        res.status(200).json(formula);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete a formula
// @route   DELETE /api/formulas/:id
// @access  Private
exports.deleteFormula = async (req, res) => {
    const { id } = req.params;

    try {
        const formula = await Formula.findByPk(id);
        
        if (!formula) {
            return res.status(404).json({ message: 'Formula not found' });
        }

        // Optional: Add authorization check
        // if (formula.companyId !== req.user.companyId) {
        //     return res.status(403).json({ message: 'Forbidden' });
        // }

        await formula.destroy();
        res.status(200).json({ message: 'Formula deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Validate a formula
// @route   POST /api/formulas/validate
// @access  Private
exports.validateFormulaEndpoint = async (req, res) => {
    const { formulaExpression, formulaJson, variables, companyId } = req.body;

    if (!formulaExpression || !formulaJson) {
        return res.status(400).json({ 
            message: 'Formula expression and JSON are required' 
        });
    }

    try {
        // Verify all variables exist as salary components in the company
        if (variables && variables.length > 0 && companyId) {
            const components = await SalaryComponent.findAll({
                where: { 
                    companyId,
                    code: { [Op.in]: variables }
                }
            });

            const foundCodes = components.map(c => c.code);
            const missingVariables = variables.filter(v => !foundCodes.includes(v));

            if (missingVariables.length > 0) {
                return res.status(400).json({
                    valid: false,
                    errors: [`Components not found: ${missingVariables.join(', ')}`]
                });
            }
        }

        const validationResult = validateFormula(formulaExpression, formulaJson, variables);
        res.status(200).json(validationResult);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Test formula with sample data
// @route   POST /api/formulas/test
// @access  Private
exports.testFormula = async (req, res) => {
    const { formulaExpression, sampleData } = req.body;

    if (!formulaExpression || !sampleData) {
        return res.status(400).json({ 
            message: 'Formula expression and sample data are required' 
        });
    }

    try {
        const result = evaluateFormula(formulaExpression, sampleData);
        res.status(200).json({ 
            success: true, 
            result,
            formula: formulaExpression,
            sampleData
        });
    } catch (error) {
        res.status(400).json({ 
            success: false, 
            message: 'Formula evaluation failed', 
            error: error.message 
        });
    }
};

// @desc    Get available components for formula building
// @route   GET /api/formulas/components/:companyId
// @access  Private
exports.getAvailableComponents = async (req, res) => {
    const { companyId } = req.params;

    try {
        const components = await SalaryComponent.findAll({
            where: { 
                companyId,
                status: 'Active'
            },
            attributes: ['id', 'name', 'code', 'type', 'calculationType'],
            order: [['name', 'ASC']]
        });

        res.status(200).json(components);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Helper function to validate formula
function validateFormula(expression, json, variables) {
    const errors = [];

    // Check if expression is not empty
    if (!expression || expression.trim() === '') {
        errors.push('Formula expression cannot be empty');
    }

    // Check if JSON structure is valid
    if (!json || typeof json !== 'object') {
        errors.push('Formula JSON structure is invalid');
    }

    // Check for balanced parentheses
    if (expression) {
        let balance = 0;
        for (let char of expression) {
            if (char === '(') balance++;
            if (char === ')') balance--;
            if (balance < 0) {
                errors.push('Unbalanced parentheses in formula');
                break;
            }
        }
        if (balance !== 0) {
            errors.push('Unbalanced parentheses in formula');
        }
    }

    // Check for valid operators
    const validOperators = ['+', '-', '*', '/', '(', ')', '>', '<', '>=', '<=', '==', '!=', '&&', '||'];
    const operators = expression.match(/[+\-*/><=!&|()]/g) || [];
    
    // Check for division by zero pattern
    if (expression.includes('/0') || expression.includes('/ 0')) {
        errors.push('Formula contains division by zero');
    }

    // Validate that all variables are defined
    if (variables && variables.length > 0) {
        for (let variable of variables) {
            if (!expression.includes(variable)) {
                errors.push(`Variable ${variable} is declared but not used in formula`);
            }
        }
    }

    return {
        valid: errors.length === 0,
        errors: errors.length > 0 ? errors : null
    };
}

// Helper function to evaluate formula (for testing)
function evaluateFormula(expression, data) {
    try {
        // Replace variable names with their values
        let evaluableExpression = expression;
        
        for (let [key, value] of Object.entries(data)) {
            const regex = new RegExp(`\\b${key}\\b`, 'g');
            evaluableExpression = evaluableExpression.replace(regex, value);
        }

        // Use Function constructor for safe evaluation (better than eval)
        // In production, consider using a proper expression parser library
        const result = new Function(`return ${evaluableExpression}`)();
        
        return result;
    } catch (error) {
        throw new Error(`Formula evaluation failed: ${error.message}`);
    }
}