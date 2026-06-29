# Backend Setup Guide - Step by Step

This guide will help you set up and run the AgrTech Backend API.

## Prerequisites

Make sure you have installed:
- **Node.js** v14+ (https://nodejs.org/)
- **PostgreSQL** v12+ (https://www.postgresql.org/download/)
- **npm** or **yarn** (comes with Node.js)

## Step 1: Install PostgreSQL

### Windows
1. Download from https://www.postgresql.org/download/windows/
2. Run the installer
3. Choose password for `postgres` user (remember this!)
4. Keep port as 5432
5. Complete installation

### macOS
```bash
brew install postgresql@14
brew services start postgresql@14
```

### Linux (Ubuntu)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo service postgresql start
```

## Step 2: Create Database

### Open PostgreSQL

**Windows/Mac/Linux:**
```bash
psql -U postgres
```

### Create Database and User

In the psql prompt:
```sql
CREATE DATABASE agrtech_db;
CREATE USER agrtech_user WITH PASSWORD 'your_secure_password';
ALTER ROLE agrtech_user SET client_encoding TO 'utf8';
ALTER ROLE agrtech_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE agrtech_user SET default_transaction_deferrable TO on;
ALTER ROLE agrtech_user SET default_time_zone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE agrtech_db TO agrtech_user;
\q
```

## Step 3: Setup Backend Project

### Navigate to Backend Directory
```bash
cd backend
```

### Install Dependencies
```bash
npm install
```

This will install:
- Express.js - Web framework
- pg - PostgreSQL driver
- jsonwebtoken - JWT authentication
- bcryptjs - Password hashing
- cors - Cross-origin requests
- helmet - Security headers
- express-validator - Input validation

### Create Environment File
```bash
cp .env.example .env
```

### Edit `.env` File

Open `.env` and update with your database credentials:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=agrtech_db
DB_USER=agrtech_user
DB_PASSWORD=your_secure_password
DB_POOL_MIN=2
DB_POOL_MAX=10

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=change_me_to_a_secure_random_string_32_chars_or_more
JWT_EXPIRE=7d

# CORS Configuration
FRONTEND_URL=http://localhost:5174
```

## Step 4: Run Database Migration

Create all tables and insert sample data:

```bash
npm run migrate
```

You should see:
```
✓ Database connection successful
🔄 Starting database migration...
✓ Database migration completed successfully!
📝 Inserting sample data...
✓ Sample data inserted successfully!
```

## Step 5: Start the Server

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Or Production Mode
```bash
npm start
```

You should see:
```
🚀 Starting AgrTech Backend Server...

✓ Database connection successful
✓ Server running on http://localhost:5000
✓ Environment: development
✓ CORS enabled for: http://localhost:5174
```

## Step 6: Verify Server is Running

Open your browser and visit:
```
http://localhost:5000/health
```

You should see:
```json
{
  "status": "ok",
  "timestamp": "2024-05-20T...",
  "uptime": 15.23
}
```

## Step 7: Test API Endpoints

### Test Registration

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "farmer"
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "test@example.com",
      "name": "Test User",
      "role": "farmer"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Test Login

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Test Get Farmers

Replace `<token>` with actual token from login response:

```bash
curl http://localhost:5000/api/v1/farmers \
  -H "Authorization: Bearer <token>"
```

## Step 8: Connect Frontend to Backend

Update the frontend `.env` file:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Or update the API base URL in your frontend code:

```javascript
const API_BASE_URL = 'http://localhost:5000/api/v1';
```

## Troubleshooting

### PostgreSQL Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
1. Check PostgreSQL is running: `psql -U postgres`
2. Verify DB_HOST and DB_PORT in `.env`
3. Restart PostgreSQL service

### Database Doesn't Exist
```
Error: database "agrtech_db" does not exist
```

**Solution:**
```bash
psql -U postgres
CREATE DATABASE agrtech_db;
\q
npm run migrate
```

### Port Already in Use
```
Error: listen EADDRINUSE :::5000
```

**Solution:** Change PORT in `.env` to 5001, 5002, etc.

### JWT_SECRET Not Set
```
Error: JWT_SECRET is required
```

**Solution:** Add JWT_SECRET to `.env`:
```env
JWT_SECRET=my_super_secret_key_32_characters_long_minimum
```

### CORS Error in Frontend
```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution:** Verify `FRONTEND_URL` in backend `.env` matches your frontend:
```env
FRONTEND_URL=http://localhost:5174
```

## Database Tables

The migration creates:

1. **users** - User accounts (farmers, officers, admins)
2. **farmers** - Farmer profiles
3. **production_records** - Production tracking
4. **market_prices** - Market commodity prices
5. **farmer_linkages** - Partnership relationships
6. **service_requests** - Service requests
7. **sensor_readings** - IoT sensor data

## Sample Data

The migration inserts:
- 1 Admin user: `admin@agrtech.com` / password: (hashed)
- 5 Farmer users with profiles

Use these to test before creating your own.

## Next Steps

1. ✅ Backend running and tested
2. ⏳ Connect frontend to backend
3. ⏳ Test authentication flow end-to-end
4. ⏳ Implement additional endpoints (production, market, etc.)
5. ⏳ Deploy to production

## Useful Commands

```bash
# Start server in development
npm run dev

# Start server in production
npm start

# Run database migration
npm run migrate

# Test endpoints (using curl or Postman)
curl http://localhost:5000/health

# Stop server
Ctrl + C

# View PostgreSQL databases
psql -U postgres -l

# Connect to database
psql -U agrtech_user -d agrtech_db -h localhost
```

## API Documentation

See [README.md](./README.md) for complete API documentation and all available endpoints.

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review server logs in terminal
3. Verify all prerequisites are installed
4. Check `.env` file configuration

---

**You're all set!** Your backend is now ready for development. 🎉
