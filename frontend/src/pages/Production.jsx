import React, { useState } from 'react';
import Icon from '../components/Icon';
import ProductionForm from '../components/ProductionForm';

export default function Production() {
  const [showForm, setShowForm] = useState(false);
  const [productions, setProductions] = useState([]);

  const valueChains = [
    {
      id: '1',
      name: 'Tomato Production Chain',
      origin: 'Field A, District 1',
      ward: 'Bunyala',
      location: 'Subcounty: Bunyala, Ward: Bunyala',
      stages: ['Farming', 'Harvest', 'Processing', 'Distribution', 'Retail'],
      currentStage: 'Distribution',
      quantity: '500 kg',
      marketValue: 'KES 125,000',
      participants: ['Farm', 'Processor', 'Distributor', 'Retailer'],
      status: 'active',
    },
    {
      id: '2',
      name: 'Maize Aggregation',
      origin: 'Multi-Farm Network',
      ward: 'Teso North',
      location: 'Subcounty: Teso, Ward: Teso North',
      stages: ['Farming', 'Aggregation', 'Quality Check', 'Storage', 'Export'],
      currentStage: 'Storage',
      quantity: '5.2M kg',
      marketValue: 'KES 2,600,000',
      participants: ['12 Farms', 'Aggregator', 'Quality Lab', 'Export Partner'],
      status: 'active',
    },
    {
      id: '3',
      name: 'Dairy Cooperative',
      origin: 'Dairy Node 3',
      ward: 'Nanguba',
      location: 'Subcounty: Nanguba, Ward: Nanguba',
      stages: ['Collection', 'Chilling', 'Processing', 'Packaging', 'Distribution'],
      currentStage: 'Packaging',
      quantity: '12,000 liters',
      marketValue: 'KES 900,000',
      participants: ['5 Dairies', 'Processing', 'Packaging', 'Distribution'],
      status: 'active',
    },
    {
      id: '4',
      name: 'Bean Production',
      origin: 'Multi-Ward Collection',
      ward: 'Teso South',
      location: 'Subcounty: Teso, Ward: Teso South',
      stages: ['Farming', 'Aggregation', 'Cleaning', 'Packaging', 'Distribution'],
      currentStage: 'Cleaning',
      quantity: '2.8M kg',
      marketValue: 'KES 1,400,000',
      participants: ['8 Farms', 'Cleaning Facility', 'Packaging Unit', 'Distributor'],
      status: 'active',
    },
  ];

  const getStageIndex = (currentStage, stages) => stages.indexOf(currentStage);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="border-b border-gray-100 pb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Production & Value Chains</h1>
          <p className="text-slate-600 mt-2">Track products from farm to market through each supply chain stage</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg font-semibold hover:from-emerald-700 hover:to-emerald-800 transition flex items-center gap-2 whitespace-nowrap"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Production
        </button>
      </div>

      {/* Production Form Modal */}
      {showForm && (
        <ProductionForm
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            // Optionally reload production records here
          }}
        />
      )}

      {/* Value Chains Grid */}
      <div className="grid grid-cols-1 gap-6">
        {valueChains.map((chain) => {
          const currentStageIndex = getStageIndex(chain.currentStage, chain.stages);
          
          return (
            <div key={chain.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-900">{chain.name}</h3>
                  <p className="text-sm text-slate-600 mt-1">Origin: {chain.origin}</p>
                  <div className="mt-3 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Ward</p>
                      <p className="text-sm font-bold text-slate-900 mt-1">{chain.ward}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Location</p>
                      <p className="text-sm font-bold text-slate-900 mt-1">{chain.location}</p>
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
                  {chain.currentStage}
                </span>
              </div>

              {/* Stage Progress */}
              <div className="mb-6">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-4">Supply Chain Progress</p>
                <div className="flex items-center justify-between">
                  {chain.stages.map((stage, i) => (
                    <React.Fragment key={i}>
                      <div className={`flex flex-col items-center ${i <= currentStageIndex ? 'opacity-100' : 'opacity-50'}`}>
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm mb-2 transition-colors ${
                          i < currentStageIndex ? 'bg-emerald-100 text-emerald-700 border-2 border-emerald-500' :
                          i === currentStageIndex ? 'bg-emerald-500 text-white border-2 border-emerald-600 ring-4 ring-emerald-100' :
                          'bg-gray-100 text-gray-400 border-2 border-gray-200'
                        }`}>
                          {i < currentStageIndex ? '✓' : i + 1}
                        </div>
                        <span className="text-xs font-semibold text-slate-600 text-center">{stage}</span>
                      </div>
                      {i < chain.stages.length - 1 && (
                        <div className={`flex-1 h-1 mx-2 rounded-full ${i < currentStageIndex ? 'bg-emerald-500' : 'bg-gray-200'}`}></div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-3 gap-4 mb-6 pb-6 border-b border-gray-100">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Quantity</p>
                  <p className="text-lg font-bold text-slate-900">{chain.quantity}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Market Value</p>
                  <p className="text-lg font-bold text-slate-900">{chain.marketValue}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Participants</p>
                  <p className="text-sm font-semibold text-slate-900">{chain.participants.length} involved</p>
                </div>
              </div>

              {/* Participants */}
              <div className="mb-6">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-3">Supply Chain Partners</p>
                <div className="flex flex-wrap gap-2">
                  {chain.participants.map((participant, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-50 text-slate-700 text-sm font-medium border border-slate-200">
                      <Icon name="crop" size={14} color="#64748b" />
                      {participant}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <button className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100 transition-colors border border-emerald-200">
                <Icon name="production" size={16} color="currentColor" />
                View Full Details
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
