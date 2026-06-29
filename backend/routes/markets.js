const express = require('express');
const { query, param, validationResult } = require('express-validator');
const marketController = require('../controllers/marketController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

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

// Public routes (no authentication required for market data)
router.get('/', marketController.getAllMarketPrices);
router.get('/commodities/all', marketController.getAllCommodities);
router.get('/markets/all', marketController.getAllMarkets);

// Get prices for specific commodity
router.get('/commodity/:commodityName', 
  param('commodityName').trim().notEmpty().withMessage('Commodity name required'),
  handleValidationErrors,
  marketController.getCommodityPrices
);

// Get prices for specific market
router.get('/market/:marketId',
  param('marketId').isInt().withMessage('Market ID must be an integer'),
  handleValidationErrors,
  marketController.getMarketPrices
);

// Get price history
router.get('/history/:commodityName/:marketId',
  param('commodityName').trim().notEmpty().withMessage('Commodity name required'),
  param('marketId').custom(value => value === 'all' || !isNaN(value)).withMessage('Market ID must be an integer or "all"'),
  query('days').optional().isInt({ min: 1, max: 365 }).withMessage('Days must be between 1 and 365'),
  handleValidationErrors,
  marketController.getPriceHistory
);

// Get trending commodities
router.get('/trending/all',
  query('marketId').optional().isInt().withMessage('Market ID must be an integer'),
  handleValidationErrors,
  marketController.getTrendingCommodities
);

module.exports = router;
