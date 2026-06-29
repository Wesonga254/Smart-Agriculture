import React from 'react';
import { Link } from 'react-router-dom';
import sensors from '../data/mockSensors';
import SimpleChart from '../components/SimpleChart';

export default function Home() {
  const avgTemperature = sensors
    .filter(sensor => sensor.type === 'temperature')
    .reduce((sum, sensor) => sum + sensor.currentValue, 0);
  const tempCount = sensors.filter(sensor => sensor.type === 'temperature').length || 1;
  const avgTemperatureDisplay = (avgTemperature / tempCount).toFixed(1);
  const avgMoisture = sensors
    .filter(sensor => sensor.type === 'moisture')
    .reduce((sum, sensor) => sum + sensor.currentValue, 0);
  const moistureCount = sensors.filter(sensor => sensor.type === 'moisture').length || 1;
  const avgMoistureDisplay = (avgMoisture / moistureCount).toFixed(1);

  return (
    <section className="home-page">
      <div className="hero-panel">
        <p className="eyebrow">Field Operations</p>
        <h2>Monitor crops, react faster, and protect yield quality.</h2>
        <p>
          This dashboard is your command center for live sensor status, moisture trends,
          and greenhouse conditions.
        </p>
        <div className="hero-tags">
          <span>Live telemetry</span>
          <span>Simple controls</span>
          <span>Action-ready alerts</span>
        </div>
        <div className="hero-actions">
          <Link to="/sensors" className="btn-primary">Open Sensors</Link>
          <Link to="/analytics" className="btn-ghost">View Analytics</Link>
        </div>
      </div>

      <div className="stats-grid">
        <article className="stat-card">
          <p className="stat-label">Devices</p>
          <h3>Connected Sensors</h3>
          <p className="stat-value">{sensors.length}</p>
          <span>Across open fields and greenhouse zones</span>
        </article>
        <article className="stat-card">
          <p className="stat-label">Hydration</p>
          <h3>Average Moisture</h3>
          <p className="stat-value">{avgMoistureDisplay}%</p>
          <span>Keep this above stress threshold</span>
        </article>
        <article className="stat-card">
          <p className="stat-label">Heat</p>
          <h3>Average Temperature</h3>
          <p className="stat-value">{avgTemperatureDisplay}°C</p>
          <span>Monitor spikes during midday</span>
        </article>
        <article className="stat-card wide">
          <h3>Temperature Trend Snapshot</h3>
          <SimpleChart data={sensors[0]?.history || []} width={420} height={92} />
          <span>Recent readings from primary field sensor</span>
        </article>
      </div>
    </section>
  );
}
