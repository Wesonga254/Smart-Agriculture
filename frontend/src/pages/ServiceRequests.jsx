import React, { useState } from 'react';
import Icon from '../components/Icon';

export default function ServiceRequests() {
  const [filter, setFilter] = useState('all');

  const services = [
    {
      id: '1',
      title: 'Irrigation Setup',
      farmer: 'John Mwangi',
      field: 'Field A, 5 acres',
      status: 'pending',
      serviceType: 'Installation',
      budget: '$1,200',
      postedDate: '3 days ago',
    },
    {
      id: '2',
      title: 'Soil Testing & Analysis',
      farmer: 'Mary Kipchoge',
      field: 'Farm B, 8 acres',
      status: 'assigned',
      serviceType: 'Consultation',
      budget: '$300',
      postedDate: '1 week ago',
    },
    {
      id: '3',
      title: 'Pest Management Program',
      farmer: 'Samuel Omondi',
      field: 'Cooperative Farm',
      status: 'in-progress',
      serviceType: 'Treatment',
      budget: '$2,500',
      postedDate: '2 weeks ago',
    },
    {
      id: '4',
      title: 'Equipment Rental - Tractor',
      farmer: 'Grace Muthoni',
      field: 'Southern Plot',
      status: 'completed',
      serviceType: 'Rental',
      budget: '$450',
      postedDate: '3 weeks ago',
    },
  ];

  const statusConfig = {
    pending: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-400' },
    assigned: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-400' },
    'in-progress': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', dot: 'bg-purple-400' },
    completed: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-400' },
  };

  const filtered = filter === 'all' ? services : services.filter(r => r.status === filter);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="border-b border-gray-100 pb-6">
        <h1 className="text-3xl font-bold text-slate-900">Service Requests</h1>
        <p className="text-slate-600 mt-2">Farmers seeking services. Service providers, connect here.</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-3">
        {['all', 'pending', 'assigned', 'in-progress', 'completed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              filter === tab
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1).replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((service) => {
          const config = statusConfig[service.status];
          return (
            <div key={service.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-shadow">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900">{service.title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{service.farmer}</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text} border ${config.border}`}>
                  <span className={`w-2 h-2 rounded-full ${config.dot}`}></span>
                  {service.status.replace('-', ' ')}
                </span>
              </div>

              {/* Details */}
              <div className="space-y-3 mb-6 pb-6 border-b border-gray-100">
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Icon name="crop" size={16} color="#64748b" />
                  <span>{service.field}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Icon name="production" size={16} color="#64748b" />
                  <span>{service.serviceType}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-600">Budget:</span>
                  <span className="text-lg font-bold text-slate-900">{service.budget}</span>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">{service.postedDate}</p>
                <button className="px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100 transition-colors border border-emerald-200">
                  {service.status === 'pending' ? 'Apply Now' : 'View'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Icon name="crop" size={48} color="#d1d5db" />
          <p className="text-slate-600 mt-4 font-medium">No services found</p>
        </div>
      )}
    </div>
  );
}
