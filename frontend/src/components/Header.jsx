import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white w-full shadow-sm">
      {/* Notification Bar - Full Width */}
      <div className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative inline-flex items-center justify-center">
            <Icon name="bell" size={24} color="white" />
            <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-400 rounded-full border border-white shadow-lg"></span>
          </div>
          <div className="text-white">
            <p className="text-sm font-bold">System Notifications</p>
            <p className="text-xs opacity-90">2 new alerts</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-white text-sm">
          <span>All systems operational</span>
        </div>
      </div>

      {/* Main Header - Busia County */}
      <div className="border-b border-gray-100 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg font-extrabold text-sm tracking-tight">
            Busia County
          </span>
          <h1 className="text-lg font-bold text-emerald-700">Smart Agriculture</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="h-8 w-px bg-gray-200"></div>
          <span className="text-sm font-semibold text-slate-900">Hi, {user?.name}</span>

          <button onClick={handleLogout} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-600 font-semibold text-sm transition-colors" title="Sign Out">
            <Icon name="logout" size={16} color="currentColor" />
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}
