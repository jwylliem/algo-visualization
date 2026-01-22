/**
 * Core Types for the Generic Visualizer System
 * These types form the foundation for all algorithms and visualizers
 */

/**
 * Base step type that all algorithm steps must extend
 */
export interface BaseStep {
  type: string;
  message?: string;
}

/**
 * Base statistics type
 */
export interface BaseStats {
  isComplete: boolean;
  [key: string]: unknown;
}

/**
 * Algorithm metadata for display purposes
 */
export interface AlgorithmMetadata {
  id: string;
  name: string;
  description: string;
  complexity: string;
  category: string;
  tags?: string[];
}

/**
 * Visualizer metadata for display purposes
 */
export interface VisualizerMetadata {
  id: string;
  name: string;
  description: string;
  supportedAlgorithmTypes: string[];
}

/**
 * Speed settings for visualization
 */
export interface SpeedConfig {
  min: number;
  max: number;
  default: number;
  getDelay: (speed: number) => number;
  getLabel: (speed: number) => string;
}

/**
 * Common control props passed to visualizer controls
 */
export interface BaseControlProps {
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
}

/**
 * Legend item for visualizers
 */
export interface LegendItem {
  className: string;
  label: string;
  color?: string;
}

/**
 * Status for the visualizer
 */
export type VisualizerStatus = 'ready' | 'running' | 'paused' | 'complete' | 'error';
