const express = require('express');
const { body, query, param, validationResult } = require('express-validator');
const farmerController = require('../controllers/farmerController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const validateFarmerCreation = [
  body('userId').isInt().withMessage('User ID must be an integer'),
  body('wardId').optional().isInt().withMessage('Ward ID must be an integer'),
  body('subcounty').optional().isString().trim(),
  body('farmSizeHectares').optional().isFloat({ min: 0.1 }).withMessage('Farm size must be greater than 0'),
  body('valueChains').optional().isArray().withMessage('Value chains must be an array'),
];

const validateFarmerUpdate = [
  body('wardId').optional().isInt().withMessage('Ward ID must be an integer'),
  body('subcounty').optional().isString().trim(),
  body('farmSizeHectares').optional().isFloat({ min: 0.1 }).withMessage('Farm size must be greater than 0'),
  body('valueChains').optional().isArray().withMessage('Value chains must be an array'),
  body('accountStatus').optional().isIn(['active', 'inactive', 'suspended']).withMessage('Invalid status'),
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

// Public routes (with authentication)
router.get('/', authenticateToken, farmerController.getAllFarmers);
router.get('/me/profile', authenticateToken, farmerController.getFarmerByUserId);
router.get('/me/stats', authenticateToken, farmerController.getFarmerStats);
router.get('/search', authenticateToken, farmerController.searchFarmers);
router.get('/:farmerId', authenticateToken, farmerController.getFarmer);
router.get('/:farmerId/stats', authenticateToken, farmerController.getFarmerStats);

// Protected routes (admin only)
router.post('/', authenticateToken, authorizeRole('admin', 'officer'), validateFarmerCreation, handleValidationErrors, farmerController.createFarmer);
router.put('/:farmerId', authenticateToken, authorizeRole('admin', 'officer'), validateFarmerUpdate, handleValidationErrors, farmerController.updateFarmer);

// Farmer-specific routes (own profile)
router.put('/me/profile', authenticateToken, validateFarmerUpdate, handleValidationErrors, (req, res, next) => {
  // Convert farmer's own profile update to use their farmer ID
  req.params.farmerId = req.user.farmerId;
  farmerController.updateFarmer(req, res, next);
});

module.exports = router;
