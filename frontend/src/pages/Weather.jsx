import React from 'react';
import Icon from '../components/Icon';

export default function Weather() {
  const current = {
    temp: 24,
    condition: 'Partly Cloudy',
    humidity: 65,
    windSpeed: 12,
    uvIndex: 7,
    rainfall: 0,
  };

  const forecast = [
    { day: 'Tomorrow', high: 26, low: 18, condition: 'Sunny', rain: '10%' },
    { day: 'Wed', high: 24, low: 16, condition: 'Cloudy', rain: '40%' },
    { day: 'Thu', high: 22, low: 15, condition: 'Rainy', rain: '85%' },
    { day: 'Fri', high: 23, low: 17, condition: 'Scattered showers', rain: '60%' },
    { day: 'Sat', high: 25, low: 19, condition: 'Clear', rain: '5%' },
  ];

  const alerts = [
    {
      id: '1',
      type: 'warning',
      title: 'Heavy Rain Alert',
      message: 'Moderate to heavy rainfall expected Thursday. Ensure drainage systems are ready.',
    },
    {
      id: '2',
      type: 'info',
      title: 'Optimal Planting Window',
      message: 'Current soil moisture and forecast favor planting operations this week.',
    },
    {
      id: '3',
      type: 'caution',
      title: 'High UV Index',
      message: 'UV index peaks at midday (10-2 PM). Protect livestock and minimize field activities.',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="border-b border-gray-100 pb-6">
        <h1 className="text-3xl font-bold text-slate-900">Weather & Climate</h1>
        <p className="text-slate-600 mt-2">Real-time conditions and 5-day forecast for farm planning</p>
      </div>

      {/* Current Weather */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl border border-blue-200 p-8 shadow-sm">
            <p className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-4">Current Conditions</p>
            <div className="flex items-end gap-6">
              <div>
                <p className="text-6xl font-bold text-blue-600">{current.temp}°</p>
                <p className="text-xl font-semibold text-slate-700 mt-2">{current.condition}</p>
              </div>
              <div className="flex-1">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white rounded-lg p-4 border border-blue-100">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Humidity</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{current.humidity}%</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-blue-100">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Wind Speed</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{current.windSpeed} km/h</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-blue-100">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">UV Index</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{current.uvIndex}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-blue-100">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Rainfall</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{current.rainfall} mm</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Key Metrics</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">Feels Like</span>
                <span className="text-lg font-bold text-slate-900">{current.temp - 2}°C</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">Dew Point</span>
                <span className="text-lg font-bold text-slate-900">12°C</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">Visibility</span>
                <span className="text-lg font-bold text-slate-900">10 km</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Day Forecast */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-6">5-Day Forecast</h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {forecast.map((day, i) => (
            <div key={i} className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-4 border border-slate-200 hover:border-blue-300 transition-colors text-center">
              <p className="font-semibold text-slate-900 mb-3">{day.day}</p>
              <div className="flex justify-center gap-1 mb-3">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-semibold text-sm">{day.high}°</span>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-200 text-slate-600 font-semibold text-sm">{day.low}°</span>
              </div>
              <p className="text-sm font-semibold text-slate-700 mb-2">{day.condition}</p>
              <p className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded">🌧 {day.rain}</p>
            </div>
          ))}
        </div>
      </div>

      {/* AI Weather Predictions & Farmer Recommendations */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-emerald-100 rounded-lg">
            <Icon name="aiAssistant" size={20} color="#059669" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">AI Weather Intelligence & Farming Recommendations</h3>
            <p className="text-sm text-slate-600">Personalized advice based on weather patterns and crop requirements</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-emerald-200 bg-emerald-50 rounded-lg">
            <p className="font-bold text-emerald-900 mb-2">✅ Optimal for Planting</p>
            <p className="text-sm text-emerald-800">Maize: Soil moisture is ideal (42%). Plant now for best yields.</p>
          </div>
          <div className="p-4 border border-amber-200 bg-amber-50 rounded-lg">
            <p className="font-bold text-amber-900 mb-2">⚠️ Caution: High UV</p>
            <p className="text-sm text-amber-800">Protect young seedlings. Apply shade cloth or mulch during peak hours (10-2 PM).</p>
          </div>
          <div className="p-4 border border-blue-200 bg-blue-50 rounded-lg">
            <p className="font-bold text-blue-900 mb-2">💧 Irrigation Alert</p>
            <p className="text-sm text-blue-800">Thursday rain expected (85%). Reduce irrigation. Good for tomato flowering.</p>
          </div>
          <div className="p-4 border border-orange-200 bg-orange-50 rounded-lg">
            <p className="font-bold text-orange-900 mb-2">🌱 Pest Management</p>
            <p className="text-sm text-orange-800">Humidity 65% - conditions favor fungal diseases. Apply preventive spray.</p>
          </div>
        </div>
      </div>
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Weather Alerts & Advisories</h2>
        {alerts.map((alert) => (
          <div key={alert.id} className={`rounded-xl border-l-4 p-4 ${
            alert.type === 'warning' ? 'bg-amber-50 border-amber-500' :
            alert.type === 'info' ? 'bg-blue-50 border-blue-500' :
            'bg-red-50 border-red-500'
          }`}>
            <div className="flex items-start gap-4">
              <div className={`p-2 rounded-lg ${
                alert.type === 'warning' ? 'bg-amber-100' :
                alert.type === 'info' ? 'bg-blue-100' :
                'bg-red-100'
              }`}>
                {alert.type === 'warning' && <Icon name="alert" size={20} color="#b45309" />}
                {alert.type === 'info' && <Icon name="weather" size={20} color="#0284c7" />}
                {alert.type === 'caution' && <Icon name="alert" size={20} color="#dc2626" />}
              </div>
              <div className="flex-1">
                <h3 className={`font-semibold mb-1 ${
                  alert.type === 'warning' ? 'text-amber-900' :
                  alert.type === 'info' ? 'text-blue-900' :
                  'text-red-900'
                }`}>{alert.title}</h3>
                <p className={`text-sm ${
                  alert.type === 'warning' ? 'text-amber-800' :
                  alert.type === 'info' ? 'text-blue-800' :
                  'text-red-800'
                }`}>{alert.message}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
