import React, { useState } from 'react';
import Icon from '../components/Icon';
import { farmers } from '../data/mockFarmers';

export default function Farmers() {
  const [selectedFarmer, setSelectedFarmer] = useState(null);
  const [filterWard, setFilterWard] = useState('all');

  // Get unique wards
  const wards = ['all', ...new Set(farmers.map(f => f.ward))];

  // Filter farmers
  const filteredFarmers = filterWard === 'all' 
    ? farmers 
    : farmers.filter(f => f.ward === filterWard);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="border-b border-gray-100 pb-6">
        <h1 className="text-3xl font-bold text-slate-900">Farmers Directory</h1>
        <p className="text-slate-600 mt-2">Connect with and monitor registered farmers across Busia County</p>
      </div>

      {/* Ward Filter */}
      <div className="flex flex-wrap gap-3">
        {wards.map((ward) => (
          <button
            key={ward}
            onClick={() => setFilterWard(ward)}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              filterWard === ward
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {ward === 'all' ? 'All Wards' : ward}
          </button>
        ))}
      </div>

      {/* Farmers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFarmers.map((farmer) => (
          <div
            key={farmer.id}
            onClick={() => setSelectedFarmer(selectedFarmer?.id === farmer.id ? null : farmer)}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-all cursor-pointer"
          >
            {/* Farmer Header */}
            <div className="flex items-start gap-4 mb-4">
              <div className="text-4xl">{farmer.profileImage}</div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-900">{farmer.name}</h3>
                <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
                  {farmer.ward}
                </p>
              </div>
            </div>

            {/* Farmer Info */}
            <div className="space-y-3 mb-4 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Icon name="crop" size={16} color="#64748b" />
                <span>{farmer.farmSize}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Icon name="alert" size={16} color="#64748b" />
                <span>{farmer.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Icon name="market" size={16} color="#64748b" />
                <span className="truncate">{farmer.email}</span>
              </div>
            </div>

            {/* Value Chains */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Value Chains</p>
              <div className="flex flex-wrap gap-2">
                {farmer.valueChains.map((chain) => (
                  <span
                    key={chain}
                    className="px-2 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                  >
                    {chain}
                  </span>
                ))}
              </div>
            </div>

            {/* Registration Date */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <span className="text-xs text-slate-500">
                Registered: {new Date(farmer.registrationDate).toLocaleDateString()}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                Active
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {filteredFarmers.length === 0 && (
        <div className="text-center py-12">
          <Icon name="crop" size={48} color="#d1d5db" />
          <p className="text-slate-600 mt-4 font-medium">No farmers found</p>
        </div>
      )}

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-gray-100">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Farmers</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{farmers.length}</p>
          <p className="text-xs text-slate-600 mt-2">In Busia County</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Farmers</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{farmers.filter(f => f.status === 'active').length}</p>
          <p className="text-xs text-slate-600 mt-2">Farming now</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Avg Farm Size</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {(farmers.reduce((sum, f) => sum + parseInt(f.farmSize), 0) / farmers.length).toFixed(1)}
          </p>
          <p className="text-xs text-slate-600 mt-2">Acres per farm</p>
        </div>
      </div>
    </div>
  );
}
