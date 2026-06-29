const bcrypt = require('bcryptjs');
const { initDatabase, saveDatabase } = require('../config/database');

const resetToAdmin = async () => {
  try {
    console.log('\n🔄 Resetting database to admin-only...\n');

    const db = await initDatabase();

    // Delete all data (order matters for foreign keys)
    const tables = [
      'audit_logs',
      'sensor_readings',
      'service_requests',
      'market_prices',
      'markets',
      'production_records',
      'farmer_linkages',
      'farmers',
      'users',
    ];

    for (const table of tables) {
      db.run(`DELETE FROM ${table}`);
      console.log(`✓ Cleared ${table}`);
    }

    // Create admin account
    const passwordHash = await bcrypt.hash('admin123', 10);
    db.run(
      `INSERT INTO users (email, name, password_hash, role, phone, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      ['admin@agrtech.com', 'System Admin', passwordHash, 'admin', '+254700000000', 1]
    );

    console.log('\n✅ Database reset complete!\n');
    console.log('📋 Admin Login Credentials:');
    console.log('   Email:    admin@agrtech.com');
    console.log('   Password: admin123');
    console.log('   Role:     admin\n');

    saveDatabase();
    process.exit(0);
  } catch (error) {
    console.error('✗ Reset failed:', error.message);
    process.exit(1);
  }
};

resetToAdmin();
