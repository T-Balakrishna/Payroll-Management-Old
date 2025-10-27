const express = require('express');
const router = express.Router();
const salaryComponentController = require('../controllers/salaryComponentController');
// const authMiddleware = require('../middleware/auth');

// router.use(authMiddleware);

router.get('/', salaryComponentController.getSalaryComponentsByCompany);
router.get('/:id', salaryComponentController.getSalaryComponentById);
router.post('/', salaryComponentController.createSalaryComponent);
router.put('/:id', salaryComponentController.updateSalaryComponent);
router.delete('/:id', salaryComponentController.deleteSalaryComponent);

module.exports = router;