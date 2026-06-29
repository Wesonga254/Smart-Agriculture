const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');

// Generate JWT Token
const generateToken = (userId, email, role) => {
  return jwt.sign(
    { id: userId, email, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Register new user
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  // Check if user already exists
  const existingUser = pool.query(
    'SELECT id FROM users WHERE email = ?',
    [email]
  );

  if (existingUser.rows.length > 0) {
    return res.status(409).json({
      success: false,
      message: 'User already exists',
    });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Insert user
  const result = pool.query(
    `INSERT INTO users (email, name, password_hash, role, is_active) 
     VALUES (?, ?, ?, ?, ?)
     RETURNING id, email, name, role`,
    [email, name, hashedPassword, role || 'farmer', 1]
  );

  const user = result.rows[0];

  // If farmer role, create farmer record
  if ((role || 'farmer') === 'farmer') {
    pool.query(
      `INSERT INTO farmers (user_id, email, account_status) 
       VALUES (?, ?, ?)`,
      [user.id, user.email, 'active']
    );
  }

  // Generate token
  const token = generateToken(user.id, user.email, user.role);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token,
    },
  });
});

// Login user
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Check for required fields
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password required',
    });
  }

  // Get user from database
  const result = pool.query(
    'SELECT id, email, name, password_hash, role, is_active FROM users WHERE email = ?',
    [email]
  );

  if (result.rows.length === 0) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  const user = result.rows[0];

  // Check if user is active
  if (!user.is_active) {
    return res.status(401).json({
      success: false,
      message: 'Account is inactive',
    });
  }

  // Compare passwords
  const passwordMatch = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  // Generate token
  const token = generateToken(user.id, user.email, user.role);

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token,
    },
  });
});

// Get current user
exports.getCurrentUser = asyncHandler(async (req, res) => {
  const result = pool.query(
    'SELECT id, email, name, role, phone FROM users WHERE id = ?',
    [req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  const user = result.rows[0];

  res.json({
    success: true,
    data: { user },
  });
});

// Update user profile
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const userId = req.user.id;

  const result = pool.query(
    `UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone), updated_at = datetime('now') 
     WHERE id = ?
     RETURNING id, email, name, role, phone`,
    [name, phone, userId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: { user: result.rows[0] },
  });
});

// Change password
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Current password and new password required',
    });
  }

  // Get current user
  const userResult = pool.query(
    'SELECT password_hash FROM users WHERE id = ?',
    [userId]
  );

  if (userResult.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  // Verify current password
  const passwordMatch = await bcrypt.compare(currentPassword, userResult.rows[0].password_hash);

  if (!passwordMatch) {
    return res.status(401).json({
      success: false,
      message: 'Current password is incorrect',
    });
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update password
  pool.query(
    "UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?",
    [hashedPassword, userId]
  );

  res.json({
    success: true,
    message: 'Password changed successfully',
  });
});
