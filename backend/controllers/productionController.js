const { pool } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');

// Get all production records with filters
exports.getAllProduction = asyncHandler(async (req, res) => {
  const { farmerId, status, cropName, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT pr.*, f.id as farmer_id, u.name as farmer_name, u.email as farmer_email
    FROM production_records pr
    LEFT JOIN farmers f ON pr.farmer_id = f.id
    LEFT JOIN users u ON f.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (farmerId) {
    params.push(farmerId);
    query += ` AND pr.farmer_id = ?`;
  }

  if (cropName) {
    params.push(`%${cropName}%`);
    query += ` AND pr.crop_name LIKE ?`;
  }

  query += ` ORDER BY pr.created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  const result = pool.query(query, params);

  // Get total count
  let countQuery = 'SELECT COUNT(*) as count FROM production_records WHERE 1=1';
  const countParams = [];

  if (farmerId) {
    countParams.push(farmerId);
    countQuery += ` AND farmer_id = ?`;
  }

  if (cropName) {
    countParams.push(`%${cropName}%`);
    countQuery += ` AND crop_name LIKE ?`;
  }

  const countResult = pool.query(countQuery, countParams);
  const total = parseInt(countResult.rows[0].count);

  res.json({
    success: true,
    data: {
      productions: result.rows,
      pagination: {
        current_page: parseInt(page),
        limit: parseInt(limit),
        total,
        total_pages: Math.ceil(total / limit),
      },
    },
  });
});

// Get single production record
exports.getProduction = asyncHandler(async (req, res) => {
  const { productionId } = req.params;

  const result = pool.query(
    `SELECT pr.*, f.id as farmer_id, u.name as farmer_name, u.email as farmer_email
     FROM production_records pr
     LEFT JOIN farmers f ON pr.farmer_id = f.id
     LEFT JOIN users u ON f.user_id = u.id
     WHERE pr.id = ?`,
    [productionId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Production record not found',
    });
  }

  res.json({
    success: true,
    data: { production: result.rows[0] },
  });
});

// Create production record
exports.createProduction = asyncHandler(async (req, res) => {
  const { farmer_id, crop_name, planting_date, expected_harvest_date, quantity_harvested, quantity_unit, yield_per_hectare, total_cost, revenue, notes } = req.body;

  // Validation
  if (!farmer_id || !crop_name || !planting_date || !expected_harvest_date) {
    return res.status(400).json({
      success: false,
      message: 'Farmer ID, crop name, and dates are required',
    });
  }

  // Verify farmer exists
  const farmerCheck = pool.query('SELECT id FROM farmers WHERE id = ?', [farmer_id]);
  if (farmerCheck.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Farmer not found',
    });
  }

  const result = pool.query(
    `INSERT INTO production_records (
       farmer_id, crop_name, planting_date, expected_harvest_date,
       quantity_harvested, quantity_unit, yield_per_hectare,
       total_cost, revenue, notes, status
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     RETURNING *`,
    [
      farmer_id,
      crop_name,
      planting_date,
      expected_harvest_date,
      quantity_harvested || null,
      quantity_unit || 'kg',
      yield_per_hectare || null,
      total_cost || null,
      revenue || null,
      notes || null,
      'in_progress',
    ]
  );

  res.status(201).json({
    success: true,
    message: 'Production record created successfully',
    data: { production: result.rows[0] },
  });
});

// Update production record
exports.updateProduction = asyncHandler(async (req, res) => {
  const { productionId } = req.params;
  const { crop_name, planting_date, expected_harvest_date, quantity_harvested, quantity_unit, yield_per_hectare, total_cost, revenue, notes, status } = req.body;

  const result = pool.query(
    `UPDATE production_records
     SET crop_name = COALESCE(?, crop_name),
         planting_date = COALESCE(?, planting_date),
         expected_harvest_date = COALESCE(?, expected_harvest_date),
         quantity_harvested = COALESCE(?, quantity_harvested),
         quantity_unit = COALESCE(?, quantity_unit),
         yield_per_hectare = COALESCE(?, yield_per_hectare),
         total_cost = COALESCE(?, total_cost),
         revenue = COALESCE(?, revenue),
         notes = COALESCE(?, notes),
         status = COALESCE(?, status),
         updated_at = datetime('now')
     WHERE id = ?
     RETURNING *`,
    [crop_name, planting_date, expected_harvest_date, quantity_harvested, quantity_unit, yield_per_hectare, total_cost, revenue, notes, status, productionId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Production record not found',
    });
  }

  res.json({
    success: true,
    message: 'Production record updated successfully',
    data: { production: result.rows[0] },
  });
});

// Delete production record
exports.deleteProduction = asyncHandler(async (req, res) => {
  const { productionId } = req.params;

  const result = pool.query(
    'DELETE FROM production_records WHERE id = ? RETURNING id',
    [productionId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Production record not found',
    });
  }

  res.json({
    success: true,
    message: 'Production record deleted successfully',
  });
});

// Get current user's production records
exports.getCurrentUserProduction = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  // First, get the farmer_id for this user
  const farmerResult = pool.query(
    'SELECT id FROM farmers WHERE user_id = ?',
    [userId]
  );

  if (farmerResult.rows.length === 0) {
    return res.json({
      success: true,
      data: { productions: [] },
    });
  }

  const farmerId = farmerResult.rows[0].id;

  // Get production records for this farmer
  const result = pool.query(
    `SELECT * FROM production_records
     WHERE farmer_id = ?
     ORDER BY created_at DESC`,
    [farmerId]
  );

  res.json({
    success: true,
    data: { productions: result.rows },
  });
});

// Get production statistics for a farmer
exports.getProductionStats = asyncHandler(async (req, res) => {
  const { farmerId } = req.params;

  const result = pool.query(
    `SELECT
       COUNT(*) as total_records,
       SUM(quantity_harvested) as total_quantity,
       AVG(yield_per_hectare) as average_yield,
       SUM(total_cost) as total_cost,
       SUM(revenue) as total_revenue,
       COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_records,
       COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress_records,
       COUNT(CASE WHEN status = 'planned' THEN 1 END) as planned_records
     FROM production_records
     WHERE farmer_id = ?`,
    [farmerId]
  );

  const stats = result.rows[0];

  res.json({
    success: true,
    data: { stats },
  });
});
