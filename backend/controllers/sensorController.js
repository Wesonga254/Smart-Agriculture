const { pool } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');

// Get all sensor readings (with filters)
exports.getAllSensorReadings = asyncHandler(async (req, res) => {
  const { sensor_type, farmer_id, status, page = 1, limit = 50 } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT sr.*, u.name as farmer_name, f.subcounty
    FROM sensor_readings sr
    JOIN farmers f ON sr.farmer_id = f.id
    JOIN users u ON f.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (sensor_type) { params.push(sensor_type); query += ` AND sr.sensor_type = ?`; }
  if (farmer_id) { params.push(farmer_id); query += ` AND sr.farmer_id = ?`; }
  if (status) { params.push(status); query += ` AND sr.status = ?`; }

  query += ` ORDER BY sr.reading_timestamp DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), parseInt(offset));

  const result = pool.query(query, params);

  // Count
  let countQuery = 'SELECT COUNT(*) as count FROM sensor_readings sr WHERE 1=1';
  const countParams = [];
  if (sensor_type) { countParams.push(sensor_type); countQuery += ` AND sr.sensor_type = ?`; }
  if (farmer_id) { countParams.push(farmer_id); countQuery += ` AND sr.farmer_id = ?`; }
  if (status) { countParams.push(status); countQuery += ` AND sr.status = ?`; }

  const countResult = pool.query(countQuery, countParams);
  const total = parseInt(countResult.rows[0].count);

  res.json({
    success: true,
    data: {
      readings: result.rows,
      pagination: {
        current_page: parseInt(page),
        limit: parseInt(limit),
        total,
        total_pages: Math.ceil(total / limit),
      },
    },
  });
});

// Get single reading
exports.getSensorReading = asyncHandler(async (req, res) => {
  const { readingId } = req.params;

  const result = pool.query(
    `SELECT sr.*, u.name as farmer_name
     FROM sensor_readings sr
     JOIN farmers f ON sr.farmer_id = f.id
     JOIN users u ON f.user_id = u.id
     WHERE sr.id = ?`,
    [readingId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ success: false, message: 'Sensor reading not found' });
  }

  res.json({ success: true, data: { reading: result.rows[0] } });
});

// Create sensor reading
exports.createSensorReading = asyncHandler(async (req, res) => {
  const { farmer_id, sensor_type, sensor_name, sensor_location, reading_value, unit_of_measure, battery_level } = req.body;

  let actualFarmerId = farmer_id;
  if (!actualFarmerId && req.user.role === 'farmer') {
    const farmerResult = pool.query('SELECT id FROM farmers WHERE user_id = ?', [req.user.id]);
    if (farmerResult.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'No farmer profile found' });
    }
    actualFarmerId = farmerResult.rows[0].id;
  }

  if (!actualFarmerId || !sensor_type || reading_value === undefined) {
    return res.status(400).json({ success: false, message: 'Farmer ID, sensor type, and reading value are required' });
  }

  const result = pool.query(
    `INSERT INTO sensor_readings (farmer_id, sensor_type, sensor_name, sensor_location, reading_value, unit_of_measure, status, battery_level)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     RETURNING *`,
    [actualFarmerId, sensor_type, sensor_name, sensor_location, reading_value, unit_of_measure, 'active', battery_level]
  );

  res.status(201).json({
    success: true,
    message: 'Sensor reading recorded',
    data: { reading: result.rows[0] },
  });
});

// Get current user's sensor readings
exports.getMySensorReadings = asyncHandler(async (req, res) => {
  const farmerResult = pool.query('SELECT id FROM farmers WHERE user_id = ?', [req.user.id]);

  if (farmerResult.rows.length === 0) {
    return res.json({ success: true, data: { readings: [] } });
  }

  const farmerId = farmerResult.rows[0].id;
  const { sensor_type, hours = 48 } = req.query;

  let query = `
    SELECT * FROM sensor_readings
    WHERE farmer_id = ?
      AND reading_timestamp >= datetime('now', ?)
  `;
  const params = [farmerId, `-${hours} hours`];

  if (sensor_type) {
    params.push(sensor_type);
    query += ` AND sensor_type = ?`;
  }

  query += ` ORDER BY reading_timestamp DESC`;

  const result = pool.query(query, params);

  res.json({ success: true, data: { readings: result.rows } });
});

// Get latest reading per sensor type (for dashboard cards)
exports.getLatestReadings = asyncHandler(async (req, res) => {
  const { farmer_id } = req.query;

  let query;
  const params = [];

  if (farmer_id) {
    query = `
      SELECT sr1.*
      FROM sensor_readings sr1
      INNER JOIN (
        SELECT sensor_type, farmer_id, MAX(reading_timestamp) as max_ts
        FROM sensor_readings
        WHERE farmer_id = ?
        GROUP BY sensor_type, farmer_id
      ) sr2 ON sr1.sensor_type = sr2.sensor_type
        AND sr1.farmer_id = sr2.farmer_id
        AND sr1.reading_timestamp = sr2.max_ts
      ORDER BY sr1.sensor_type
    `;
    params.push(farmer_id);
  } else {
    query = `
      SELECT sr1.*, u.name as farmer_name
      FROM sensor_readings sr1
      INNER JOIN (
        SELECT sensor_type, farmer_id, MAX(reading_timestamp) as max_ts
        FROM sensor_readings
        GROUP BY sensor_type, farmer_id
      ) sr2 ON sr1.sensor_type = sr2.sensor_type
        AND sr1.farmer_id = sr2.farmer_id
        AND sr1.reading_timestamp = sr2.max_ts
      JOIN farmers f ON sr1.farmer_id = f.id
      JOIN users u ON f.user_id = u.id
      ORDER BY sr1.farmer_id, sr1.sensor_type
    `;
  }

  const result = pool.query(query, params);

  res.json({ success: true, data: { readings: result.rows } });
});

// Get sensor statistics (aggregated)
exports.getSensorStats = asyncHandler(async (req, res) => {
  const { hours = 24 } = req.query;

  const stats = pool.query(`
    SELECT
      sensor_type,
      COUNT(*) as reading_count,
      ROUND(AVG(reading_value), 2) as avg_value,
      ROUND(MIN(reading_value), 2) as min_value,
      ROUND(MAX(reading_value), 2) as max_value,
      unit_of_measure,
      COUNT(DISTINCT farmer_id) as farm_count
    FROM sensor_readings
    WHERE reading_timestamp >= datetime('now', ?)
    GROUP BY sensor_type
    ORDER BY sensor_type
  `, [`-${hours} hours`]);

  const totalSensors = pool.query(`
    SELECT COUNT(DISTINCT sensor_type || '-' || farmer_id) as total_sensors,
           COUNT(DISTINCT farmer_id) as total_farms,
           COUNT(CASE WHEN status = 'active' THEN 1 END) as active_readings,
           ROUND(AVG(battery_level), 1) as avg_battery
    FROM sensor_readings
    WHERE reading_timestamp >= datetime('now', '-24 hours')
  `);

  res.json({
    success: true,
    data: {
      overview: totalSensors.rows[0],
      by_type: stats.rows,
    },
  });
});
