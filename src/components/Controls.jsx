import React from 'react';
import { useVisualizer } from '../context/VisualizerContext';

const Controls = () => {
  const {
    selectedAlgorithm,
    speed,
    density,
    isRunning,
    setAlgorithm,
    setSpeed,
    setDensity,
    start,
    reset,
    randomize,
    regenerate,
    getSpeedLabel,
    algorithms
  } = useVisualizer();

  const handleAlgorithmChange = (e) => {
    setAlgorithm(e.target.value);
  };

  const handleSpeedChange = (e) => {
    setSpeed(parseInt(e.target.value));
  };

  const handleDensityChange = (e) => {
    setDensity(parseInt(e.target.value));
  };

  // Group algorithms by category
  const singleSourceAlgos = Object.entries(algorithms).filter(([_, algo]) => algo.category === 'single');
  const multiSourceAlgos = Object.entries(algorithms).filter(([_, algo]) => algo.category === 'multi');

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
          <optgroup label="Single Source">
            {singleSourceAlgos.map(([key, algo]) => (
              <option key={key} value={key}>{algo.name}</option>
            ))}
          </optgroup>
          <optgroup label="Multi-Source">
            {multiSourceAlgos.map(([key, algo]) => (
              <option key={key} value={key}>{algo.name}</option>
            ))}
          </optgroup>
        </select>
      </div>

      <div className="control-group">
        <button
          className="btn btn-primary"
          onClick={start}
          disabled={isRunning}
        >
          <span className="btn-icon">{isRunning ? '⏳' : '▶'}</span>
          {isRunning ? 'Running...' : 'Start'}
        </button>
        <button
          className="btn btn-secondary"
          onClick={reset}
        >
          <span className="btn-icon">↺</span> Reset
        </button>
        <button
          className="btn btn-accent"
          onClick={randomize}
          disabled={isRunning}
        >
          <span className="btn-icon">🎲</span> Randomize Points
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
          Density: <span>{density}%</span>
        </label>
        <input
          type="range"
          className="speed-slider density-slider"
          min="0"
          max="60"
          value={density}
          onChange={handleDensityChange}
        />
        <button
          className="btn btn-small"
          onClick={regenerate}
          disabled={isRunning}
        >
          <span className="btn-icon">🔄</span> Regenerate
        </button>
      </div>
    </div>
  );
};

export default Controls;
