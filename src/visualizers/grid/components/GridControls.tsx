/**
 * Grid Controls Component
 */

import React, { ChangeEvent } from 'react';
import type { VisualizerControlsProps } from '../../../core/Visualizer';
import type { GridConfig } from '../types';

const GridControls: React.FC<VisualizerControlsProps<GridConfig>> = ({
  isRunning,
  onStart,
  onReset,
  speed,
  onSpeedChange,
  config,
  onConfigChange,
  algorithms,
  selectedAlgorithm,
  onAlgorithmChange
}) => {
  const handleAlgorithmChange = (e: ChangeEvent<HTMLSelectElement>): void => {
    onAlgorithmChange(e.target.value);
  };

  const handleSpeedChange = (e: ChangeEvent<HTMLInputElement>): void => {
    onSpeedChange(parseInt(e.target.value, 10));
  };

  const handleDensityChange = (e: ChangeEvent<HTMLInputElement>): void => {
    onConfigChange({ density: parseInt(e.target.value, 10) });
  };

  const getSpeedLabel = (s: number): string => {
    if (s < 25) return 'Slow';
    if (s < 50) return 'Medium';
    if (s < 75) return 'Fast';
    return 'Very Fast';
  };

  return (
    <div className="controls">
      <div className="control-group">
        <label className="dropdown-label">Algorithm:</label>
        <select
          className="algorithm-dropdown"
          value={selectedAlgorithm}
          onChange={handleAlgorithmChange}
          disabled={isRunning}
        >
          {algorithms.map((algo) => (
            <option key={algo.id} value={algo.id}>{algo.name}</option>
          ))}
        </select>
      </div>

      <div className="control-group">
        <button
          className="btn btn-primary"
          onClick={onStart}
          disabled={isRunning}
        >
          <span className="btn-icon">{isRunning ? '⏳' : '▶'}</span>
          {isRunning ? 'Running...' : 'Start'}
        </button>
        <button
          className="btn btn-secondary"
          onClick={onReset}
        >
          <span className="btn-icon">↺</span> Reset
        </button>
      </div>

      <div className="control-group">
        <label className="speed-label">
          Speed: <span>{getSpeedLabel(speed)}</span>
        </label>
        <input
          type="range"
          className="speed-slider"
          min="1"
          max="100"
          value={speed}
          onChange={handleSpeedChange}
        />
      </div>

      <div className="control-group">
        <label className="speed-label">
          Density: <span>{config.density}%</span>
        </label>
        <input
          type="range"
          className="speed-slider density-slider"
          min="0"
          max="60"
          value={config.density}
          onChange={handleDensityChange}
        />
      </div>
    </div>
  );
};

export default GridControls;
