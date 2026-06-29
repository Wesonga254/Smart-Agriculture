const { pool } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');

// Get all farmers
exports.getAllFarmers = asyncHandler(async (req, res) => {
  const { wardId, status, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT f.*, u.name, u.email, u.phone 
    FROM farmers f 
    JOIN users u ON f.user_id = u.id 
    WHERE 1=1
  `;
  const params = [];

  if (wardId) {
    params.push(wardId);
    query += ` AND f.ward_id = ?`;
  }

  if (status) {
    params.push(status);
    query += ` AND f.account_status = ?`;
  }

  query += ` ORDER BY f.created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  const result = pool.query(query, params);

  // Get total count
  let countQuery = 'SELECT COUNT(*) as count FROM farmers f WHERE 1=1';
  const countParams = [];

  if (wardId) {
    countParams.push(wardId);
    countQuery += ` AND f.ward_id = ?`;
  }

  if (status) {
    countParams.push(status);
    countQuery += ` AND f.account_status = ?`;
  }

  const countResult = pool.query(countQuery, countParams);
  const total = parseInt(countResult.rows[0].count);

  res.json({
    success: true,
    data: {
      farmers: result.rows,
      pagination: {
        current_page: parseInt(page),
        limit: parseInt(limit),
        total,
        total_pages: Math.ceil(total / limit),
      },
    },
  });
});

// Get single farmer
exports.getFarmer = asyncHandler(async (req, res) => {
  const { farmerId } = req.params;

  const result = pool.query(
    `SELECT f.*, u.name, u.email, u.phone 
     FROM farmers f 
     JOIN users u ON f.user_id = u.id 
     WHERE f.id = ?`,
    [farmerId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Farmer not found',
    });
  }

  const farmer = result.rows[0];

  // Get farmer's production records
  const productionResult = pool.query(
    'SELECT * FROM production_records WHERE farmer_id = ? ORDER BY created_at DESC',
    [farmerId]
  );

  // Get farmer's linkages
  const linkagesResult = pool.query(
    'SELECT * FROM farmer_linkages WHERE farmer_id = ?',
    [farmerId]
  );

  res.json({
    success: true,
    data: {
      farmer,
      productions: productionResult.rows,
      linkages: linkagesResult.rows,
    },
  });
});

// Create farmer profile
exports.createFarmer = asyncHandler(async (req, res) => {
  const { userId, wardId, subcounty, farmSizeHectares, valueChains, farmLocationLat, farmLocationLng } = req.body;

  if (!userId) {
    return res.status(400).json({
      success: false,
      message: 'User ID required',
    });
  }

  // Check if farmer already exists
  const existingFarmer = pool.query(
    'SELECT id FROM farmers WHERE user_id = ?',
    [userId]
  );

  if (existingFarmer.rows.length > 0) {
    return res.status(409).json({
      success: false,
      message: 'Farmer profile already exists for this user',
    });
  }

  const result = pool.query(
    `INSERT INTO farmers (user_id, ward_id, subcounty, farm_size_hectares, value_chains, farm_location_lat, farm_location_lng, account_status) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     RETURNING *`,
    [userId, wardId, subcounty, farmSizeHectares, JSON.stringify(valueChains || []), farmLocationLat, farmLocationLng, 'active']
  );

  res.status(201).json({
    success: true,
    message: 'Farmer profile created successfully',
    data: { farmer: result.rows[0] },
  });
});

// Update farmer profile
exports.updateFarmer = asyncHandler(async (req, res) => {
  const { farmerId } = req.params;
  const { wardId, subcounty, farmSizeHectares, valueChains, farmLocationLat, farmLocationLng, accountStatus } = req.body;

  const result = pool.query(
    `UPDATE farmers 
     SET ward_id = COALESCE(?, ward_id),
         subcounty = COALESCE(?, subcounty),
         farm_size_hectares = COALESCE(?, farm_size_hectares),
         value_chains = COALESCE(?, value_chains),
         farm_location_lat = COALESCE(?, farm_location_lat),
         farm_location_lng = COALESCE(?, farm_location_lng),
         account_status = COALESCE(?, account_status),
         updated_at = datetime('now')
     WHERE id = ?
     RETURNING *`,
    [wardId, subcounty, farmSizeHectares, valueChains ? JSON.stringify(valueChains) : null, farmLocationLat, farmLocationLng, accountStatus, farmerId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Farmer not found',
    });
  }

  res.json({
    success: true,
    message: 'Farmer profile updated successfully',
    data: { farmer: result.rows[0] },
  });
});

// Get farmer by user ID
exports.getFarmerByUserId = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const result = pool.query(
    `SELECT f.*, u.name, u.email, u.phone 
     FROM farmers f 
     JOIN users u ON f.user_id = u.id 
     WHERE f.user_id = ?`,
    [userId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Farmer profile not found',
    });
  }

  res.json({
    success: true,
    data: { farmer: result.rows[0] },
  });
});

// Get farmer statistics
exports.getFarmerStats = asyncHandler(async (req, res) => {
  const { farmerId } = req.params;

  // Verify farmer exists
  const farmerCheck = pool.query(
    'SELECT id FROM farmers WHERE id = ?',
    [farmerId]
  );

  if (farmerCheck.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Farmer not found',
    });
  }

  // Get production stats
  const productionStats = pool.query(
    `SELECT 
       COUNT(*) as total_productions,
       COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_productions,
       SUM(CASE WHEN status = 'completed' THEN quantity_harvested ELSE 0 END) as total_harvested,
       AVG(CASE WHEN status = 'completed' THEN yield_per_hectare ELSE NULL END) as avg_yield
     FROM production_records 
     WHERE farmer_id = ?`,
    [farmerId]
  );

  // Get service request stats
  const serviceStats = pool.query(
    `SELECT 
       COUNT(*) as total_requests,
       COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_requests,
       COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_requests
     FROM service_requests 
     WHERE farmer_id = ?`,
    [farmerId]
  );

  // Get linkages
  const linkages = pool.query(
    'SELECT COUNT(*) as total_linkages FROM farmer_linkages WHERE farmer_id = ? AND status = ?',
    [farmerId, 'active']
  );

  res.json({
    success: true,
    data: {
      production_stats: productionStats.rows[0],
      service_stats: serviceStats.rows[0],
      linkages: linkages.rows[0],
    },
  });
});

// Search farmers
exports.searchFarmers = asyncHandler(async (req, res) => {
  const { query: searchQuery, wardId, valueChain } = req.query;

  if (!searchQuery || searchQuery.length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Query must be at least 2 characters',
    });
  }

  let sql = `
    SELECT f.id, f.user_id, u.name, u.email, u.phone, f.ward_id, f.subcounty, f.farm_size_hectares, f.value_chains, f.account_status
    FROM farmers f
    JOIN users u ON f.user_id = u.id
    WHERE (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)
  `;
  const likePattern = `%${searchQuery}%`;
  const params = [likePattern, likePattern, likePattern];

  if (wardId) {
    params.push(wardId);
    sql += ` AND f.ward_id = ?`;
  }

  if (valueChain) {
    params.push(`%${valueChain}%`);
    sql += ` AND f.value_chains LIKE ?`;
  }

  sql += ` LIMIT 50`;

  const result = pool.query(sql, params);

  res.json({
    success: true,
    data: {
      farmers: result.rows,
      count: result.rows.length,
    },
  });
});
