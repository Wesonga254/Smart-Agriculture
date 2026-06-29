import React from 'react';
import { Link } from 'react-router-dom';

export default function SensorCard({ sensor }) {
  return (
    <div className="sensor-card">
      <div className="sensor-card-top">
        <p className="sensor-type">{sensor.type}</p>
        <h3>{sensor.name}</h3>
      </div>
      <div className="sensor-meta">
        <p><strong>Location:</strong> {sensor.location}</p>
        <p><strong>Current:</strong> {sensor.currentValue} {sensor.unit}</p>
      </div>
      <Link className="sensor-link" to={`/sensors/${sensor.id}`}>View details</Link>
    </div>
  );
}
