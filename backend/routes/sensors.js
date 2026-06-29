const express = require('express');
const { body, validationResult } = require('express-validator');
const sensorController = require('../controllers/sensorController');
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

// Get sensor stats (admin/officer)
router.get('/stats', authenticateToken, authorizeRole('admin', 'officer'), sensorController.getSensorStats);

// Get latest readings (dashboard cards)
router.get('/latest', authenticateToken, sensorController.getLatestReadings);

// Get current user's sensor readings
router.get('/me', authenticateToken, sensorController.getMySensorReadings);

// Get all sensor readings (admin/officer)
router.get('/', authenticateToken, authorizeRole('admin', 'officer'), sensorController.getAllSensorReadings);

// Get single reading
router.get('/:readingId', authenticateToken, sensorController.getSensorReading);

// Create sensor reading
router.post('/', authenticateToken,
  body('sensor_type').notEmpty().withMessage('Sensor type is required'),
  body('reading_value').isFloat().withMessage('Reading value must be a number'),
  handleValidationErrors,
  sensorController.createSensorReading
);

module.exports = router;
