const express = require('express');
const { body, query, param, validationResult } = require('express-validator');
const productionController = require('../controllers/productionController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const validateProductionCreation = [
  body('farmer_id').isInt().withMessage('Farmer ID must be an integer'),
  body('crop_name').isString().trim().notEmpty().withMessage('Crop name is required'),
  body('planting_date').isISO8601().withMessage('Planting date must be a valid date'),
  body('expected_harvest_date').isISO8601().withMessage('Expected harvest date must be a valid date'),
  body('quantity_harvested').optional().isFloat({ min: 0 }).withMessage('Quantity must be a positive number'),
  body('quantity_unit').optional().isString().trim(),
  body('yield_per_hectare').optional().isFloat({ min: 0 }).withMessage('Yield must be a positive number'),
  body('total_cost').optional().isFloat({ min: 0 }).withMessage('Cost must be a positive number'),
  body('revenue').optional().isFloat({ min: 0 }).withMessage('Revenue must be a positive number'),
  body('notes').optional().isString().trim(),
];

const validateProductionUpdate = [
  body('crop_name').optional().isString().trim(),
  body('planting_date').optional().isISO8601().withMessage('Planting date must be a valid date'),
  body('expected_harvest_date').optional().isISO8601().withMessage('Expected harvest date must be a valid date'),
  body('quantity_harvested').optional().isFloat({ min: 0 }).withMessage('Quantity must be a positive number'),
  body('quantity_unit').optional().isString().trim(),
  body('yield_per_hectare').optional().isFloat({ min: 0 }).withMessage('Yield must be a positive number'),
  body('total_cost').optional().isFloat({ min: 0 }).withMessage('Cost must be a positive number'),
  body('revenue').optional().isFloat({ min: 0 }).withMessage('Revenue must be a positive number'),
  body('notes').optional().isString().trim(),
  body('status').optional().isIn(['planned', 'in_progress', 'completed', 'failed']).withMessage('Invalid status'),
];

// Middleware to check validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: errors.array(),
    });
  }
  next();
};

// Get all production records (admin/officer only)
router.get('/', authenticateToken, authorizeRole('admin', 'officer'), productionController.getAllProduction);

// Get current user's production records
router.get('/me', authenticateToken, productionController.getCurrentUserProduction);

// Get production statistics
router.get('/:farmerId/stats', authenticateToken, productionController.getProductionStats);

// Get single production record
router.get('/:productionId', authenticateToken, productionController.getProduction);

// Create production record
router.post('/', authenticateToken, validateProductionCreation, handleValidationErrors, productionController.createProduction);

// Update production record
router.put('/:productionId', authenticateToken, validateProductionUpdate, handleValidationErrors, productionController.updateProduction);

// Delete production record
router.delete('/:productionId', authenticateToken, productionController.deleteProduction);

module.exports = router;
