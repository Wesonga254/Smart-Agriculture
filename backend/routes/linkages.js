const express = require('express');
const { body, validationResult } = require('express-validator');
const linkageController = require('../controllers/linkageController');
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

// Get linkage stats (admin/officer)
router.get('/stats', authenticateToken, authorizeRole('admin', 'officer'), linkageController.getLinkageStats);

// Get current user's linkages
router.get('/me', authenticateToken, linkageController.getMyLinkages);

// Get all linkages (admin/officer)
router.get('/', authenticateToken, authorizeRole('admin', 'officer'), linkageController.getAllLinkages);

// Get single linkage
router.get('/:linkageId', authenticateToken, linkageController.getLinkage);

// Create linkage
router.post('/', authenticateToken,
  body('partner_name').notEmpty().withMessage('Partner name is required'),
  body('partner_type').optional().isString().trim(),
  body('linkage_type').optional().isString().trim(),
  handleValidationErrors,
  linkageController.createLinkage
);

// Update linkage
router.put('/:linkageId', authenticateToken, linkageController.updateLinkage);

// Delete linkage
router.delete('/:linkageId', authenticateToken, linkageController.deleteLinkage);

module.exports = router;
