import React from 'react';

export default function SimpleChart({ data = [], width = 300, height = 80 }) {
  if (!data || data.length === 0) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / (max - min || 1)) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg
      width="100%"
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden
      className="trend-chart"
    >
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        points={points}
      />
    </svg>
  );
}
