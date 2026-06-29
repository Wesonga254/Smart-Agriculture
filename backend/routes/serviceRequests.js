const express = require('express');
const { body, query, param, validationResult } = require('express-validator');
const serviceRequestController = require('../controllers/serviceRequestController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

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

// Get service request stats (admin/officer)
router.get('/stats', authenticateToken, authorizeRole('admin', 'officer'), serviceRequestController.getServiceRequestStats);

// Get current user's service requests
router.get('/me', authenticateToken, serviceRequestController.getMyServiceRequests);

// Get all service requests (admin/officer)
router.get('/', authenticateToken, authorizeRole('admin', 'officer'), serviceRequestController.getAllServiceRequests);

// Get single service request
router.get('/:requestId', authenticateToken, serviceRequestController.getServiceRequest);

// Create a service request
router.post('/', authenticateToken,
  body('service_type').notEmpty().withMessage('Service type is required'),
  body('title').optional().isString().trim(),
  body('description').optional().isString().trim(),
  body('priority').optional().isIn(['low', 'medium', 'high', 'critical']),
  body('department').optional().isString().trim(),
  handleValidationErrors,
  serviceRequestController.createServiceRequest
);

// Update a service request (admin/officer)
router.put('/:requestId', authenticateToken, authorizeRole('admin', 'officer'), serviceRequestController.updateServiceRequest);

module.exports = router;
