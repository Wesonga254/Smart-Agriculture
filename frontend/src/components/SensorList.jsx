import React from 'react';
import Icon from './Icon';
import { Link } from 'react-router-dom';

export default function SensorList({ sensors }) {
  const getTypeColor = (type) => {
    const colors = {
      temperature: { bg: 'bg-orange-50', border: 'border-orange-200', icon: 'sensors', color: '#ea580c' },
      humidity: { bg: 'bg-blue-50', border: 'border-blue-200', icon: 'weather', color: '#0284c7' },
      soil_moisture: { bg: 'bg-amber-50', border: 'border-amber-200', icon: 'crop', color: '#b45309' },
      moisture: { bg: 'bg-green-50', border: 'border-green-200', icon: 'crop', color: '#15803d' },
      ph: { bg: 'bg-purple-50', border: 'border-purple-200', icon: 'analytics', color: '#9333ea' },
      light: { bg: 'bg-yellow-50', border: 'border-yellow-200', icon: 'sensors', color: '#ca8a04' },
    };
    return colors[type] || { bg: 'bg-slate-50', border: 'border-slate-200', icon: 'sensors', color: '#64748b' };
  };

  const getTypeLabel = (type) => {
    const labels = {
      temperature: 'Temperature',
      humidity: 'Humidity',
      soil_moisture: 'Soil Moisture',
      moisture: 'Soil Moisture',
      ph: 'pH Level',
      light: 'Light Intensity',
    };
    return labels[type] || type;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {sensors.map(sensor => {
        const typeInfo = getTypeColor(sensor.type);
        const isHealthy = sensor.currentValue > 0;
        
        return (
          <Link
            key={sensor.id}
            to={`/sensors/${sensor.id}`}
            className={`${typeInfo.bg} ${typeInfo.border} border rounded-2xl p-6 hover:shadow-md transition-all duration-200 group`}
          >
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className={`p-3 rounded-lg ${typeInfo.bg} border ${typeInfo.border}`}>
                  <Icon name={typeInfo.icon} size={24} color={typeInfo.color} />
                </div>
                <div className="flex items-center gap-1">
                  <span className={`w-2.5 h-2.5 rounded-full ${isHealthy ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></span>
                  <span className={`text-xs font-bold ${isHealthy ? 'text-emerald-700' : 'text-red-700'}`}>
                    {isHealthy ? 'Active' : 'Offline'}
                  </span>
                </div>
              </div>

              {/* Sensor Info */}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{getTypeLabel(sensor.type)}</p>
                <h3 className="text-lg font-bold text-slate-900 mt-1 group-hover:text-emerald-700 transition-colors">{sensor.name}</h3>
              </div>

              {/* Location */}
              <div className="flex items-center gap-2 pt-2 border-t border-current border-opacity-10">
                <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p className="text-xs text-slate-600">{sensor.location}</p>
              </div>

              {/* Value */}
              <div className="flex items-end justify-between pt-2 border-t border-current border-opacity-10">
                <div>
                  <p className="text-xs text-slate-600 mb-1">Current Value</p>
                  <p className="text-2xl font-bold text-slate-900">{sensor.currentValue}<span className="text-sm ml-1 text-slate-600">{sensor.unit}</span></p>
                </div>
                <div className="text-emerald-700 group-hover:translate-x-1 transition-transform">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
