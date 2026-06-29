import React, { useState } from 'react';
import Icon from '../components/Icon';

export default function Linkages() {
  const [expandedId, setExpandedId] = useState(null);

  const partners = [
    {
      id: '1',
      name: 'Nairobi Fresh Aggregation Ltd',
      type: 'Aggregator',
      specialization: 'Vegetables, Fruits',
      volume: '50-200 tons/month',
      reach: '8 districts',
      contact: 'info@nairobi-fresh.co.ke',
      status: 'Active',
      icon: 'production',
      color: 'blue',
    },
    {
      id: '2',
      name: 'Green Valley Export',
      type: 'Exporter',
      specialization: 'Horticultural Products',
      volume: '100-500 tons/month',
      reach: 'Regional & International',
      contact: 'export@greenvalley.ke',
      status: 'Active',
      icon: 'market',
      color: 'emerald',
    },
    {
      id: '3',
      name: 'Cooperative Finance Initiative',
      type: 'Finance Partner',
      specialization: 'Farming Loans, Input Financing',
      volume: 'Up to $50K per farmer',
      reach: 'Nationwide',
      contact: 'loans@coopfi.ke',
      status: 'Active',
      icon: 'market',
      color: 'amber',
    },
    {
      id: '4',
      name: 'SmartFarm Tech Solutions',
      type: 'Technology Partner',
      specialization: 'IoT Sensors, Data Analytics',
      volume: 'Scalable',
      reach: 'East Africa',
      contact: 'partners@smartfarm.tech',
      status: 'New',
      icon: 'analytics',
      color: 'purple',
    },
    {
      id: '5',
      name: 'LocalMart Retail Network',
      type: 'Retailer',
      specialization: 'Distribution, Last-mile Retail',
      volume: '20-100 tons/month',
      reach: '15 urban centers',
      contact: 'b2b@localmart.ke',
      status: 'Active',
      icon: 'crop',
      color: 'red',
    },
  ];

  const getTypeColor = (type) => {
    switch(type) {
      case 'Aggregator': return { bg: 'bg-blue-50', text: 'text-blue-700', icon: '#0284c7' };
      case 'Exporter': return { bg: 'bg-emerald-50', text: 'text-emerald-700', icon: '#16a34a' };
      case 'Finance Partner': return { bg: 'bg-amber-50', text: 'text-amber-700', icon: '#b45309' };
      case 'Technology Partner': return { bg: 'bg-purple-50', text: 'text-purple-700', icon: '#9333ea' };
      case 'Retailer': return { bg: 'bg-rose-50', text: 'text-rose-700', icon: '#dc2626' };
      default: return { bg: 'bg-slate-50', text: 'text-slate-700', icon: '#64748b' };
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="border-b border-gray-100 pb-6">
        <h1 className="text-3xl font-bold text-slate-900">Market Linkages & Partners</h1>
        <p className="text-slate-600 mt-2">Direct connections to aggregators, exporters, financiers, and retailers</p>
      </div>

      {/* Partner Categories */}
      <div className="flex flex-wrap gap-2">
        {['Aggregators', 'Exporters', 'Finance', 'Technology', 'Retail'].map((cat, i) => (
          <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            <Icon name="crop" size={14} color="currentColor" />
            {cat}
          </span>
        ))}
      </div>

      {/* Partners Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {partners.map((partner) => {
          const colors = getTypeColor(partner.type);
          return (
            <div key={partner.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-all overflow-hidden">
              {/* Header */}
              <div className={`p-4 ${colors.bg}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className={`text-lg font-bold ${colors.text}`}>{partner.name}</h3>
                    <p className={`text-sm ${colors.text} opacity-80 mt-1`}>{partner.type}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                    partner.status === 'New'
                      ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                      : 'bg-white text-slate-700 border border-slate-200'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${partner.status === 'New' ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                    {partner.status}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="space-y-3 mb-6 pb-6 border-b border-gray-100">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Specialization</p>
                    <p className="text-slate-700 font-semibold">{partner.specialization}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Volume Capacity</p>
                    <p className="text-slate-700 font-semibold">{partner.volume}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Geographic Reach</p>
                    <p className="text-slate-700 font-semibold">{partner.reach}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Contact</p>
                    <p className="text-slate-700 font-mono text-sm">{partner.contact}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors">
                    Connect
                  </button>
                  <button className="flex-1 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors">
                    Learn More
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
