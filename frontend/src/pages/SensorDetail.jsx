import React from 'react';
import { Link, useParams } from 'react-router-dom';
import sensors from '../data/mockSensors';
import SimpleChart from '../components/SimpleChart';

export default function SensorDetail() {
  const { id } = useParams();
  const sensor = sensors.find(s => s.id === id);
  if (!sensor) return <p className="page-section">Sensor not found</p>;

  return (
    <section className="page-section detail-card">
      <Link className="back-link" to="/sensors">Back to sensors</Link>
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Sensor Detail</p>
          <h2>{sensor.name}</h2>
        </div>
        <div className="status-pill">Active</div>
      </div>
      <div className="detail-grid">
        <p><strong>Type:</strong> {sensor.type}</p>
        <p><strong>Location:</strong> {sensor.location}</p>
        <p><strong>Current:</strong> {sensor.currentValue} {sensor.unit}</p>
      </div>
      <h3>Recent readings</h3>
      <SimpleChart data={sensor.history} width={700} height={140} />
    </section>
  );
}
