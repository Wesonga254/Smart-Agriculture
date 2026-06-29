const { pool } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');

// Get all linkages (with filters)
exports.getAllLinkages = asyncHandler(async (req, res) => {
  const { partner_type, status, farmer_id, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT fl.*, u.name as farmer_name, f.registration_number, f.subcounty
    FROM farmer_linkages fl
    JOIN farmers f ON fl.farmer_id = f.id
    JOIN users u ON f.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (partner_type) { params.push(partner_type); query += ` AND fl.partner_type = ?`; }
  if (status) { params.push(status); query += ` AND fl.status = ?`; }
  if (farmer_id) { params.push(farmer_id); query += ` AND fl.farmer_id = ?`; }

  query += ` ORDER BY fl.created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), parseInt(offset));

  const result = pool.query(query, params);

  // Count
  let countQuery = 'SELECT COUNT(*) as count FROM farmer_linkages fl WHERE 1=1';
  const countParams = [];
  if (partner_type) { countParams.push(partner_type); countQuery += ` AND fl.partner_type = ?`; }
  if (status) { countParams.push(status); countQuery += ` AND fl.status = ?`; }
  if (farmer_id) { countParams.push(farmer_id); countQuery += ` AND fl.farmer_id = ?`; }

  const countResult = pool.query(countQuery, countParams);
  const total = parseInt(countResult.rows[0].count);

  res.json({
    success: true,
    data: {
      linkages: result.rows,
      pagination: {
        current_page: parseInt(page),
        limit: parseInt(limit),
        total,
        total_pages: Math.ceil(total / limit),
      },
    },
  });
});

// Get single linkage
exports.getLinkage = asyncHandler(async (req, res) => {
  const { linkageId } = req.params;

  const result = pool.query(
    `SELECT fl.*, u.name as farmer_name, f.registration_number
     FROM farmer_linkages fl
     JOIN farmers f ON fl.farmer_id = f.id
     JOIN users u ON f.user_id = u.id
     WHERE fl.id = ?`,
    [linkageId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ success: false, message: 'Linkage not found' });
  }

  res.json({ success: true, data: { linkage: result.rows[0] } });
});

// Create linkage
exports.createLinkage = asyncHandler(async (req, res) => {
  const { farmer_id, partner_name, partner_type, partner_contact, linkage_type, notes, start_date } = req.body;

  // Auto-resolve farmer_id for farmer users
  let actualFarmerId = farmer_id;
  if (!actualFarmerId && req.user.role === 'farmer') {
    const farmerResult = pool.query('SELECT id FROM farmers WHERE user_id = ?', [req.user.id]);
    if (farmerResult.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'No farmer profile found' });
    }
    actualFarmerId = farmerResult.rows[0].id;
  }

  if (!actualFarmerId || !partner_name) {
    return res.status(400).json({ success: false, message: 'Farmer ID and partner name are required' });
  }

  const result = pool.query(
    `INSERT INTO farmer_linkages (farmer_id, partner_name, partner_type, partner_contact, linkage_type, status, start_date, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     RETURNING *`,
    [actualFarmerId, partner_name, partner_type, partner_contact, linkage_type, 'active', start_date || new Date().toISOString().split('T')[0], notes]
  );

  res.status(201).json({
    success: true,
    message: 'Linkage created successfully',
    data: { linkage: result.rows[0] },
  });
});

// Update linkage
exports.updateLinkage = asyncHandler(async (req, res) => {
  const { linkageId } = req.params;
  const { partner_name, partner_type, partner_contact, linkage_type, status, notes, end_date } = req.body;

  const result = pool.query(
    `UPDATE farmer_linkages
     SET partner_name = COALESCE(?, partner_name),
         partner_type = COALESCE(?, partner_type),
         partner_contact = COALESCE(?, partner_contact),
         linkage_type = COALESCE(?, linkage_type),
         status = COALESCE(?, status),
         notes = COALESCE(?, notes),
         end_date = COALESCE(?, end_date),
         updated_at = datetime('now')
     WHERE id = ?
     RETURNING *`,
    [partner_name, partner_type, partner_contact, linkage_type, status, notes, end_date, linkageId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ success: false, message: 'Linkage not found' });
  }

  res.json({
    success: true,
    message: 'Linkage updated successfully',
    data: { linkage: result.rows[0] },
  });
});

// Delete linkage
exports.deleteLinkage = asyncHandler(async (req, res) => {
  const { linkageId } = req.params;

  const check = pool.query('SELECT id FROM farmer_linkages WHERE id = ?', [linkageId]);
  if (check.rows.length === 0) {
    return res.status(404).json({ success: false, message: 'Linkage not found' });
  }

  pool.query('DELETE FROM farmer_linkages WHERE id = ?', [linkageId]);

  res.json({ success: true, message: 'Linkage deleted successfully' });
});

// Get current user's linkages
exports.getMyLinkages = asyncHandler(async (req, res) => {
  const farmerResult = pool.query('SELECT id FROM farmers WHERE user_id = ?', [req.user.id]);

  if (farmerResult.rows.length === 0) {
    return res.json({ success: true, data: { linkages: [] } });
  }

  const farmerId = farmerResult.rows[0].id;

  const result = pool.query(
    `SELECT * FROM farmer_linkages WHERE farmer_id = ? ORDER BY created_at DESC`,
    [farmerId]
  );

  res.json({ success: true, data: { linkages: result.rows } });
});

// Get linkage statistics
exports.getLinkageStats = asyncHandler(async (req, res) => {
  const byType = pool.query(`
    SELECT partner_type, COUNT(*) as count,
           COUNT(CASE WHEN status = 'active' THEN 1 END) as active
    FROM farmer_linkages
    GROUP BY partner_type
    ORDER BY count DESC
  `);

  const totals = pool.query(`
    SELECT COUNT(*) as total,
           COUNT(CASE WHEN status = 'active' THEN 1 END) as active,
           COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
           COUNT(CASE WHEN status = 'inactive' THEN 1 END) as inactive
    FROM farmer_linkages
  `);

  res.json({
    success: true,
    data: {
      overview: totals.rows[0],
      by_type: byType.rows,
    },
  });
});
