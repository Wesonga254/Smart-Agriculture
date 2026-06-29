// Sensor Data Service - Mock real-time sensor data with simulated updates
import { mockSensors } from '../data/mockSensors';

// Store for sensor data with real-time simulation
let sensorCache = JSON.parse(JSON.stringify(mockSensors));
let updateIntervals = {};

/**
 * Get current sensor readings
 */
export const getSensorData = () => {
  return JSON.parse(JSON.stringify(sensorCache));
};

/**
 * Get a single sensor's data
 */
export const getSensor = (sensorId) => {
  return JSON.parse(JSON.stringify(sensorCache.find(s => s.id === sensorId)));
};

/**
 * Simulate real-time sensor updates with random variations
 * This creates a polling-like behavior with data that changes over time
 */
export const startRealtimeUpdates = (callback, interval = 5000) => {
  const intervalId = setInterval(() => {
    // Simulate sensor value changes
    sensorCache = sensorCache.map(sensor => {
      const variation = (Math.random() - 0.5) * 10; // Random change between -5 and +5
      let newValue = sensor.currentValue + variation;

      // Keep values within reasonable bounds based on sensor type
      const bounds = {
        temperature: { min: 15, max: 35 },
        humidity: { min: 20, max: 90 },
        soil_moisture: { min: 20, max: 80 },
        ph: { min: 5.5, max: 8.5 },
      };

      const bound = bounds[sensor.type];
      if (bound) {
        newValue = Math.max(bound.min, Math.min(bound.max, newValue));
      }

      return {
        ...sensor,
        currentValue: parseFloat(newValue.toFixed(1)),
        lastUpdated: new Date().toISOString(),
        // Occasionally simulate a sensor going offline
        status: Math.random() > 0.95 ? 'offline' : 'online',
      };
    });

    // Call the callback with updated data
    if (callback && typeof callback === 'function') {
      callback(JSON.parse(JSON.stringify(sensorCache)));
    }
  }, interval);

  return intervalId;
};

/**
 * Stop real-time updates
 */
export const stopRealtimeUpdates = (intervalId) => {
  if (intervalId) {
    clearInterval(intervalId);
  }
};

/**
 * Get sensor history (mock implementation)
 * In a real app, this would query from the backend
 */
export const getSensorHistory = (sensorId, timeRange = '24h') => {
  const sensor = sensorCache.find(s => s.id === sensorId);
  if (!sensor) return [];

  const now = new Date();
  const dataPoints = [];
  
  // Generate mock historical data
  const intervals = timeRange === '24h' ? 24 : timeRange === '7d' ? 7 : 30;
  const step = timeRange === '24h' ? 3600000 : timeRange === '7d' ? 86400000 : 86400000;

  for (let i = intervals; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * step);
    const baseValue = sensor.currentValue;
    const randomVariation = (Math.random() - 0.5) * 20;
    
    dataPoints.push({
      timestamp: timestamp.toISOString(),
      value: Math.max(0, parseFloat((baseValue + randomVariation).toFixed(1))),
    });
  }

  return dataPoints;
};

/**
 * Get sensor alerts/warnings
 */
export const getSensorAlerts = () => {
  return sensorCache
    .filter(sensor => {
      const alerts = [];
      
      // Check for out-of-range values
      if (sensor.type === 'temperature' && (sensor.currentValue < 10 || sensor.currentValue > 40)) {
        alerts.push('Temperature out of optimal range');
      }
      
      if (sensor.type === 'humidity' && (sensor.currentValue < 30 || sensor.currentValue > 85)) {
        alerts.push('Humidity out of optimal range');
      }
      
      if (sensor.type === 'soil_moisture' && (sensor.currentValue < 30 || sensor.currentValue > 75)) {
        alerts.push('Soil moisture out of optimal range');
      }
      
      if (sensor.type === 'ph' && (sensor.currentValue < 6 || sensor.currentValue > 8)) {
        alerts.push('pH out of optimal range');
      }
      
      return alerts.length > 0;
    })
    .map(sensor => {
      const alerts = [];
      
      if (sensor.type === 'temperature' && (sensor.currentValue < 10 || sensor.currentValue > 40)) {
        alerts.push('Temperature out of optimal range');
      }
      
      if (sensor.type === 'humidity' && (sensor.currentValue < 30 || sensor.currentValue > 85)) {
        alerts.push('Humidity out of optimal range');
      }
      
      if (sensor.type === 'soil_moisture' && (sensor.currentValue < 30 || sensor.currentValue > 75)) {
        alerts.push('Soil moisture out of optimal range');
      }
      
      if (sensor.type === 'ph' && (sensor.currentValue < 6 || sensor.currentValue > 8)) {
        alerts.push('pH out of optimal range');
      }

      return {
        sensor,
        alerts,
      };
    });
};

export default {
  getSensorData,
  getSensor,
  startRealtimeUpdates,
  stopRealtimeUpdates,
  getSensorHistory,
  getSensorAlerts,
};
