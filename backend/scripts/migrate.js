const bcrypt = require('bcryptjs');
const { initDatabase, saveDatabase } = require('../config/database');

const schema = `
-- Users table (authentication)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'farmer',
  phone TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Farmers table
CREATE TABLE IF NOT EXISTS farmers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  registration_number TEXT UNIQUE,
  phone TEXT,
  email TEXT,
  ward_id INTEGER,
  subcounty TEXT,
  farm_size_hectares REAL,
  farm_location_lat REAL,
  farm_location_lng REAL,
  value_chains TEXT DEFAULT '[]',
  registration_date TEXT DEFAULT (datetime('now')),
  account_status TEXT DEFAULT 'active',
  profile_image_url TEXT,
  bio TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Production records table
CREATE TABLE IF NOT EXISTS production_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  farmer_id INTEGER NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  crop_name TEXT NOT NULL,
  planting_date TEXT,
  expected_harvest_date TEXT,
  actual_harvest_date TEXT,
  quantity_harvested REAL,
  unit_of_measure TEXT,
  quantity_unit TEXT DEFAULT 'kg',
  soil_type TEXT,
  fertilizer_used TEXT,
  pesticide_used TEXT,
  yield_per_hectare REAL,
  total_cost REAL,
  revenue REAL,
  notes TEXT,
  status TEXT DEFAULT 'ongoing',
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Markets table
CREATE TABLE IF NOT EXISTS markets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  location TEXT,
  operating_days TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Market prices table
CREATE TABLE IF NOT EXISTS market_prices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  market_id INTEGER REFERENCES markets(id),
  market_name TEXT,
  market_location TEXT,
  commodity_name TEXT NOT NULL,
  unit TEXT DEFAULT 'kg',
  price REAL NOT NULL,
  price_per_unit REAL,
  unit_of_measure TEXT,
  currency TEXT DEFAULT 'KES',
  recorded_date TEXT DEFAULT (date('now')),
  price_date TEXT DEFAULT (date('now')),
  predicted_price REAL,
  price_trend TEXT,
  price_change_percent REAL,
  data_source TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Farmer linkages (partnerships/connections)
CREATE TABLE IF NOT EXISTS farmer_linkages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  farmer_id INTEGER NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  partner_name TEXT NOT NULL,
  partner_type TEXT,
  partner_contact TEXT,
  linkage_type TEXT,
  status TEXT DEFAULT 'active',
  start_date TEXT,
  end_date TEXT,
  notes TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Service requests table
CREATE TABLE IF NOT EXISTS service_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  farmer_id INTEGER NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  service_type TEXT NOT NULL,
  title TEXT,
  description TEXT,
  priority TEXT DEFAULT 'medium',
  department TEXT,
  requested_date TEXT DEFAULT (datetime('now')),
  status TEXT DEFAULT 'pending',
  assigned_officer_id INTEGER REFERENCES users(id),
  completion_date TEXT,
  notes TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Sensor readings table
CREATE TABLE IF NOT EXISTS sensor_readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  farmer_id INTEGER NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  sensor_type TEXT NOT NULL,
  sensor_name TEXT,
  sensor_location TEXT,
  reading_value REAL,
  unit_of_measure TEXT,
  reading_timestamp TEXT DEFAULT (datetime('now')),
  status TEXT DEFAULT 'active',
  battery_level REAL,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Audit logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id INTEGER,
  old_values TEXT,
  new_values TEXT,
  ip_address TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
`;

const indexes = [
  'CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)',
  'CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)',
  'CREATE INDEX IF NOT EXISTS idx_farmers_user_id ON farmers(user_id)',
  'CREATE INDEX IF NOT EXISTS idx_farmers_ward_id ON farmers(ward_id)',
  'CREATE INDEX IF NOT EXISTS idx_farmers_account_status ON farmers(account_status)',
  'CREATE INDEX IF NOT EXISTS idx_production_farmer_id ON production_records(farmer_id)',
  'CREATE INDEX IF NOT EXISTS idx_production_status ON production_records(status)',
  'CREATE INDEX IF NOT EXISTS idx_market_prices_commodity ON market_prices(commodity_name)',
  'CREATE INDEX IF NOT EXISTS idx_market_prices_market ON market_prices(market_name)',
  'CREATE INDEX IF NOT EXISTS idx_market_prices_date ON market_prices(recorded_date)',
  'CREATE INDEX IF NOT EXISTS idx_sensor_readings_farmer_id ON sensor_readings(farmer_id)',
  'CREATE INDEX IF NOT EXISTS idx_sensor_readings_timestamp ON sensor_readings(reading_timestamp)',
  'CREATE INDEX IF NOT EXISTS idx_service_requests_farmer_id ON service_requests(farmer_id)',
  'CREATE INDEX IF NOT EXISTS idx_service_requests_status ON service_requests(status)',
  'CREATE INDEX IF NOT EXISTS idx_farmer_linkages_farmer_id ON farmer_linkages(farmer_id)',
  'CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id)',
  'CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id)',
];

const migrate = async () => {
  try {
    console.log('\n🔄 Starting database migration...\n');

    const db = await initDatabase();

    // Drop existing tables for fresh migration
    const dropStatements = [
      'DROP TABLE IF EXISTS audit_logs',
      'DROP TABLE IF EXISTS sensor_readings',
      'DROP TABLE IF EXISTS service_requests',
      'DROP TABLE IF EXISTS market_prices',
      'DROP TABLE IF EXISTS markets',
      'DROP TABLE IF EXISTS production_records',
      'DROP TABLE IF EXISTS farmer_linkages',
      'DROP TABLE IF EXISTS farmers',
      'DROP TABLE IF EXISTS users',
    ];

    for (const stmt of dropStatements) {
      console.log(`Executing: ${stmt}...`);
      db.run(stmt);
    }

    // Create tables — split by semicolon and run each statement
    const statements = schema.split(';').filter(stmt => stmt.trim());
    for (const statement of statements) {
      if (statement.trim()) {
        console.log(`Executing: ${statement.trim().substring(0, 60)}...`);
        db.run(statement);
      }
    }

    // Create indexes
    for (const stmt of indexes) {
      console.log(`Executing: ${stmt.substring(0, 60)}...`);
      db.run(stmt);
    }

    console.log('\n✓ Database migration completed successfully!\n');

    // Insert sample data
    await insertSampleData(db);

    // Save to disk
    saveDatabase();

    console.log('\n✅ Migration and seeding complete!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n✗ Database migration failed:', error.message);
    console.error(error);
    process.exit(1);
  }
};

const insertSampleData = async (db) => {
  console.log('\n📝 Inserting sample data...\n');

  try {
    // Generate a real bcrypt hash for 'password123'
    const passwordHash = await bcrypt.hash('password123', 10);
    console.log('✓ Generated bcrypt password hash for sample accounts');

    // ===================== USERS =====================
    const users = [
      ['admin@agrtech.com', 'Admin User', 'admin', '+254712345678'],
      ['officer@agrtech.com', 'James Ochieng', 'officer', '+254711223344'],
      ['farmer1@agrtech.com', 'John Kamau', 'farmer', '+254798765432'],
      ['farmer2@agrtech.com', 'Mary Omondi', 'farmer', '+254789876543'],
      ['farmer3@agrtech.com', 'Peter Kipchoge', 'farmer', '+254723456789'],
      ['farmer4@agrtech.com', 'Grace Mwangi', 'farmer', '+254712987654'],
      ['farmer5@agrtech.com', 'Samuel Kipketer', 'farmer', '+254701234567'],
    ];

    for (const [email, name, role, phone] of users) {
      db.run(
        `INSERT OR IGNORE INTO users (email, name, password_hash, role, phone)
         VALUES (?, ?, ?, ?, ?)`,
        [email, name, passwordHash, role, phone]
      );
    }
    console.log(`✓ Inserted ${users.length} users (password: password123)`);

    // ===================== FARMERS =====================
    const farmerUsers = users.filter(u => u[2] === 'farmer');
    const subcounties = ['Matayos', 'Nambale', 'Teso North', 'Teso South', 'Budalangi'];
    const crops = [
      ['Maize', 'Beans'],
      ['Rice', 'Vegetables'],
      ['Sugarcane', 'Maize'],
      ['Tomatoes', 'Onions'],
      ['Beans', 'Groundnuts'],
    ];

    for (let i = 0; i < farmerUsers.length; i++) {
      const [email, , , phone] = farmerUsers[i];
      const userResult = db.exec('SELECT id FROM users WHERE email = ?', [email]);
      if (userResult.length > 0 && userResult[0].values.length > 0) {
        const userId = userResult[0].values[0][0];
        db.run(
          `INSERT OR IGNORE INTO farmers (user_id, registration_number, phone, email, ward_id, subcounty, farm_size_hectares, farm_location_lat, farm_location_lng, value_chains, account_status, bio)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            `BUS-2026-${String(i + 1).padStart(4, '0')}`,
            phone,
            email,
            101 + i,
            subcounties[i],
            Math.round((Math.random() * 8 + 0.5) * 100) / 100,
            0.4347 + (Math.random() * 0.1 - 0.05),
            34.1113 + (Math.random() * 0.1 - 0.05),
            JSON.stringify(crops[i]),
            'active',
            `Experienced farmer in ${subcounties[i]} specializing in ${crops[i].join(' and ')}.`,
          ]
        );
      }
    }
    console.log(`✓ Inserted ${farmerUsers.length} farmer profiles`);

    // ===================== PRODUCTION RECORDS =====================
    const productionData = [
      { farmerId: 1, crop: 'Maize', plantDate: '2026-02-15', harvestDate: '2026-06-15', qty: 2500, yieldPH: 4200, cost: 35000, revenue: 112500, status: 'completed' },
      { farmerId: 1, crop: 'Beans', plantDate: '2026-03-01', harvestDate: '2026-06-01', qty: 800, yieldPH: 1600, cost: 18000, revenue: 96000, status: 'completed' },
      { farmerId: 2, crop: 'Rice', plantDate: '2026-03-10', harvestDate: '2026-07-10', qty: null, yieldPH: null, cost: 45000, revenue: null, status: 'ongoing' },
      { farmerId: 3, crop: 'Sugarcane', plantDate: '2025-12-01', harvestDate: '2026-12-01', qty: null, yieldPH: null, cost: 80000, revenue: null, status: 'ongoing' },
      { farmerId: 4, crop: 'Tomatoes', plantDate: '2026-04-01', harvestDate: '2026-07-01', qty: 1200, yieldPH: 8000, cost: 25000, revenue: 96000, status: 'completed' },
      { farmerId: 5, crop: 'Groundnuts', plantDate: '2026-03-15', harvestDate: '2026-07-15', qty: null, yieldPH: null, cost: 22000, revenue: null, status: 'ongoing' },
    ];

    for (const p of productionData) {
      db.run(
        `INSERT INTO production_records (farmer_id, crop_name, planting_date, expected_harvest_date, actual_harvest_date, quantity_harvested, quantity_unit, yield_per_hectare, total_cost, revenue, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.farmerId, p.crop, p.plantDate, p.harvestDate, p.status === 'completed' ? p.harvestDate : null, p.qty, 'kg', p.yieldPH, p.cost, p.revenue, p.status]
      );
    }
    console.log(`✓ Inserted ${productionData.length} production records`);

    // ===================== MARKETS =====================
    db.run(`INSERT OR IGNORE INTO markets (id, name, location, operating_days) VALUES (1, ?, ?, ?)`, ['Busia Main Market', 'Busia Town', 'Mon-Sat']);
    db.run(`INSERT OR IGNORE INTO markets (id, name, location, operating_days) VALUES (2, ?, ?, ?)`, ['Malaba Border Market', 'Malaba', 'Daily']);
    db.run(`INSERT OR IGNORE INTO markets (id, name, location, operating_days) VALUES (3, ?, ?, ?)`, ['Nambale Market', 'Nambale', 'Tue,Fri']);

    // ===================== MARKET PRICES =====================
    const commodities = [
      { name: 'Maize', unit: 'kg', basePrice: 45 },
      { name: 'Beans', unit: 'kg', basePrice: 120 },
      { name: 'Rice', unit: 'kg', basePrice: 150 },
      { name: 'Tomatoes', unit: 'kg', basePrice: 80 },
      { name: 'Onions', unit: 'kg', basePrice: 60 },
    ];

    for (const commodity of commodities) {
      for (let i = 30; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const variation = (Math.random() - 0.5) * 20;
        const price = Math.round((commodity.basePrice + variation) * 100) / 100;
        db.run(
          `INSERT INTO market_prices (market_id, market_name, commodity_name, unit, price, recorded_date)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [1, 'Busia Main Market', commodity.name, commodity.unit, price, dateStr]
        );
      }
    }
    console.log('✓ Inserted 30 days of market price data for 5 commodities');

    // ===================== SERVICE REQUESTS =====================
    // Get officer user ID
    const officerResult = db.exec("SELECT id FROM users WHERE email = 'officer@agrtech.com'");
    const officerId = officerResult.length > 0 ? officerResult[0].values[0][0] : null;

    const serviceRequests = [
      { farmerId: 1, type: 'Extension Support', title: 'Maize Disease Identification', desc: 'Need help identifying a disease affecting my maize crop in the lower field.', priority: 'high', dept: 'Crop Protection', status: 'assigned', officerId },
      { farmerId: 1, type: 'Soil Testing', title: 'Soil Analysis for New Plot', desc: 'Requesting soil testing for my newly acquired 2-acre plot before planting.', priority: 'medium', dept: 'Soil Science', status: 'pending', officerId: null },
      { farmerId: 2, type: 'Irrigation Support', title: 'Drip Irrigation Setup', desc: 'Need assistance setting up drip irrigation for my rice paddy.', priority: 'high', dept: 'Water Resources', status: 'in_progress', officerId },
      { farmerId: 3, type: 'Mechanization', title: 'Tractor for Land Preparation', desc: 'Request for tractor services to prepare 5 acres for sugarcane planting.', priority: 'medium', dept: 'Mechanization', status: 'completed', officerId },
      { farmerId: 4, type: 'Pest Control', title: 'Tomato Pest Outbreak', desc: 'Severe tuta absoluta infestation in my tomato greenhouse. Urgent intervention needed.', priority: 'critical', dept: 'Crop Protection', status: 'assigned', officerId },
      { farmerId: 5, type: 'Market Linkage', title: 'Groundnut Buyer Connection', desc: 'Looking for reliable buyers for expected groundnut harvest of 500kg.', priority: 'low', dept: 'Marketing', status: 'pending', officerId: null },
      { farmerId: 2, type: 'Inputs & Vouchers', title: 'Fertilizer Subsidy Application', desc: 'Applying for the government fertilizer subsidy program for this season.', priority: 'medium', dept: 'Input Supply', status: 'pending', officerId: null },
      { farmerId: 4, type: 'Extension Support', title: 'Greenhouse Management Training', desc: 'Request for training on greenhouse management best practices.', priority: 'low', dept: 'Extension', status: 'completed', officerId },
    ];

    for (const sr of serviceRequests) {
      db.run(
        `INSERT INTO service_requests (farmer_id, service_type, title, description, priority, department, status, assigned_officer_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [sr.farmerId, sr.type, sr.title, sr.desc, sr.priority, sr.dept, sr.status, sr.officerId]
      );
    }
    console.log(`✓ Inserted ${serviceRequests.length} service requests`);

    // ===================== FARMER LINKAGES =====================
    const linkages = [
      { farmerId: 1, partner: 'Busia Farmers Cooperative', type: 'Cooperative', contact: 'info@busiacoop.ke', linkageType: 'member', status: 'active', startDate: '2024-01-15' },
      { farmerId: 1, partner: 'Kenya Seed Company', type: 'Input Supplier', contact: 'sales@kenyaseed.co.ke', linkageType: 'buyer', status: 'active', startDate: '2025-03-01' },
      { farmerId: 2, partner: 'Rice Millers Association', type: 'Processor', contact: 'info@ricemillers.ke', linkageType: 'supplier', status: 'active', startDate: '2025-06-10' },
      { farmerId: 2, partner: 'Equity Bank - Agri Loans', type: 'Financial Institution', contact: 'agri@equitybank.co.ke', linkageType: 'borrower', status: 'active', startDate: '2025-01-20' },
      { farmerId: 3, partner: 'Mumias Sugar Company', type: 'Buyer', contact: 'supply@mumias.co.ke', linkageType: 'supplier', status: 'active', startDate: '2024-12-01' },
      { farmerId: 4, partner: 'Twiga Foods Ltd', type: 'Aggregator', contact: 'farmers@twiga.com', linkageType: 'supplier', status: 'active', startDate: '2025-04-15' },
      { farmerId: 4, partner: 'Koppert Biological Systems', type: 'Input Supplier', contact: 'info@koppert.co.ke', linkageType: 'buyer', status: 'active', startDate: '2025-05-01' },
      { farmerId: 5, partner: 'Export Trading Company', type: 'Exporter', contact: 'trade@exportco.ke', linkageType: 'supplier', status: 'pending', startDate: '2026-06-01' },
      { farmerId: 1, partner: 'Busia Transport SACCO', type: 'Transport Provider', contact: 'logistics@busiatransport.ke', linkageType: 'client', status: 'active', startDate: '2025-08-01' },
      { farmerId: 3, partner: 'KALRO Western', type: 'Research Body', contact: 'western@kalro.org', linkageType: 'partner', status: 'active', startDate: '2025-02-15' },
    ];

    for (const l of linkages) {
      db.run(
        `INSERT INTO farmer_linkages (farmer_id, partner_name, partner_type, partner_contact, linkage_type, status, start_date)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [l.farmerId, l.partner, l.type, l.contact, l.linkageType, l.status, l.startDate]
      );
    }
    console.log(`✓ Inserted ${linkages.length} farmer linkages`);

    // ===================== SENSOR READINGS =====================
    const sensorTypes = [
      { type: 'temperature', name: 'Temp Sensor', unit: '°C', min: 18, max: 35 },
      { type: 'humidity', name: 'Humidity Sensor', unit: '%', min: 40, max: 90 },
      { type: 'soil_moisture', name: 'Soil Moisture', unit: '%', min: 20, max: 80 },
      { type: 'ph', name: 'pH Sensor', unit: 'pH', min: 5.5, max: 7.5 },
    ];

    // Generate readings for 3 farmers, 4 sensor types, last 48 hours
    for (const farmerId of [1, 2, 4]) {
      for (const sensor of sensorTypes) {
        for (let h = 48; h >= 0; h -= 2) {
          const ts = new Date();
          ts.setHours(ts.getHours() - h);
          const value = Math.round((sensor.min + Math.random() * (sensor.max - sensor.min)) * 100) / 100;
          const batteryLevel = Math.round((70 + Math.random() * 30) * 10) / 10;
          db.run(
            `INSERT INTO sensor_readings (farmer_id, sensor_type, sensor_name, sensor_location, reading_value, unit_of_measure, reading_timestamp, status, battery_level)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              farmerId,
              sensor.type,
              `${sensor.name} - Farm ${farmerId}`,
              `Field ${String.fromCharCode(64 + farmerId)}`,
              value,
              sensor.unit,
              ts.toISOString(),
              'active',
              batteryLevel,
            ]
          );
        }
      }
    }
    console.log('✓ Inserted sensor readings (4 types × 3 farms × 25 intervals)');

    console.log('\n✓ All sample data inserted successfully!\n');
    console.log('📋 Sample Login Credentials:');
    console.log('   Admin:   admin@agrtech.com   / password123');
    console.log('   Officer: officer@agrtech.com / password123');
    console.log('   Farmer:  farmer1@agrtech.com / password123');
    console.log('   (All accounts use password: password123)\n');
  } catch (error) {
    console.error('Sample data insertion error:', error.message);
    throw error;
  }
};

if (require.main === module) {
  migrate();
}

module.exports = { migrate };
