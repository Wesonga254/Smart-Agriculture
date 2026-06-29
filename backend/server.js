require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { testConnection } = require('./config/database');
const { errorHandler, asyncHandler } = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/auth');
const farmerRoutes = require('./routes/farmers');
const productionRoutes = require('./routes/production');
const marketRoutes = require('./routes/markets');
const serviceRequestRoutes = require('./routes/serviceRequests');
const linkageRoutes = require('./routes/linkages');
const sensorRoutes = require('./routes/sensors');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    // In development, allow any localhost origin
    if (process.env.NODE_ENV !== 'production' && origin.match(/^http:\/\/localhost:\d+$/)) {
      return callback(null, true);
    }
    // In production, check against FRONTEND_URL
    if (origin === process.env.FRONTEND_URL) {
      return callback(null, true);
    }
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} [${duration}ms]`);
  });
  
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date(),
    uptime: process.uptime(),
  });
});

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/farmers', farmerRoutes);
app.use('/api/v1/production', productionRoutes);
app.use('/api/v1/markets', marketRoutes);
app.use('/api/v1/service-requests', serviceRequestRoutes);
app.use('/api/v1/linkages', linkageRoutes);
app.use('/api/v1/sensors', sensorRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'AgrTech Smart Agriculture Backend API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/v1/auth',
      farmers: '/api/v1/farmers',
      production: '/api/v1/production',
      markets: '/api/v1/markets',
      serviceRequests: '/api/v1/service-requests',
      linkages: '/api/v1/linkages',
      sensors: '/api/v1/sensors',
      dashboard: '/api/v1/dashboard',
      health: '/health',
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
  });
});

// Error handling middleware
app.use(errorHandler);

// Server startup
const startServer = async () => {
  try {
    console.log('\n🚀 Starting AgrTech Backend Server (clean DB reload)...\n');

    // Test database connection
    const dbConnected = await testConnection();

    if (!dbConnected) {
      throw new Error('Failed to connect to database');
    }

    // Start server
    app.listen(PORT, () => {
      console.log(`✓ Server running on http://localhost:${PORT}`);
      console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`✓ CORS enabled for: ${process.env.FRONTEND_URL || 'http://localhost:5174'}`);
      console.log('\n📚 API Documentation:');
      console.log('  GET  http://localhost:' + PORT);
      console.log('  GET  http://localhost:' + PORT + '/health\n');
    });
  } catch (error) {
    console.error('\n✗ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n👋 Server shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\n👋 Server terminating...');
  process.exit(0);
});

startServer();
