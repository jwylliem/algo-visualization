import React from 'react';
import { useVisualizer } from '../context/VisualizerContext';

const Stats = () => {
  const { nodesVisited, pathLength, status } = useVisualizer();

  const stats = [
    { value: nodesVisited, label: 'Nodes Visited' },
    { value: pathLength, label: 'Path Length' },
    { value: status, label: 'Status' }
  ];

  return (
    <div className="stats">
      {stats.map((stat) => (
        <div key={stat.label} className="stat-card">
          <div className="stat-value">{stat.value}</div>
          <div className="stat-label">{stat.label}</div>
        </div>
      ))}
    </div>
  );
};

export default Stats;
