import React, { useState, useEffect } from 'react';
import Icon from '../components/Icon';
import SensorList from '../components/SensorList';
import { getSensorData, startRealtimeUpdates, stopRealtimeUpdates, getSensorAlerts } from '../services/sensorService';

export default function Sensors() {
  const [sensors, setSensors] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [isLive, setIsLive] = useState(true);
  let realtimeIntervalId = null;

  // Initialize sensors and start real-time updates
  useEffect(() => {
    // Get initial sensor data
    const initialData = getSensorData();
    setSensors(initialData);

    if (isLive) {
      // Start real-time updates
      realtimeIntervalId = startRealtimeUpdates((updatedSensors) => {
        setSensors(updatedSensors);
        setAlerts(getSensorAlerts());
      }, 5000); // Update every 5 seconds
    }

    // Cleanup on unmount
    return () => {
      if (realtimeIntervalId) {
        stopRealtimeUpdates(realtimeIntervalId);
      }
    };
  }, [isLive]);

  // Calculate statistics
  const healthySensors = sensors.filter(sensor => sensor.status === 'online').length;
  const sensorsByType = {
    temperature: sensors.filter(s => s.type === 'temperature').length,
    humidity: sensors.filter(s => s.type === 'humidity').length,
    soil: sensors.filter(s => s.type === 'soil_moisture').length,
    ph: sensors.filter(s => s.type === 'ph').length,
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-start justify-between border-b border-gray-100 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Sensors</h1>
          <p className="text-slate-600 mt-2">Real-time monitoring across all connected devices</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
            <span className={`w-2.5 h-2.5 bg-emerald-500 rounded-full ${isLive ? 'animate-pulse' : ''}`}></span>
            {healthySensors}/{sensors.length} Online
          </div>
          <button
            onClick={() => setIsLive(!isLive)}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              isLive
                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {isLive ? '⏸ Pause' : '▶ Live'}
          </button>
        </div>
      </div>

      {/* Sensor Type Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Temperature Sensors</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{sensorsByType.temperature}</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <Icon name="sensors" size={20} color="#ea580c" />
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            All operational
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Humidity Sensors</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{sensorsByType.humidity}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Icon name="weather" size={20} color="#0284c7" />
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            All operational
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Soil Moisture</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{sensorsByType.soil}</p>
            </div>
            <div className="p-3 bg-amber-50 rounded-lg">
              <Icon name="crop" size={20} color="#b45309" />
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            All operational
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">pH Sensors</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{sensorsByType.ph}</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <Icon name="analytics" size={20} color="#9333ea" />
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            All operational
          </div>
        </div>
      </div>

      {/* Active Sensors */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-slate-900">Active Sensors</h2>
        </div>
        <div className="p-6">
          <SensorList sensors={sensors} />
        </div>
      </div>

      {/* AI Sensor Insights */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-emerald-100 rounded-lg">
            <Icon name="aiAssistant" size={20} color="#059669" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Real-Time Sensor Alerts</h3>
            <p className="text-sm text-slate-600">Live monitoring with automatic anomaly detection</p>
          </div>
        </div>
        {alerts.length === 0 ? (
          <div className="p-4 border border-emerald-200 bg-emerald-50 rounded-lg">
            <p className="font-bold text-emerald-900 mb-2">✅ All Sensors Healthy</p>
            <p className="text-sm text-emerald-800">No anomalies detected. All readings within optimal range.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {alerts.slice(0, 3).map((alert, idx) => (
              <div key={idx} className="p-4 border border-amber-200 bg-amber-50 rounded-lg">
                <p className="font-bold text-amber-900 mb-2">⚠️ {alert.sensor.name}</p>
                <p className="text-sm text-amber-800">{alert.alerts[0]}</p>
                <p className="text-xs text-amber-700 mt-2">Current: {alert.sensor.currentValue}{alert.sensor.unit}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
