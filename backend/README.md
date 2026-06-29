# AgrTech Backend API

Backend server for AgrTech Smart Agriculture System built with Node.js and Express.

## Features

- ✅ JWT-based authentication (Register, Login)
- ✅ Role-based access control (Farmer, Officer, Admin)
- ✅ Farmer management (CRUD operations)
- ✅ PostgreSQL database with optimized schema
- ✅ Input validation and error handling
- ✅ CORS support
- ✅ Security with Helmet.js
- ✅ Password hashing with bcryptjs

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

### 1. Clone and Navigate to Backend

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=agrtech_db
DB_USER=postgres
DB_PASSWORD=your_secure_password
DB_POOL_MIN=2
DB_POOL_MAX=10

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_secure_jwt_secret_key_here_change_in_production
JWT_EXPIRE=7d

# CORS Configuration
FRONTEND_URL=http://localhost:5174
```

### 4. Create PostgreSQL Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE agrtech_db;

# Exit psql
\q
```

### 5. Run Database Migration

```bash
npm run migrate
```

This will create all tables, indexes, and insert sample data.

## Running the Server

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will be available at `http://localhost:5000`

## API Endpoints

### Authentication

#### Register
```bash
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "John Kamau",
  "email": "john@example.com",
  "password": "secure_password",
  "role": "farmer"
}
```

#### Login
```bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "secure_password"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "email": "john@example.com",
      "name": "John Kamau",
      "role": "farmer"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Get Current User
```bash
GET /api/v1/auth/me
Authorization: Bearer <token>
```

#### Update Profile
```bash
PUT /api/v1/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Kamau Updated",
  "phone": "+254798765432"
}
```

#### Change Password
```bash
POST /api/v1/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "old_password",
  "newPassword": "new_password"
}
```

### Farmers

#### Get All Farmers
```bash
GET /api/v1/farmers?wardId=101&status=active&page=1&limit=20
Authorization: Bearer <token>
```

#### Get Single Farmer
```bash
GET /api/v1/farmers/:farmerId
Authorization: Bearer <token>
```

#### Get Current User's Farmer Profile
```bash
GET /api/v1/farmers/me/profile
Authorization: Bearer <token>
```

#### Get Farmer Statistics
```bash
GET /api/v1/farmers/:farmerId/stats
Authorization: Bearer <token>
```

#### Create Farmer (Admin/Officer)
```bash
POST /api/v1/farmers
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": 1,
  "wardId": 101,
  "subcounty": "Busia",
  "farmSizeHectares": 2.5,
  "valueChains": ["Maize", "Beans"],
  "farmLocationLat": -0.4856,
  "farmLocationLng": 34.2671
}
```

#### Update Farmer (Admin/Officer)
```bash
PUT /api/v1/farmers/:farmerId
Authorization: Bearer <token>
Content-Type: application/json

{
  "wardId": 101,
  "farmSizeHectares": 3.0,
  "valueChains": ["Maize", "Beans", "Rice"],
  "accountStatus": "active"
}
```

#### Search Farmers
```bash
GET /api/v1/farmers/search?query=john&wardId=101&valueChain=Maize
Authorization: Bearer <token>
```

## Database Schema

### Users Table
Stores authentication information for all system users.

```sql
- id (PRIMARY KEY)
- email (UNIQUE)
- name
- password_hash
- role (farmer, officer, admin)
- phone
- is_active
- created_at
- updated_at
```

### Farmers Table
Stores farmer profile information.

```sql
- id (PRIMARY KEY)
- user_id (FOREIGN KEY → users)
- registration_number (UNIQUE)
- phone
- email
- ward_id
- subcounty
- farm_size_hectares
- farm_location_lat
- farm_location_lng
- value_chains (ARRAY)
- registration_date
- account_status
- profile_image_url
- bio
- created_at
- updated_at
```

### Additional Tables
- `production_records` - Production tracking
- `market_prices` - Market commodity data
- `farmer_linkages` - Partnership relationships
- `service_requests` - Service tracking
- `sensor_readings` - Sensor data

## Authentication Flow

1. **Register**: User creates account with email, password, name, and role
2. **Login**: User provides email and password
3. **JWT Token**: Server returns JWT token valid for 7 days
4. **Authorization**: Include token in `Authorization: Bearer <token>` header
5. **Protected Routes**: Token is verified for all protected endpoints

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "param": "email",
      "msg": "Valid email is required"
    }
  ]
}
```

Common status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

## Security Considerations

- ✅ Password hashing with bcryptjs (10 salt rounds)
- ✅ JWT token expiration (7 days)
- ✅ CORS enabled for frontend URL only
- ✅ Helmet.js for security headers
- ✅ Input validation on all endpoints
- ✅ SQL injection protection via parameterized queries
- ✅ Role-based access control

## Development

### File Structure
```
backend/
├── config/
│   └── database.js          # Database connection pool
├── controllers/
│   ├── authController.js    # Authentication logic
│   └── farmerController.js  # Farmer operations
├── middleware/
│   ├── auth.js              # JWT verification
│   └── errorHandler.js      # Error handling
├── routes/
│   ├── auth.js              # Auth endpoints
│   └── farmers.js           # Farmer endpoints
├── scripts/
│   └── migrate.js           # Database migration
├── server.js                # Main server file
├── package.json
└── .env.example
```

### Adding New Endpoints

1. Create controller in `controllers/`
2. Create routes in `routes/`
3. Import routes in `server.js`
4. Add JWT authentication middleware if needed
5. Add input validation
6. Update this README

## Testing

```bash
npm test
```

## Deployment

### Environment Variables for Production

```env
NODE_ENV=production
JWT_SECRET=generate_strong_random_string
DB_PASSWORD=use_strong_database_password
FRONTEND_URL=https://your-frontend-domain.com
```

### Deploy to Heroku/AWS/DigitalOcean

1. Set production environment variables
2. Run migrations on production database
3. Deploy with `npm start`

## Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running
- Check `.env` database credentials
- Ensure database exists: `psql -l`

### JWT Token Invalid
- Check token hasn't expired
- Verify JWT_SECRET matches between frontend and backend
- Ensure Bearer token format: `Bearer <token>`

### CORS Error
- Update `FRONTEND_URL` in `.env`
- Restart server after changes

## License

ISC

## Support

For issues or questions, contact the development team.
