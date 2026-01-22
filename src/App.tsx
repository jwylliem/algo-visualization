/**
 * Main App Component
 * Uses the generic visualizer architecture
 */

import React from 'react';
import { useVisualizer } from './context/VisualizerContext';
import { GridLegend } from './visualizers/grid/components';
import type { GridVisualizerState, PathfindingStep, PathfindingStats, GridConfig } from './visualizers/grid/types';

/**
 * Header Component
 */
const Header: React.FC = () => {
  return (
    <header className="header">
      <h1>Algorithm Visualizer</h1>
      <p className="subtitle">Watch algorithms in action</p>
    </header>
  );
};

/**
 * Main App
 */
const App: React.FC = () => {
  const {
    state,
    config,
    selectedAlgorithm,
    speed,
    isRunning,
    status,
    stats,
    currentStep,
    visualizer,
    algorithms,
    setState,
    setConfig,
    setAlgorithm,
    setSpeed,
    start,
    reset
  } = useVisualizer<GridVisualizerState, PathfindingStep, PathfindingStats, GridConfig>();

  // Get components from visualizer
  const VisualizerComponent = visualizer.Component;
  const ControlsComponent = visualizer.ControlsComponent;
  const StatsComponent = visualizer.StatsComponent;
  const InfoComponent = visualizer.InfoComponent;

  return (
    <div className="container">
      <Header />
      
      <ControlsComponent
        isRunning={isRunning}
        onStart={start}
        onStop={reset}
        onReset={reset}
        speed={speed}
        onSpeedChange={setSpeed}
        config={config}
        onConfigChange={setConfig}
        algorithms={algorithms}
        selectedAlgorithm={selectedAlgorithm}
        onAlgorithmChange={setAlgorithm}
      />
      
      <GridLegend items={visualizer.legendItems} />
      
      <VisualizerComponent
        state={state}
        currentStep={currentStep}
        isRunning={isRunning}
        onStateChange={setState}
      />
      
      <StatsComponent
        stats={stats}
        status={status}
      />
      
      <InfoComponent
        algorithms={algorithms}
      />
    </div>
  );
};

export default App;
