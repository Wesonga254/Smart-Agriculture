const { pool } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');

// Get comprehensive admin dashboard statistics
exports.getDashboardStats = asyncHandler(async (req, res) => {
  // ---- User & Farmer Counts ----
  const userStats = pool.query(`
    SELECT 
      COUNT(*) as total_users,
      COUNT(CASE WHEN role = 'farmer' THEN 1 END) as total_farmers,
      COUNT(CASE WHEN role = 'officer' THEN 1 END) as total_officers,
      COUNT(CASE WHEN role = 'admin' THEN 1 END) as total_admins,
      COUNT(CASE WHEN is_active = 1 THEN 1 END) as active_users
    FROM users
  `);

  // ---- Farmer Distribution by Subcounty ----
  const farmersBySubcounty = pool.query(`
    SELECT 
      COALESCE(f.subcounty, 'Unassigned') as subcounty,
      COUNT(*) as count
    FROM farmers f
    GROUP BY f.subcounty
    ORDER BY count DESC
  `);

  // ---- Farmer Registration Trend (last 30 days) ----
  const farmerTrend = pool.query(`
    SELECT 
      DATE(created_at) as date,
      COUNT(*) as registrations
    FROM farmers
    WHERE created_at >= datetime('now', '-30 days')
    GROUP BY DATE(created_at)
    ORDER BY date ASC
  `);

  // ---- Production Stats ----
  const productionStats = pool.query(`
    SELECT 
      COUNT(*) as total_records,
      COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
      COUNT(CASE WHEN status = 'ongoing' OR status = 'in_progress' THEN 1 END) as ongoing,
      COALESCE(SUM(quantity_harvested), 0) as total_harvested_kg,
      COALESCE(SUM(revenue), 0) as total_revenue,
      COALESCE(SUM(total_cost), 0) as total_cost,
      COALESCE(ROUND(AVG(yield_per_hectare), 1), 0) as avg_yield
    FROM production_records
  `);

  // ---- Top Crops ----
  const topCrops = pool.query(`
    SELECT 
      crop_name,
      COUNT(*) as records,
      COALESCE(SUM(quantity_harvested), 0) as total_harvested,
      COALESCE(ROUND(AVG(yield_per_hectare), 1), 0) as avg_yield
    FROM production_records
    GROUP BY crop_name
    ORDER BY records DESC
    LIMIT 10
  `);

  // ---- Service Request Stats ----
  const serviceStats = pool.query(`
    SELECT 
      COUNT(*) as total,
      COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
      COUNT(CASE WHEN status = 'assigned' THEN 1 END) as assigned,
      COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress,
      COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
      COUNT(CASE WHEN priority = 'critical' AND status != 'completed' THEN 1 END) as critical_open,
      COUNT(CASE WHEN priority = 'high' AND status != 'completed' THEN 1 END) as high_open
    FROM service_requests
  `);

  // ---- Service Requests by Department ----
  const servicesByDept = pool.query(`
    SELECT 
      COALESCE(department, 'Unassigned') as department,
      COUNT(*) as total,
      COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
      COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed
    FROM service_requests
    GROUP BY department
    ORDER BY total DESC
  `);

  // ---- Recent Service Requests ----
  const recentRequests = pool.query(`
    SELECT sr.id, sr.title, sr.service_type, sr.status, sr.priority, sr.department, sr.created_at,
           u.name as farmer_name
    FROM service_requests sr
    LEFT JOIN farmers f ON sr.farmer_id = f.id
    LEFT JOIN users u ON f.user_id = u.id
    ORDER BY sr.created_at DESC
    LIMIT 5
  `);

  // ---- Linkage Stats ----
  const linkageStats = pool.query(`
    SELECT 
      COUNT(*) as total,
      COUNT(CASE WHEN status = 'active' THEN 1 END) as active,
      COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending
    FROM farmer_linkages
  `);

  // ---- Linkages by Partner Type ----
  const linkagesByType = pool.query(`
    SELECT 
      COALESCE(partner_type, 'Other') as partner_type,
      COUNT(*) as count
    FROM farmer_linkages
    GROUP BY partner_type
    ORDER BY count DESC
  `);

  // ---- Market Price Summary ----
  const marketSummary = pool.query(`
    SELECT 
      commodity_name,
      ROUND(AVG(price), 2) as avg_price,
      ROUND(MIN(price), 2) as min_price,
      ROUND(MAX(price), 2) as max_price,
      COUNT(*) as data_points
    FROM market_prices
    WHERE recorded_date >= date('now', '-7 days')
    GROUP BY commodity_name
    ORDER BY commodity_name
  `);

  // ---- Recent Users ----
  const recentUsers = pool.query(`
    SELECT id, name, email, role, created_at
    FROM users
    ORDER BY created_at DESC
    LIMIT 10
  `);

  res.json({
    success: true,
    data: {
      users: userStats.rows[0],
      farmers_by_subcounty: farmersBySubcounty.rows,
      farmer_trend: farmerTrend.rows,
      production: productionStats.rows[0],
      top_crops: topCrops.rows,
      services: serviceStats.rows[0],
      services_by_department: servicesByDept.rows,
      recent_requests: recentRequests.rows,
      linkages: linkageStats.rows[0],
      linkages_by_type: linkagesByType.rows,
      market_summary: marketSummary.rows,
      recent_users: recentUsers.rows,
    },
  });
});
