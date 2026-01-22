/**
 * Grid Info Panel Component
 */

import React from 'react';
import type { VisualizerInfoProps } from '../../../core/Visualizer';

const GridInfo: React.FC<VisualizerInfoProps> = ({ algorithms }) => {
  return (
    <div className="info-panel">
      <h3>Algorithm Comparison</h3>
      <div className="algorithm-info-grid">
        {algorithms.map((algo) => (
          <div key={algo.id} className="algo-card">
            <div className="algo-name">{algo.name}</div>
            <div className="algo-complexity">{algo.complexity}</div>
            <div className="algo-desc">{algo.description}</div>
          </div>
        ))}
      </div>

      <h3 style={{ marginTop: '1.5rem' }}>Tips</h3>
      <div className="info-content">
        <p><strong>Click</strong> on cells to add/remove walls</p>
        <p><strong>Density</strong> controls random wall generation</p>
        <p><strong>Compare</strong> algorithms on the same maze!</p>
      </div>
    </div>
  );
};

export default GridInfo;
