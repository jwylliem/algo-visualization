/**
 * Grid Stats Component
 */

import React from 'react';
import type { VisualizerStatsProps } from '../../../core/Visualizer';
import type { PathfindingStats } from '../types';

const GridStats: React.FC<VisualizerStatsProps<PathfindingStats>> = ({
  stats,
  status
}) => {
  const statItems = [
    { value: stats.nodesVisited, label: 'Nodes Visited' },
    { value: stats.pathLength, label: 'Path Length' },
    { value: status, label: 'Status' }
  ];

  return (
    <div className="stats">
      {statItems.map((stat) => (
        <div key={stat.label} className="stat-card">
          <div className="stat-value">{stat.value}</div>
          <div className="stat-label">{stat.label}</div>
        </div>
      ))}
    </div>
  );
};

export default GridStats;
