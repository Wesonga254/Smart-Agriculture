// API Service - Centralized API calls to backend
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear storage
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============ AUTH ENDPOINTS ============

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.post('/auth/change-password', data),
};

// ============ FARMER ENDPOINTS ============

export const farmerAPI = {
  // Get all farmers with filtering and pagination
  getAllFarmers: (params = {}) => api.get('/farmers', { params }),
  
  // Get current user's farmer profile
  getCurrentFarmerProfile: () => api.get('/farmers/me/profile'),
  
  // Get current user's stats
  getCurrentFarmerStats: () => api.get('/farmers/me/stats'),
  
  // Get single farmer
  getFarmer: (farmerId) => api.get(`/farmers/${farmerId}`),
  
  // Get farmer statistics
  getFarmerStats: (farmerId) => api.get(`/farmers/${farmerId}/stats`),
  
  // Create farmer profile
  createFarmer: (data) => api.post('/farmers', data),
  
  // Update farmer profile
  updateFarmer: (farmerId, data) => api.put(`/farmers/${farmerId}`, data),
  
  // Search farmers
  searchFarmers: (params = {}) => api.get('/farmers/search', { params }),
};

// ============ PRODUCTION ENDPOINTS ============

export const productionAPI = {
  // Get all production records
  getAllProduction: (params = {}) => api.get('/production', { params }),
  
  // Get single production record
  getProduction: (productionId) => api.get(`/production/${productionId}`),
  
  // Create production record
  createProduction: (data) => api.post('/production', data),
  
  // Update production record
  updateProduction: (productionId, data) => api.put(`/production/${productionId}`, data),
  
  // Delete production record
  deleteProduction: (productionId) => api.delete(`/production/${productionId}`),
  
  // Get current user's production records
  getCurrentUserProduction: (params = {}) => api.get('/production/me', { params }),
};

// For backward compatibility, also add to farmerAPI
farmerAPI.createProduction = (data) => api.post('/production', data);
farmerAPI.getProduction = (params = {}) => api.get('/production', { params });
farmerAPI.updateProduction = (productionId, data) => api.put(`/production/${productionId}`, data);

// ============ MARKET ENDPOINTS ============

export const marketAPI = {
  // Get all market prices with filters
  getAllMarketPrices: (params = {}) => api.get('/markets', { params }),
  
  // Get all available commodities
  getAllCommodities: () => api.get('/markets/commodities/all'),
  
  // Get all markets
  getAllMarkets: () => api.get('/markets/markets/all'),
  
  // Get prices for specific commodity
  getCommodityPrices: (commodityName, params = {}) => api.get(`/markets/commodity/${commodityName}`, { params }),
  
  // Get prices for specific market
  getMarketPrices: (marketId) => api.get(`/markets/market/${marketId}`),
  
  // Get price history for a commodity
  getPriceHistory: (commodityName, marketId = 'all', days = 30) => 
    api.get(`/markets/history/${commodityName}/${marketId}`, { params: { days } }),
  
  // Get trending commodities
  getTrendingCommodities: (params = {}) => api.get('/markets/trending/all', { params }),
};

// ============ SERVICE REQUEST ENDPOINTS ============

export const serviceRequestAPI = {
  getAll: (params = {}) => api.get('/service-requests', { params }),
  getMine: (params = {}) => api.get('/service-requests/me', { params }),
  getOne: (requestId) => api.get(`/service-requests/${requestId}`),
  create: (data) => api.post('/service-requests', data),
  update: (requestId, data) => api.put(`/service-requests/${requestId}`, data),
  getStats: () => api.get('/service-requests/stats'),
};

// ============ LINKAGE ENDPOINTS ============

export const linkageAPI = {
  getAll: (params = {}) => api.get('/linkages', { params }),
  getMine: () => api.get('/linkages/me'),
  getOne: (linkageId) => api.get(`/linkages/${linkageId}`),
  create: (data) => api.post('/linkages', data),
  update: (linkageId, data) => api.put(`/linkages/${linkageId}`, data),
  delete: (linkageId) => api.delete(`/linkages/${linkageId}`),
  getStats: () => api.get('/linkages/stats'),
};

// ============ SENSOR ENDPOINTS ============

export const sensorAPI = {
  getAll: (params = {}) => api.get('/sensors', { params }),
  getMine: (params = {}) => api.get('/sensors/me', { params }),
  getOne: (readingId) => api.get(`/sensors/${readingId}`),
  create: (data) => api.post('/sensors', data),
  getLatest: (params = {}) => api.get('/sensors/latest', { params }),
  getStats: (params = {}) => api.get('/sensors/stats', { params }),
};

// ============ DASHBOARD ENDPOINTS ============

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

export default api;
