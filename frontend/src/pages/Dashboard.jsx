import React from 'react';
import Icon from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { getWardsByCountyId, getCountyById } from '../data/mockCounties';

export default function Dashboard() {
  const { selectedCounty, selectedWards } = useAuth();
  const currentCounty = getCountyById(selectedCounty);
  const allWards = getWardsByCountyId(selectedCounty);
  
  // Get all value chains from selected wards
  const allValueChains = new Set();
  selectedWards.forEach(wardId => {
    const ward = allWards.find(w => w.id === wardId);
    if (ward) {
      ward.valueChains.forEach(chain => allValueChains.add(chain));
    }
  });
  const selectedWardNames = allWards
    .filter(w => selectedWards.includes(w.id))
    .map(w => w.name)
    .join(', ');

  const stats = [
    { label: 'Active Farms', value: '24', change: '+2 this month', icon: 'crop' },
    { label: 'Total Production', value: '1.2M', change: 'kg this season', icon: 'production' },
    { label: 'Market Value', value: 'KES 45K', change: 'Average unit price', icon: 'market' },
    { label: 'System Health', value: '92%', change: 'Sensors online', icon: 'sensors' },
  ];

  const recentActivity = [
    { type: 'Production', text: 'New harvest recorded - Field A', time: '2 hours ago', color: 'emerald' },
    { type: 'Service', text: 'Irrigation service request accepted', time: '5 hours ago', color: 'blue' },
    { type: 'Market', text: 'Price alert: Maize prices up 12%', time: '1 day ago', color: 'amber' },
  ];

  const quickActions = [
    { label: 'Log Harvest', icon: 'crop' },
    { label: 'Request Service', icon: 'services' },
    { label: 'Check Market', icon: 'market' },
    { label: 'Weather', icon: 'weather' },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="border-b border-gray-100 pb-6">
        <h1 className="section-title text-slate-900">Dashboard</h1>
        <p className="section-subtitle">County Integrated Agricultural Management System</p>
      </div>

      {/* Location & Value Chains Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* County & Wards */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Coverage Area</h3>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">County</p>
              <p className="text-lg font-bold text-emerald-700 mt-1">{currentCounty?.name}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Wards</p>
              <p className="text-sm font-medium text-slate-900 mt-1">{selectedWardNames || 'No wards selected'}</p>
            </div>
          </div>
        </div>

        {/* Value Chains */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Value Chains</h3>
          {allValueChains.size > 0 ? (
            <div className="flex flex-wrap gap-2">
              {Array.from(allValueChains).map((chain) => (
                <span
                  key={chain}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                >
                  {chain}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600">No value chains available for selected wards</p>
          )}
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="metric-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{stat.label}</p>
              </div>
              <div className="p-2 bg-emerald-50 rounded-lg">
                <Icon name={stat.icon} size={18} color="#15803d" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-slate-900 mb-2">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.change}</p>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 card card-padding">
          <div className="mb-6">
            <h2 className="section-title">Recent Activity</h2>
            <p className="section-subtitle">Latest updates from your farms</p>
          </div>

          <div className="space-y-4">
            {recentActivity.map((item, i) => (
              <div key={i} className="table-row">
                <div className="flex items-start gap-4 py-4">
                  <div className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                    item.color === 'emerald' ? 'bg-emerald-50 text-emerald-700' :
                    item.color === 'blue' ? 'bg-blue-50 text-blue-700' :
                    'bg-amber-50 text-amber-700'
                  }`}>
                    {item.type}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900">{item.text}</p>
                    <p className="text-xs text-slate-500 mt-1">{item.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card card-padding">
          <div className="mb-6">
            <h2 className="section-title">Quick Actions</h2>
            <p className="section-subtitle">Common tasks</p>
          </div>

          <div className="space-y-3">
            {quickActions.map((action, i) => (
              <button key={i} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-50 text-slate-700 font-semibold transition-colors border border-gray-100 hover:border-emerald-200">
                <Icon name={action.icon} size={16} color="#15803d" />
                <span>{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Resource Allocation Table */}
      <div className="card overflow-hidden">
        <div className="card-padding border-b border-gray-100">
          <h2 className="section-title">Resource Allocations</h2>
          <p className="section-subtitle">Value chain distribution this season</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-gray-100">
                <th className="table-header">Resource</th>
                <th className="table-header">Allocated</th>
                <th className="table-header">Used</th>
                <th className="table-header">Status</th>
                <th className="table-header">Progress</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'Fertilizer', allocated: '5,000 kg', used: '3,200 kg', status: 'In Use', progress: 64 },
                { name: 'Seeds', allocated: '2,500 bags', used: '2,100 bags', status: 'Delivered', progress: 84 },
                { name: 'Irrigation Water', allocated: '50,000 L', used: '32,500 L', status: 'Pending', progress: 65 },
                { name: 'Farm Equipment', allocated: '12 units', used: '10 units', status: 'In-Transit', progress: 83 },
              ].map((item, i) => (
                <tr key={i} className="table-row hover:bg-slate-50/50">
                  <td className="table-cell font-semibold text-slate-900">{item.name}</td>
                  <td className="table-cell text-slate-700">{item.allocated}</td>
                  <td className="table-cell text-slate-700">{item.used}</td>
                  <td className="table-cell">
                    <span className={`premium-badge ${
                      item.status === 'Delivered' ? 'badge-delivered' :
                      item.status === 'In Use' ? 'badge-pending' :
                      item.status === 'In-Transit' ? 'badge-in-transit' :
                      'badge-pending'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full" style={{ width: `${item.progress}%` }}></div>
                      </div>
                      <span className="text-xs font-semibold text-slate-600">{item.progress}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
