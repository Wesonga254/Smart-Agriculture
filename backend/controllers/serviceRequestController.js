const { pool } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');

// Get all service requests (with filters)
exports.getAllServiceRequests = asyncHandler(async (req, res) => {
  const { status, service_type, department, priority, farmer_id, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT sr.*, u.name as farmer_name, f.registration_number, f.subcounty,
           ou.name as officer_name
    FROM service_requests sr
    JOIN farmers f ON sr.farmer_id = f.id
    JOIN users u ON f.user_id = u.id
    LEFT JOIN users ou ON sr.assigned_officer_id = ou.id
    WHERE 1=1
  `;
  const params = [];

  if (status) {
    params.push(status);
    query += ` AND sr.status = ?`;
  }
  if (service_type) {
    params.push(service_type);
    query += ` AND sr.service_type = ?`;
  }
  if (department) {
    params.push(department);
    query += ` AND sr.department = ?`;
  }
  if (priority) {
    params.push(priority);
    query += ` AND sr.priority = ?`;
  }
  if (farmer_id) {
    params.push(farmer_id);
    query += ` AND sr.farmer_id = ?`;
  }

  query += ` ORDER BY sr.created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), parseInt(offset));

  const result = pool.query(query, params);

  // Get total count
  let countQuery = 'SELECT COUNT(*) as count FROM service_requests sr WHERE 1=1';
  const countParams = [];
  if (status) { countParams.push(status); countQuery += ` AND sr.status = ?`; }
  if (service_type) { countParams.push(service_type); countQuery += ` AND sr.service_type = ?`; }
  if (department) { countParams.push(department); countQuery += ` AND sr.department = ?`; }
  if (priority) { countParams.push(priority); countQuery += ` AND sr.priority = ?`; }
  if (farmer_id) { countParams.push(farmer_id); countQuery += ` AND sr.farmer_id = ?`; }

  const countResult = pool.query(countQuery, countParams);
  const total = parseInt(countResult.rows[0].count);

  res.json({
    success: true,
    data: {
      serviceRequests: result.rows,
      pagination: {
        current_page: parseInt(page),
        limit: parseInt(limit),
        total,
        total_pages: Math.ceil(total / limit),
      },
    },
  });
});

// Get single service request
exports.getServiceRequest = asyncHandler(async (req, res) => {
  const { requestId } = req.params;

  const result = pool.query(
    `SELECT sr.*, u.name as farmer_name, f.registration_number, f.subcounty, f.phone as farmer_phone,
            ou.name as officer_name
     FROM service_requests sr
     JOIN farmers f ON sr.farmer_id = f.id
     JOIN users u ON f.user_id = u.id
     LEFT JOIN users ou ON sr.assigned_officer_id = ou.id
     WHERE sr.id = ?`,
    [requestId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Service request not found',
    });
  }

  res.json({
    success: true,
    data: { serviceRequest: result.rows[0] },
  });
});

// Create a service request
exports.createServiceRequest = asyncHandler(async (req, res) => {
  const { farmer_id, service_type, title, description, priority, department } = req.body;

  // If user is a farmer, get their farmer_id automatically
  let actualFarmerId = farmer_id;
  if (!actualFarmerId && req.user.role === 'farmer') {
    const farmerResult = pool.query('SELECT id FROM farmers WHERE user_id = ?', [req.user.id]);
    if (farmerResult.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'No farmer profile found for this user' });
    }
    actualFarmerId = farmerResult.rows[0].id;
  }

  if (!actualFarmerId || !service_type) {
    return res.status(400).json({
      success: false,
      message: 'Farmer ID and service type are required',
    });
  }

  const result = pool.query(
    `INSERT INTO service_requests (farmer_id, service_type, title, description, priority, department, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     RETURNING *`,
    [actualFarmerId, service_type, title || service_type, description, priority || 'medium', department, 'pending']
  );

  res.status(201).json({
    success: true,
    message: 'Service request created successfully',
    data: { serviceRequest: result.rows[0] },
  });
});

// Update a service request (status, assign officer, add notes)
exports.updateServiceRequest = asyncHandler(async (req, res) => {
  const { requestId } = req.params;
  const { status, assigned_officer_id, notes, priority, department } = req.body;

  // Build dynamic update
  const updates = [];
  const params = [];

  if (status) { updates.push('status = ?'); params.push(status); }
  if (assigned_officer_id !== undefined) { updates.push('assigned_officer_id = ?'); params.push(assigned_officer_id); }
  if (notes) { updates.push('notes = ?'); params.push(notes); }
  if (priority) { updates.push('priority = ?'); params.push(priority); }
  if (department) { updates.push('department = ?'); params.push(department); }

  if (status === 'completed') {
    updates.push("completion_date = datetime('now')");
  }

  updates.push("updated_at = datetime('now')");

  if (updates.length === 1) {
    return res.status(400).json({ success: false, message: 'No fields to update' });
  }

  params.push(requestId);
  const result = pool.query(
    `UPDATE service_requests SET ${updates.join(', ')} WHERE id = ? RETURNING *`,
    params
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ success: false, message: 'Service request not found' });
  }

  res.json({
    success: true,
    message: 'Service request updated successfully',
    data: { serviceRequest: result.rows[0] },
  });
});

// Get current user's service requests
exports.getMyServiceRequests = asyncHandler(async (req, res) => {
  const farmerResult = pool.query('SELECT id FROM farmers WHERE user_id = ?', [req.user.id]);

  if (farmerResult.rows.length === 0) {
    return res.json({ success: true, data: { serviceRequests: [] } });
  }

  const farmerId = farmerResult.rows[0].id;
  const { status } = req.query;

  let query = `
    SELECT sr.*, ou.name as officer_name
    FROM service_requests sr
    LEFT JOIN users ou ON sr.assigned_officer_id = ou.id
    WHERE sr.farmer_id = ?
  `;
  const params = [farmerId];

  if (status) {
    params.push(status);
    query += ` AND sr.status = ?`;
  }

  query += ` ORDER BY sr.created_at DESC`;

  const result = pool.query(query, params);

  res.json({
    success: true,
    data: { serviceRequests: result.rows },
  });
});

// Get service request statistics
exports.getServiceRequestStats = asyncHandler(async (req, res) => {
  const stats = pool.query(`
    SELECT
      COUNT(*) as total,
      COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
      COUNT(CASE WHEN status = 'assigned' THEN 1 END) as assigned,
      COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress,
      COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
      COUNT(CASE WHEN priority = 'critical' AND status != 'completed' THEN 1 END) as critical_open
    FROM service_requests
  `);

  const byDepartment = pool.query(`
    SELECT department, COUNT(*) as count, 
           COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending
    FROM service_requests
    WHERE department IS NOT NULL
    GROUP BY department
    ORDER BY count DESC
  `);

  const byType = pool.query(`
    SELECT service_type, COUNT(*) as count
    FROM service_requests
    GROUP BY service_type
    ORDER BY count DESC
  `);

  res.json({
    success: true,
    data: {
      overview: stats.rows[0],
      by_department: byDepartment.rows,
      by_type: byType.rows,
    },
  });
});
