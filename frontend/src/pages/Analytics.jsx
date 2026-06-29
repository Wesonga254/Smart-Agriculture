import React from 'react';
import Icon from '../components/Icon';
import sensors from '../data/mockSensors';
import SimpleChart from '../components/SimpleChart';

export default function Analytics() {
  const tempSensors = sensors.filter(s => s.type === 'temperature');
  const moistureSensors = sensors.filter(s => s.type === 'moisture');
  const lightSensors = sensors.filter(s => s.type === 'light');
  const avg = list => (list.reduce((sum, item) => sum + item.currentValue, 0) / (list.length || 1)).toFixed(1);

  const metrics = [
    { label: 'Average Temperature', value: `${avg(tempSensors)}°C`, icon: 'sensors', color: 'orange' },
    { label: 'Average Moisture', value: `${avg(moistureSensors)}%`, icon: 'weather', color: 'blue' },
    { label: 'Average Light', value: `${avg(lightSensors)} lx`, icon: 'crop', color: 'yellow' },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="border-b border-gray-100 pb-6">
        <h1 className="text-3xl font-bold text-slate-900">Analytics</h1>
        <p className="text-slate-600 mt-2">Track sensor trends and environmental insights</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {metrics.map((metric, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{metric.label}</p>
                <p className="text-3xl font-bold text-slate-900">{metric.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${
                metric.color === 'orange' ? 'bg-orange-50' :
                metric.color === 'blue' ? 'bg-blue-50' :
                'bg-yellow-50'
              }`}>
                <Icon name={metric.icon} size={20} color={
                  metric.color === 'orange' ? '#ea580c' :
                  metric.color === 'blue' ? '#0284c7' :
                  '#ca8a04'
                } />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Sensor Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Temperature */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-orange-50 rounded-lg">
              <Icon name="sensors" size={18} color="#ea580c" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Temperature</h3>
          </div>
          <div className="space-y-4">
            {tempSensors.map(s => (
              <div key={s.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                <p className="text-sm font-semibold text-slate-700 mb-3">{s.name}</p>
                <SimpleChart data={s.history} width="100%" height={50} />
              </div>
            ))}
          </div>
        </div>

        {/* Moisture */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Icon name="weather" size={18} color="#0284c7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Moisture</h3>
          </div>
          <div className="space-y-4">
            {moistureSensors.map(s => (
              <div key={s.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                <p className="text-sm font-semibold text-slate-700 mb-3">{s.name}</p>
                <SimpleChart data={s.history} width="100%" height={50} />
              </div>
            ))}
          </div>
        </div>

        {/* Light */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-yellow-50 rounded-lg">
              <Icon name="crop" size={18} color="#ca8a04" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Light</h3>
          </div>
          <div className="space-y-4">
            {lightSensors.map(s => (
              <div key={s.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                <p className="text-sm font-semibold text-slate-700 mb-3">{s.name}</p>
                <SimpleChart data={s.history} width="100%" height={50} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
