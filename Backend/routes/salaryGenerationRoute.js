const express = require('express');
const router = express.Router();

const {
    generateSalary,
    getSalaryGenerations,
    getSalaryGenerationById,
    approveSalary,
    paySalary,
    deleteSalaryGeneration,
    getSalarySummary
} = require('../controllers/salaryGenerationController');

// Core CRUD + Generation Routes
router.post('/generate', generateSalary);                    // Generate salary (bulk or filtered)
router.get('/', getSalaryGenerations);                       // Get all salary generations (with filters)
router.get('/:salaryGenerationId', getSalaryGenerationById); // Get single salary generation with details

// Status Change Routes
router.patch('/:salaryGenerationId/approve', approveSalary); // Approve generated salary
router.patch('/:salaryGenerationId/pay', paySalary);         // Mark salary as paid

// Delete / Cancel Route
router.delete('/:salaryGenerationId', deleteSalaryGeneration); // Cancel / delete (soft)

// Summary / Analytics Route
router.get('/summary', getSalarySummary);                    // Get summary (count, totals by status)

// Optional: Future endpoints you might want to add later
// router.get('/employee/:employeeId', getSalaryByEmployee);   // All salaries for one employee
// router.get('/pending', getPendingSalaries);                 // All pending approvals
// router.get('/paid/:month/:year', getPaidSalariesByPeriod);  // Paid salaries for a month/year

module.exports = router;