const { pool } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');

// Get all market prices with optional filters
exports.getAllMarketPrices = asyncHandler(async (req, res) => {
  const { commodity, market, page = 1, limit = 50 } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT mp.*, m.name as market_name, m.location
    FROM market_prices mp
    LEFT JOIN markets m ON mp.market_id = m.id
    WHERE 1=1
  `;
  const params = [];

  if (commodity) {
    params.push(`%${commodity}%`);
    query += ` AND mp.commodity_name LIKE ?`;
  }

  if (market) {
    params.push(market);
    query += ` AND mp.market_id = ?`;
  }

  query += ` ORDER BY mp.recorded_date DESC, mp.commodity_name LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  const result = pool.query(query, params);

  // Get total count
  let countQuery = 'SELECT COUNT(*) as count FROM market_prices WHERE 1=1';
  const countParams = [];

  if (commodity) {
    countParams.push(`%${commodity}%`);
    countQuery += ` AND commodity_name LIKE ?`;
  }

  if (market) {
    countParams.push(market);
    countQuery += ` AND market_id = ?`;
  }

  const countResult = pool.query(countQuery, countParams);
  const total = parseInt(countResult.rows[0].count);

  res.json({
    success: true,
    data: {
      prices: result.rows,
      pagination: {
        current_page: parseInt(page),
        limit: parseInt(limit),
        total,
        total_pages: Math.ceil(total / limit),
      },
    },
  });
});

// Get prices for a specific commodity
exports.getCommodityPrices = asyncHandler(async (req, res) => {
  const { commodityName } = req.params;
  const { marketId } = req.query;

  let query = `
    SELECT mp.*, m.name as market_name, m.location
    FROM market_prices mp
    LEFT JOIN markets m ON mp.market_id = m.id
    WHERE LOWER(mp.commodity_name) = LOWER(?)
  `;
  const params = [commodityName];

  if (marketId) {
    params.push(marketId);
    query += ` AND mp.market_id = ?`;
  }

  query += ` ORDER BY mp.recorded_date DESC`;

  const result = pool.query(query, params);

  res.json({
    success: true,
    data: { prices: result.rows },
  });
});

// Get all unique commodities
exports.getAllCommodities = asyncHandler(async (req, res) => {
  const result = pool.query(
    `SELECT DISTINCT commodity_name, unit 
     FROM market_prices 
     ORDER BY commodity_name`
  );

  res.json({
    success: true,
    data: { commodities: result.rows },
  });
});

// Get all markets with their commodity offerings
exports.getAllMarkets = asyncHandler(async (req, res) => {
  const result = pool.query(
    `SELECT DISTINCT m.id, m.name, m.location, m.operating_days
     FROM markets m
     LEFT JOIN market_prices mp ON m.id = mp.market_id
     WHERE m.id IS NOT NULL
     ORDER BY m.name`
  );

  res.json({
    success: true,
    data: { markets: result.rows },
  });
});

// Get current prices for all commodities in a market
exports.getMarketPrices = asyncHandler(async (req, res) => {
  const { marketId } = req.params;

  // SQLite replacement for DISTINCT ON: use GROUP BY with MAX(recorded_date)
  const result = pool.query(
    `SELECT mp.*
     FROM market_prices mp
     INNER JOIN (
       SELECT commodity_name, MAX(recorded_date) as max_date
       FROM market_prices
       WHERE market_id = ?
       GROUP BY commodity_name
     ) latest ON mp.commodity_name = latest.commodity_name AND mp.recorded_date = latest.max_date
     WHERE mp.market_id = ?
     ORDER BY mp.commodity_name`,
    [marketId, marketId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Market not found or no prices available',
    });
  }

  res.json({
    success: true,
    data: { market_id: marketId, prices: result.rows },
  });
});

// Get price history for a commodity
exports.getPriceHistory = asyncHandler(async (req, res) => {
  const { commodityName, marketId } = req.params;
  const { days = 30 } = req.query;

  let query = `
    SELECT id, commodity_name, unit, price, market_id, recorded_date
    FROM market_prices
    WHERE LOWER(commodity_name) = LOWER(?)
    AND recorded_date >= date('now', '-' || ? || ' days')
  `;
  const params = [commodityName, parseInt(days)];

  if (marketId && marketId !== 'all') {
    params.push(marketId);
    query += ` AND market_id = ?`;
  }

  query += ` ORDER BY market_id, recorded_date ASC`;

  const result = pool.query(query, params);

  // Calculate statistics
  const prices = result.rows.map(r => r.price);
  const stats = prices.length > 0 ? {
    min: Math.min(...prices),
    max: Math.max(...prices),
    avg: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length),
    current: prices[prices.length - 1] || 0,
  } : { min: 0, max: 0, avg: 0, current: 0 };

  res.json({
    success: true,
    data: {
      commodity_name: commodityName,
      history: result.rows,
      stats,
    },
  });
});

// Get trending commodities (prices with significant changes)
exports.getTrendingCommodities = asyncHandler(async (req, res) => {
  const { marketId } = req.query;

  let query;
  let params = [];

  if (marketId) {
    params = [marketId, marketId, marketId];
    query = `
      WITH latest_prices AS (
        SELECT commodity_name, price, recorded_date, market_id
        FROM market_prices mp1
        WHERE market_id = ?
        AND recorded_date = (
          SELECT MAX(recorded_date) FROM market_prices mp2
          WHERE mp2.commodity_name = mp1.commodity_name AND mp2.market_id = mp1.market_id
        )
        GROUP BY commodity_name, market_id
      ),
      previous_prices AS (
        SELECT commodity_name, price, recorded_date, market_id
        FROM market_prices mp1
        WHERE market_id = ?
        AND recorded_date = (
          SELECT MAX(recorded_date) FROM market_prices mp2
          WHERE mp2.commodity_name = mp1.commodity_name AND mp2.market_id = mp1.market_id
          AND mp2.recorded_date < (SELECT MAX(recorded_date) FROM market_prices WHERE market_id = ?)
        )
        GROUP BY commodity_name, market_id
      )
      SELECT 
        l.commodity_name,
        l.price as current_price,
        p.price as previous_price,
        ROUND(((l.price - p.price) * 1.0 / p.price * 100), 2) as price_change_percent,
        CASE WHEN l.price > p.price THEN 'up' ELSE 'down' END as trend
      FROM latest_prices l
      LEFT JOIN previous_prices p ON l.commodity_name = p.commodity_name
      WHERE p.price IS NOT NULL AND p.price != 0
      ORDER BY ABS((l.price - p.price) * 1.0 / p.price * 100) DESC
    `;
  } else {
    query = `
      WITH latest_prices AS (
        SELECT commodity_name, price, recorded_date, market_id
        FROM market_prices mp1
        WHERE recorded_date = (
          SELECT MAX(recorded_date) FROM market_prices mp2
          WHERE mp2.commodity_name = mp1.commodity_name AND mp2.market_id = mp1.market_id
        )
        GROUP BY commodity_name, market_id
      ),
      previous_prices AS (
        SELECT commodity_name, price, recorded_date, market_id
        FROM market_prices mp1
        WHERE recorded_date = (
          SELECT MAX(recorded_date) FROM market_prices mp2
          WHERE mp2.commodity_name = mp1.commodity_name AND mp2.market_id = mp1.market_id
          AND mp2.recorded_date < (SELECT MAX(recorded_date) FROM market_prices)
        )
        GROUP BY commodity_name, market_id
      )
      SELECT 
        l.commodity_name,
        l.price as current_price,
        p.price as previous_price,
        ROUND(((l.price - p.price) * 1.0 / p.price * 100), 2) as price_change_percent,
        CASE WHEN l.price > p.price THEN 'up' ELSE 'down' END as trend
      FROM latest_prices l
      LEFT JOIN previous_prices p ON l.commodity_name = p.commodity_name
      WHERE p.price IS NOT NULL AND p.price != 0
      ORDER BY ABS((l.price - p.price) * 1.0 / p.price * 100) DESC
    `;
  }

  const result = pool.query(query, params);

  res.json({
    success: true,
    data: { trending: result.rows },
  });
});
