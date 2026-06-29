import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Header';
import Icon from './components/Icon';
import Home from './pages/Home';
import Sensors from './pages/Sensors';
import SensorDetail from './pages/SensorDetail';
import Analytics from './pages/Analytics';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Production from './pages/Production';
import ServiceRequests from './pages/ServiceRequests';
import Farmers from './pages/Farmers';
import Linkages from './pages/Linkages';
import Weather from './pages/Weather';
import Market from './pages/Market';
import Resources from './pages/Resources';

function AppRoutes() {
  const { user, isInitialized } = useAuth();

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {user ? (
        <div className="flex h-screen">
          {/* Sidebar */}
          <aside className="w-64 bg-emerald-600 border-r border-emerald-700 overflow-y-auto sticky top-0 h-screen">
            <nav className="p-6 space-y-1">
              <NavLink to="/dashboard" className={({isActive})=> isActive ? 'flex items-center gap-3 px-4 py-3 rounded-lg bg-emerald-700 text-white font-semibold' : 'flex items-center gap-3 px-4 py-3 rounded-lg text-emerald-50 hover:bg-emerald-700 transition-colors'}>
                <Icon name="dashboard" size={18} color="currentColor" />
                <span>Dashboard</span>
              </NavLink>
              
              <NavLink to="/production" className={({isActive})=> isActive ? 'flex items-center gap-3 px-4 py-3 rounded-lg bg-emerald-700 text-white font-semibold' : 'flex items-center gap-3 px-4 py-3 rounded-lg text-emerald-50 hover:bg-emerald-700 transition-colors'}>
                <Icon name="production" size={18} color="currentColor" />
                <span>Production</span>
              </NavLink>
              
              {(user.role === 'admin' || user.role === 'officer') && (
                <NavLink to="/services" className={({isActive})=> isActive ? 'flex items-center gap-3 px-4 py-3 rounded-lg bg-emerald-700 text-white font-semibold' : 'flex items-center gap-3 px-4 py-3 rounded-lg text-emerald-50 hover:bg-emerald-700 transition-colors'}>
                  <Icon name="services" size={18} color="currentColor" />
                  <span>Services</span>
                </NavLink>
              )}
              
              {(user.role === 'admin' || user.role === 'officer') && (
                <NavLink to="/farmers" className={({isActive})=> isActive ? 'flex items-center gap-3 px-4 py-3 rounded-lg bg-emerald-700 text-white font-semibold' : 'flex items-center gap-3 px-4 py-3 rounded-lg text-emerald-50 hover:bg-emerald-700 transition-colors'}>
                  <Icon name="farmers" size={18} color="currentColor" />
                  <span>Farmers</span>
                </NavLink>
              )}
              
              <NavLink to="/linkages" className={({isActive})=> isActive ? 'flex items-center gap-3 px-4 py-3 rounded-lg bg-emerald-700 text-white font-semibold' : 'flex items-center gap-3 px-4 py-3 rounded-lg text-emerald-50 hover:bg-emerald-700 transition-colors'}>
                <Icon name="linkages" size={18} color="currentColor" />
                <span>Linkages</span>
              </NavLink>
              
              <NavLink to="/weather" className={({isActive})=> isActive ? 'flex items-center gap-3 px-4 py-3 rounded-lg bg-emerald-700 text-white font-semibold' : 'flex items-center gap-3 px-4 py-3 rounded-lg text-emerald-50 hover:bg-emerald-700 transition-colors'}>
                <Icon name="weather" size={18} color="currentColor" />
                <span>Weather</span>
              </NavLink>
              
              <NavLink to="/market" className={({isActive})=> isActive ? 'flex items-center gap-3 px-4 py-3 rounded-lg bg-emerald-700 text-white font-semibold' : 'flex items-center gap-3 px-4 py-3 rounded-lg text-emerald-50 hover:bg-emerald-700 transition-colors'}>
                <Icon name="market" size={18} color="currentColor" />
                <span>Market</span>
              </NavLink>
              
              <NavLink to="/sensors" className={({isActive})=> isActive ? 'flex items-center gap-3 px-4 py-3 rounded-lg bg-emerald-700 text-white font-semibold' : 'flex items-center gap-3 px-4 py-3 rounded-lg text-emerald-50 hover:bg-emerald-700 transition-colors'}>
                <Icon name="sensors" size={18} color="currentColor" />
                <span>Sensors</span>
              </NavLink>
              
              {(user.role === 'admin' || user.role === 'officer') && (
                <NavLink to="/analytics" className={({isActive})=> isActive ? 'flex items-center gap-3 px-4 py-3 rounded-lg bg-emerald-700 text-white font-semibold' : 'flex items-center gap-3 px-4 py-3 rounded-lg text-emerald-50 hover:bg-emerald-700 transition-colors'}>
                  <Icon name="analytics" size={18} color="currentColor" />
                  <span>Analytics</span>
                </NavLink>
              )}
              
              <NavLink to="/resources" className={({isActive})=> isActive ? 'flex items-center gap-3 px-4 py-3 rounded-lg bg-emerald-700 text-white font-semibold' : 'flex items-center gap-3 px-4 py-3 rounded-lg text-emerald-50 hover:bg-emerald-700 transition-colors'}>
                <Icon name="resources" size={18} color="currentColor" />
                <span>Resources</span>
              </NavLink>
            </nav>
          </aside>

          {/* Main Content */}
          <div className="flex-1 overflow-auto flex flex-col">
            <Header />
            <main className="flex-1 p-8 overflow-auto">
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/production" element={<ProtectedRoute><Production /></ProtectedRoute>} />
                <Route path="/services" element={<ProtectedRoute requiredRoles={['admin', 'officer']}><ServiceRequests /></ProtectedRoute>} />
                <Route path="/farmers" element={<ProtectedRoute requiredRoles={['admin', 'officer']}><Farmers /></ProtectedRoute>} />
                <Route path="/linkages" element={<ProtectedRoute><Linkages /></ProtectedRoute>} />
                <Route path="/weather" element={<ProtectedRoute><Weather /></ProtectedRoute>} />
                <Route path="/market" element={<ProtectedRoute><Market /></ProtectedRoute>} />
                <Route path="/sensors" element={<ProtectedRoute><Sensors /></ProtectedRoute>} />
                <Route path="/sensors/:id" element={<ProtectedRoute><SensorDetail /></ProtectedRoute>} />
                <Route path="/analytics" element={<ProtectedRoute requiredRoles={['admin', 'officer']}><Analytics /></ProtectedRoute>} />
                <Route path="/resources" element={<ProtectedRoute><Resources /></ProtectedRoute>} />
              </Routes>
            </main>
          </div>
        </div>
      ) : (
        <main>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}
