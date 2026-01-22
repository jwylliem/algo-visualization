import React from 'react';
import AlgoCard from './AlgoCard';
import { useVisualizer } from '../context/VisualizerContext';

const InfoPanel = () => {
  const { algorithms } = useVisualizer();

  return (
    <div className="info-panel">
      <h3>Algorithm Comparison</h3>
      <div className="algorithm-info-grid">
        {Object.entries(algorithms).map(([key, algo]) => (
          <AlgoCard
            key={key}
            name={algo.name}
            complexity={algo.complexity}
            description={algo.description}
            highlight={algo.highlight}
            multiSource={algo.category === 'multi'}
          />
        ))}
      </div>

      <h3 style={{ marginTop: '1.5rem' }}>Density Control</h3>
      <div className="info-content">
        <p><strong>0%</strong> Base obstacles only - easier pathfinding</p>
        <p><strong>30%</strong> Moderate walls - balanced challenge</p>
        <p><strong>60%</strong> Dense maze - complex paths (guaranteed reachable)</p>
        <p><strong>Tip:</strong> Compare algorithm performance on the same maze!</p>
      </div>
    </div>
  );
};

export default InfoPanel;
