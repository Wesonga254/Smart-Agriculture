import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI } from '../services/api';
import Icon from '../components/Icon';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await dashboardAPI.getStats();
        setStats(response.data.data);
      } catch (err) {
        console.error('Dashboard stats error:', err);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-slate-500 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center bg-red-50 rounded-2xl p-8 border border-red-100 max-w-md">
          <p className="text-red-600 font-semibold text-lg mb-2">Error</p>
          <p className="text-red-500">{error}</p>
          <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const u = stats?.users || {};
  const prod = stats?.production || {};
  const svc = stats?.services || {};
  const link = stats?.linkages || {};

  const formatNumber = (num) => {
    if (!num || num === 0) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString();
  };

  const formatCurrency = (amount) => {
    if (!amount || amount === 0) return 'KES 0';
    return 'KES ' + formatNumber(amount);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-amber-100 text-amber-800',
      assigned: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-indigo-100 text-indigo-800',
      completed: 'bg-emerald-100 text-emerald-800',
      critical: 'bg-red-100 text-red-800',
      high: 'bg-orange-100 text-orange-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityIcon = (priority) => {
    if (priority === 'critical') return '🔴';
    if (priority === 'high') return '🟠';
    if (priority === 'medium') return '🟡';
    return '🟢';
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="border-b border-gray-100 pb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Admin Dashboard</h1>
            <p className="text-slate-500 mt-1">County Integrated Agricultural Management System</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-emerald-50 rounded-xl border border-emerald-200">
              <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Logged in as</p>
              <p className="text-sm font-bold text-emerald-800">{user?.name} · {user?.role}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricCard
          label="Registered Farmers"
          value={u.total_farmers || 0}
          subtitle={`${u.total_users || 0} total users`}
          icon="farmers"
          color="emerald"
        />
        <MetricCard
          label="Service Requests"
          value={svc.total || 0}
          subtitle={`${svc.pending || 0} pending · ${svc.critical_open || 0} critical`}
          icon="services"
          color="blue"
        />
        <MetricCard
          label="Production Records"
          value={prod.total_records || 0}
          subtitle={`${formatNumber(prod.total_harvested_kg)} kg harvested`}
          icon="production"
          color="amber"
        />
        <MetricCard
          label="Active Linkages"
          value={link.active || 0}
          subtitle={`${link.total || 0} total partnerships`}
          icon="linkages"
          color="purple"
        />
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="admin-card p-6 bg-gradient-to-br from-emerald-600 to-emerald-800 text-white">
          <p className="text-emerald-200 text-xs font-semibold uppercase tracking-wider mb-1">Total Revenue</p>
          <p className="text-3xl font-extrabold">{formatCurrency(prod.total_revenue)}</p>
          <div className="mt-4 pt-4 border-t border-emerald-500/30 flex justify-between text-sm">
            <div>
              <p className="text-emerald-200 text-xs">Total Costs</p>
              <p className="font-bold">{formatCurrency(prod.total_cost)}</p>
            </div>
            <div>
              <p className="text-emerald-200 text-xs">Avg Yield</p>
              <p className="font-bold">{prod.avg_yield || 0} kg/ha</p>
            </div>
            <div>
              <p className="text-emerald-200 text-xs">Completed</p>
              <p className="font-bold">{prod.completed || 0} records</p>
            </div>
          </div>
        </div>

        {/* Service Request Breakdown */}
        <div className="admin-card p-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Service Request Status</h3>
          <div className="space-y-3">
            <StatusBar label="Pending" count={svc.pending || 0} total={svc.total || 1} color="bg-amber-500" />
            <StatusBar label="Assigned" count={svc.assigned || 0} total={svc.total || 1} color="bg-blue-500" />
            <StatusBar label="In Progress" count={svc.in_progress || 0} total={svc.total || 1} color="bg-indigo-500" />
            <StatusBar label="Completed" count={svc.completed || 0} total={svc.total || 1} color="bg-emerald-500" />
          </div>
          {(svc.critical_open > 0 || svc.high_open > 0) && (
            <div className="mt-4 pt-3 border-t border-gray-100 flex gap-3">
              {svc.critical_open > 0 && (
                <span className="px-2.5 py-1 bg-red-50 text-red-700 text-xs font-bold rounded-lg">
                  🔴 {svc.critical_open} Critical
                </span>
              )}
              {svc.high_open > 0 && (
                <span className="px-2.5 py-1 bg-orange-50 text-orange-700 text-xs font-bold rounded-lg">
                  🟠 {svc.high_open} High
                </span>
              )}
            </div>
          )}
        </div>

        {/* User Breakdown */}
        <div className="admin-card p-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">System Users</h3>
          <div className="grid grid-cols-2 gap-4">
            <UserStat label="Farmers" count={u.total_farmers || 0} icon="🌾" bgColor="bg-green-50" />
            <UserStat label="Officers" count={u.total_officers || 0} icon="👨‍💼" bgColor="bg-blue-50" />
            <UserStat label="Admins" count={u.total_admins || 0} icon="🛡️" bgColor="bg-purple-50" />
            <UserStat label="Active" count={u.active_users || 0} icon="✅" bgColor="bg-emerald-50" />
          </div>
        </div>
      </div>

      {/* Middle Section: Departments + Crops */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Services by Department */}
        <div className="admin-card p-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Services by Department</h3>
          {stats?.services_by_department?.length > 0 ? (
            <div className="space-y-3">
              {stats.services_by_department.map((dept, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                  <div>
                    <p className="text-sm font-bold text-slate-800">{dept.department}</p>
                    <p className="text-xs text-slate-500">{dept.pending} pending · {dept.completed} completed</p>
                  </div>
                  <span className="text-lg font-extrabold text-slate-900">{dept.total}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState message="No service requests yet" />
          )}
        </div>

        {/* Top Crops */}
        <div className="admin-card p-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Top Crops</h3>
          {stats?.top_crops?.length > 0 ? (
            <div className="space-y-3">
              {stats.top_crops.map((crop, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 flex items-center justify-center bg-emerald-100 text-emerald-700 rounded-lg font-extrabold text-sm">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{crop.crop_name}</p>
                      <p className="text-xs text-slate-500">{crop.records} records · {formatNumber(crop.total_harvested)} kg</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-800">{crop.avg_yield}</p>
                    <p className="text-xs text-slate-500">kg/ha avg</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState message="No production data yet" />
          )}
        </div>
      </div>

      {/* Bottom Section: Recent Activity + Market + Farmer Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Service Requests */}
        <div className="lg:col-span-2 admin-card p-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Recent Service Requests</h3>
          {stats?.recent_requests?.length > 0 ? (
            <div className="space-y-3">
              {stats.recent_requests.map((req, i) => (
                <div key={i} className="flex items-start gap-4 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                  <span className="text-lg mt-0.5">{getPriorityIcon(req.priority)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{req.title || req.service_type}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {req.farmer_name || 'Unknown farmer'} · {req.department || 'Unassigned dept'}
                        </p>
                      </div>
                      <span className={`px-2 py-0.5 text-xs font-bold rounded-md whitespace-nowrap ${getStatusColor(req.status)}`}>
                        {req.status?.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {req.created_at ? new Date(req.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState message="No service requests yet" />
          )}
        </div>

        {/* Farmer Distribution */}
        <div className="admin-card p-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Farmers by Sub-County</h3>
          {stats?.farmers_by_subcounty?.length > 0 ? (
            <div className="space-y-3">
              {stats.farmers_by_subcounty.map((item, i) => {
                const total = stats.farmers_by_subcounty.reduce((s, x) => s + x.count, 0);
                const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
                return (
                  <div key={i} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold text-slate-700">{item.subcounty}</span>
                      <span className="font-bold text-slate-900">{item.count} <span className="text-slate-400 font-normal text-xs">({pct}%)</span></span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-500" style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState message="No farmers registered yet" />
          )}

          {/* Linkages by Type */}
          {stats?.linkages_by_type?.length > 0 && (
            <div className="mt-6 pt-5 border-t border-gray-100">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Partner Types</h3>
              <div className="flex flex-wrap gap-2">
                {stats.linkages_by_type.map((item, i) => (
                  <span key={i} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold">
                    {item.partner_type} <span className="text-slate-400">({item.count})</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Market Prices Summary */}
      {stats?.market_summary?.length > 0 && (
        <div className="admin-card p-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Market Prices (Last 7 Days)</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider pb-3 pr-4">Commodity</th>
                  <th className="text-right text-xs font-bold text-slate-500 uppercase tracking-wider pb-3 px-4">Avg Price</th>
                  <th className="text-right text-xs font-bold text-slate-500 uppercase tracking-wider pb-3 px-4">Min</th>
                  <th className="text-right text-xs font-bold text-slate-500 uppercase tracking-wider pb-3 px-4">Max</th>
                  <th className="text-right text-xs font-bold text-slate-500 uppercase tracking-wider pb-3 pl-4">Data Points</th>
                </tr>
              </thead>
              <tbody>
                {stats.market_summary.map((item, i) => (
                  <tr key={i} className="border-b border-gray-50 hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-4">
                      <span className="font-bold text-slate-800">{item.commodity_name}</span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="font-extrabold text-emerald-700">KES {item.avg_price}</span>
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-slate-600">{item.min_price}</td>
                    <td className="py-3 px-4 text-right text-sm text-slate-600">{item.max_price}</td>
                    <td className="py-3 pl-4 text-right text-sm text-slate-400">{item.data_points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Users */}
      {stats?.recent_users?.length > 0 && (
        <div className="admin-card p-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Recent Users</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider pb-3 pr-4">Name</th>
                  <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider pb-3 px-4">Email</th>
                  <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider pb-3 px-4">Role</th>
                  <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider pb-3 pl-4">Joined</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_users.map((u, i) => (
                  <tr key={i} className="border-b border-gray-50 hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold text-xs">
                          {u.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <span className="font-semibold text-slate-800">{u.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600">{u.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 text-xs font-bold rounded-md ${
                        u.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                        u.role === 'officer' ? 'bg-blue-100 text-blue-800' :
                        'bg-emerald-100 text-emerald-800'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 pl-4 text-sm text-slate-400">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Sub-components ─── */

function MetricCard({ label, value, subtitle, icon, color }) {
  const colorMap = {
    emerald: { bg: 'bg-emerald-50', iconBg: 'bg-emerald-100', text: 'text-emerald-700', iconColor: '#059669' },
    blue:    { bg: 'bg-blue-50',    iconBg: 'bg-blue-100',    text: 'text-blue-700',    iconColor: '#2563eb' },
    amber:   { bg: 'bg-amber-50',   iconBg: 'bg-amber-100',   text: 'text-amber-700',   iconColor: '#d97706' },
    purple:  { bg: 'bg-purple-50',  iconBg: 'bg-purple-100',  text: 'text-purple-700',  iconColor: '#7c3aed' },
  };
  const c = colorMap[color] || colorMap.emerald;

  return (
    <div className="admin-card p-6 hover:shadow-lg transition-all duration-300 group">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
        </div>
        <div className={`p-2.5 ${c.iconBg} rounded-xl group-hover:scale-110 transition-transform duration-300`}>
          <Icon name={icon} size={20} color={c.iconColor} />
        </div>
      </div>
      <p className="text-4xl font-extrabold text-slate-900 tracking-tight">{value}</p>
      <p className="text-xs text-slate-500 mt-2">{subtitle}</p>
    </div>
  );
}

function StatusBar({ label, count, total, color }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-slate-600 font-medium">{label}</span>
        <span className="font-bold text-slate-800">{count}</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }}></div>
      </div>
    </div>
  );
}

function UserStat({ label, count, icon, bgColor }) {
  return (
    <div className={`${bgColor} rounded-xl p-4 text-center`}>
      <span className="text-2xl">{icon}</span>
      <p className="text-2xl font-extrabold text-slate-900 mt-1">{count}</p>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-3">
        <Icon name="dashboard" size={28} color="#94a3b8" />
      </div>
      <p className="text-sm text-slate-400 font-medium">{message}</p>
      <p className="text-xs text-slate-300 mt-1">Data will appear here once records are added</p>
    </div>
  );
}
