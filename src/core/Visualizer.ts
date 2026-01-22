/**
 * Base Visualizer Interface
 * All visualizers must implement this interface
 */

import type { ComponentType } from 'react';
import type { 
  VisualizerMetadata, 
  BaseStep, 
  BaseStats, 
  LegendItem,
  SpeedConfig,
  BaseControlProps 
} from './types';
import type { IAlgorithm } from './Algorithm';

/**
 * Props passed to the main visualizer component
 */
export interface VisualizerComponentProps<TState, TStep extends BaseStep> {
  /** Current state */
  state: TState;
  /** Currently processing step */
  currentStep: TStep | null;
  /** Whether visualization is running */
  isRunning: boolean;
  /** Callback when state changes (e.g., user interaction) */
  onStateChange: (state: TState) => void;
}

/**
 * Props for the visualizer controls component
 */
export interface VisualizerControlsProps<TConfig> extends BaseControlProps {
  /** Current configuration */
  config: TConfig;
  /** Update configuration */
  onConfigChange: (config: Partial<TConfig>) => void;
  /** Available algorithms for this visualizer */
  algorithms: Array<{ id: string; name: string; category: string }>;
  /** Currently selected algorithm */
  selectedAlgorithm: string;
  /** Change selected algorithm */
  onAlgorithmChange: (algorithmId: string) => void;
}

/**
 * Props for the stats display component
 */
export interface VisualizerStatsProps<TStats extends BaseStats> {
  stats: TStats;
  status: string;
}

/**
 * Props for the info panel component
 */
export interface VisualizerInfoProps {
  algorithms: Array<{ id: string; name: string; description: string; complexity: string; category: string }>;
}

/**
 * Visualizer interface - the contract all visualizers must follow
 */
export interface IVisualizer<
  TState,
  TStep extends BaseStep,
  TStats extends BaseStats,
  TConfig
> {
  /** Unique identifier */
  readonly id: string;
  
  /** Visualizer metadata */
  readonly metadata: VisualizerMetadata;
  
  /** Default configuration */
  readonly defaultConfig: TConfig;
  
  /** Speed configuration */
  readonly speedConfig: SpeedConfig;
  
  /** Legend items for this visualizer */
  readonly legendItems: LegendItem[];
  
  /** Create initial state from config */
  createInitialState(config: TConfig): TState;
  
  /** Reset state for a new run (keep structure, clear algorithm state) */
  resetState(state: TState): TState;
  
  /** Get the algorithm IDs this visualizer supports */
  getSupportedAlgorithms(): string[];
  
  /** Create an algorithm instance by ID */
  createAlgorithm(algorithmId: string): IAlgorithm<TState, TStep, TStats> | null;
  
  /** Process a step and return updated state */
  processStep(state: TState, step: TStep): TState;
  
  /** Main visualization component */
  readonly Component: ComponentType<VisualizerComponentProps<TState, TStep>>;
  
  /** Controls component */
  readonly ControlsComponent: ComponentType<VisualizerControlsProps<TConfig>>;
  
  /** Stats display component */
  readonly StatsComponent: ComponentType<VisualizerStatsProps<TStats>>;
  
  /** Info panel component */
  readonly InfoComponent: ComponentType<VisualizerInfoProps>;
}

/**
 * Visualizer factory function type
 */
export type VisualizerFactory<
  TState,
  TStep extends BaseStep,
  TStats extends BaseStats,
  TConfig
> = () => IVisualizer<TState, TStep, TStats, TConfig>;
