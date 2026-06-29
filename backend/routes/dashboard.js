const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// Admin dashboard stats
router.get('/stats', authenticateToken, authorizeRole('admin', 'officer'), dashboardController.getDashboardStats);

module.exports = router;
