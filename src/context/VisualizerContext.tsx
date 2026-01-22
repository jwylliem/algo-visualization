/**
 * Generic Visualizer Context
 * Provides state management for any visualizer type
 */

import React, { createContext, useContext, useReducer, useCallback, useRef, useMemo } from 'react';
import type { BaseStep, BaseStats } from '../core/types';
import type { IVisualizer } from '../core/Visualizer';
import { registry } from '../core';

// Import visualizers to register them
import '../visualizers';

/**
 * Generic state for the visualizer context
 */
interface VisualizerState<TState, TStats extends BaseStats, TConfig> {
  visualizerId: string;
  state: TState;
  config: TConfig;
  selectedAlgorithm: string;
  speed: number;
  isRunning: boolean;
  status: string;
  stats: TStats;
  currentStep: BaseStep | null;
}

/**
 * Action types
 */
type VisualizerAction<TState, TStats extends BaseStats, TConfig> =
  | { type: 'SET_VISUALIZER'; payload: { id: string; state: TState; config: TConfig; stats: TStats } }
  | { type: 'SET_STATE'; payload: TState }
  | { type: 'SET_CONFIG'; payload: Partial<TConfig> }
  | { type: 'SET_ALGORITHM'; payload: string }
  | { type: 'SET_SPEED'; payload: number }
  | { type: 'SET_RUNNING'; payload: boolean }
  | { type: 'SET_STATUS'; payload: string }
  | { type: 'SET_STATS'; payload: TStats }
  | { type: 'SET_STEP'; payload: BaseStep | null }
  | { type: 'RESET'; payload: TState };

/**
 * Context value interface
 */
interface VisualizerContextValue<TState, TStep extends BaseStep, TStats extends BaseStats, TConfig> {
  // State
  visualizerId: string;
  state: TState;
  config: TConfig;
  selectedAlgorithm: string;
  speed: number;
  isRunning: boolean;
  status: string;
  stats: TStats;
  currentStep: TStep | null;
  
  // Visualizer
  visualizer: IVisualizer<TState, TStep, TStats, TConfig>;
  algorithms: Array<{ id: string; name: string; description: string; complexity: string; category: string }>;
  
  // Actions
  setVisualizer: (id: string) => void;
  setState: (state: TState) => void;
  setConfig: (config: Partial<TConfig>) => void;
  setAlgorithm: (algorithm: string) => void;
  setSpeed: (speed: number) => void;
  start: () => void;
  stop: () => void;
  reset: () => void;
}

// Create context with generic any type for flexibility
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const VisualizerContext = createContext<VisualizerContextValue<any, any, any, any> | null>(null);

/**
 * Create reducer for the visualizer
 */
function createReducer<TState, TStats extends BaseStats, TConfig>() {
  return (
    state: VisualizerState<TState, TStats, TConfig>,
    action: VisualizerAction<TState, TStats, TConfig>
  ): VisualizerState<TState, TStats, TConfig> => {
    switch (action.type) {
      case 'SET_VISUALIZER':
        return {
          ...state,
          visualizerId: action.payload.id,
          state: action.payload.state,
          config: action.payload.config,
          stats: action.payload.stats,
          status: 'Ready',
          isRunning: false,
          currentStep: null
        };
      case 'SET_STATE':
        return { ...state, state: action.payload };
      case 'SET_CONFIG':
        return { ...state, config: { ...state.config, ...action.payload } };
      case 'SET_ALGORITHM':
        return { ...state, selectedAlgorithm: action.payload, status: 'Ready' };
      case 'SET_SPEED':
        return { ...state, speed: action.payload };
      case 'SET_RUNNING':
        return { ...state, isRunning: action.payload };
      case 'SET_STATUS':
        return { ...state, status: action.payload };
      case 'SET_STATS':
        return { ...state, stats: action.payload };
      case 'SET_STEP':
        return { ...state, currentStep: action.payload };
      case 'RESET':
        return { 
          ...state, 
          state: action.payload, 
          status: 'Ready',
          currentStep: null,
          stats: { nodesVisited: 0, pathLength: 0, found: false, isComplete: false } as unknown as TStats
        };
      default:
        return state;
    }
  };
}

/**
 * Provider props
 */
interface VisualizerProviderProps {
  children: React.ReactNode;
  defaultVisualizerId?: string;
}

/**
 * Provider component
 */
export const VisualizerProvider: React.FC<VisualizerProviderProps> = ({ 
  children, 
  defaultVisualizerId = 'grid' 
}) => {
  // Get default visualizer
  const defaultVisualizer = registry.get(defaultVisualizerId) || registry.getDefault();
  
  if (!defaultVisualizer) {
    throw new Error('No visualizers registered');
  }

  // Create initial state
  const createInitialState = useCallback(() => {
    const initialState = defaultVisualizer.createInitialState(defaultVisualizer.defaultConfig);
    const algorithms = defaultVisualizer.getSupportedAlgorithms();
    
    return {
      visualizerId: defaultVisualizer.id,
      state: initialState,
      config: defaultVisualizer.defaultConfig,
      selectedAlgorithm: algorithms[0] || '',
      speed: defaultVisualizer.speedConfig.default,
      isRunning: false,
      status: 'Ready',
      stats: { nodesVisited: 0, pathLength: 0, found: false, isComplete: false },
      currentStep: null
    };
  }, [defaultVisualizer]);

  const reducer = useMemo(() => createReducer(), []);
  const [state, dispatch] = useReducer(reducer, null, createInitialState);

  // Refs for animation
  const animationRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const generatorRef = useRef<Generator<BaseStep, void, unknown> | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Get current visualizer
  const visualizer = useMemo(() => {
    return registry.get(state.visualizerId) || defaultVisualizer;
  }, [state.visualizerId, defaultVisualizer]);

  // Get algorithms for current visualizer
  const algorithms = useMemo(() => {
    const algos = visualizer.getSupportedAlgorithms();
    // Get metadata for each algorithm
    return algos.map(id => {
      const algo = visualizer.createAlgorithm(id);
      if (algo) {
        return {
          id: algo.metadata.id,
          name: algo.metadata.name,
          description: algo.metadata.description,
          complexity: algo.metadata.complexity,
          category: algo.metadata.category
        };
      }
      return { id, name: id, description: '', complexity: '', category: '' };
    });
  }, [visualizer]);

  // Actions
  const setVisualizer = useCallback((id: string): void => {
    const newVisualizer = registry.get(id);
    if (newVisualizer) {
      const newState = newVisualizer.createInitialState(newVisualizer.defaultConfig);
      dispatch({
        type: 'SET_VISUALIZER',
        payload: {
          id,
          state: newState,
          config: newVisualizer.defaultConfig,
          stats: { nodesVisited: 0, pathLength: 0, found: false, isComplete: false }
        }
      });
    }
  }, []);

  const setState = useCallback((newState: typeof state.state): void => {
    dispatch({ type: 'SET_STATE', payload: newState });
  }, []);

  const setConfig = useCallback((config: Partial<typeof state.config>): void => {
    dispatch({ type: 'SET_CONFIG', payload: config });
    // Regenerate state with new config
    const currentConfig = stateRef.current.config as Record<string, unknown>;
    const newConfig = { ...currentConfig, ...config } as typeof state.config;
    const newState = visualizer.createInitialState(newConfig);
    dispatch({ type: 'SET_STATE', payload: newState });
  }, [visualizer]);

  const setAlgorithm = useCallback((algorithm: string): void => {
    dispatch({ type: 'SET_ALGORITHM', payload: algorithm });
  }, []);

  const setSpeed = useCallback((speed: number): void => {
    dispatch({ type: 'SET_SPEED', payload: speed });
  }, []);

  const stop = useCallback((): void => {
    if (animationRef.current) {
      clearTimeout(animationRef.current);
      animationRef.current = null;
    }
    generatorRef.current = null;
    dispatch({ type: 'SET_RUNNING', payload: false });
    dispatch({ type: 'SET_STATUS', payload: 'Stopped' });
  }, []);

  const reset = useCallback((): void => {
    stop();
    const resetState = visualizer.resetState(stateRef.current.state);
    dispatch({ type: 'RESET', payload: resetState });
    dispatch({ type: 'SET_STATS', payload: { nodesVisited: 0, pathLength: 0, found: false, isComplete: false } });
  }, [stop, visualizer]);

  const start = useCallback((): void => {
    if (stateRef.current.isRunning) return;

    // Reset state first
    const resetState = visualizer.resetState(stateRef.current.state);
    dispatch({ type: 'SET_STATE', payload: resetState });
    dispatch({ type: 'SET_RUNNING', payload: true });
    dispatch({ type: 'SET_STATUS', payload: 'Running...' });
    dispatch({ type: 'SET_STATS', payload: { nodesVisited: 0, pathLength: 0, found: false, isComplete: false } });

    // Create algorithm
    const algorithm = visualizer.createAlgorithm(stateRef.current.selectedAlgorithm);
    if (!algorithm) {
      dispatch({ type: 'SET_STATUS', payload: 'Error: Algorithm not found' });
      dispatch({ type: 'SET_RUNNING', payload: false });
      return;
    }

    // Initialize algorithm with current state
    // Need to convert visualizer state to algorithm state
    const gridVis = visualizer as IVisualizer<typeof resetState, BaseStep, BaseStats, typeof state.config> & {
      toAlgorithmState?: (state: typeof resetState) => unknown;
    };
    
    const algoState = gridVis.toAlgorithmState 
      ? gridVis.toAlgorithmState(resetState)
      : resetState;
    
    algorithm.initialize(algoState);
    generatorRef.current = algorithm.run();

    // Animation loop
    const animate = (): void => {
      if (!generatorRef.current) return;

      const result = generatorRef.current.next();

      if (result.done) {
        const stats = algorithm.getStats();
        dispatch({ type: 'SET_STATS', payload: stats });
        dispatch({ type: 'SET_RUNNING', payload: false });
        dispatch({ type: 'SET_STATUS', payload: stats.found ? 'Complete!' : 'No Path Found' });
        return;
      }

      const step = result.value;
      dispatch({ type: 'SET_STEP', payload: step });

      // Process step through visualizer
      const newState = visualizer.processStep(stateRef.current.state, step);
      dispatch({ type: 'SET_STATE', payload: newState });

      // Update stats
      const stats = algorithm.getStats();
      dispatch({ type: 'SET_STATS', payload: stats });

      // Handle special step types
      if (step.type === 'complete') {
        dispatch({ type: 'SET_RUNNING', payload: false });
        const finalStats = algorithm.getStats();
        dispatch({ type: 'SET_STATUS', payload: finalStats.found ? 'Complete!' : (step.message || 'No Path Found') });
        return;
      }

      if (step.type === 'error' || step.type === 'trapped') {
        dispatch({ type: 'SET_RUNNING', payload: false });
        dispatch({ type: 'SET_STATUS', payload: step.message || 'Error' });
        return;
      }

      if (step.type === 'found') {
        dispatch({ type: 'SET_STATUS', payload: 'Path Found!' });
      }

      // Calculate delay
      let delay = visualizer.speedConfig.getDelay(stateRef.current.speed);
      if (step.type === 'path') {
        delay = Math.max(30, delay * 1.5);
      }

      animationRef.current = setTimeout(animate, delay);
    };

    // Start animation
    animationRef.current = setTimeout(animate, 0);
  }, [visualizer]);

  const value = useMemo(() => ({
    // State
    visualizerId: state.visualizerId,
    state: state.state,
    config: state.config,
    selectedAlgorithm: state.selectedAlgorithm,
    speed: state.speed,
    isRunning: state.isRunning,
    status: state.status,
    stats: state.stats,
    currentStep: state.currentStep,

    // Visualizer
    visualizer,
    algorithms,

    // Actions
    setVisualizer,
    setState,
    setConfig,
    setAlgorithm,
    setSpeed,
    start,
    stop,
    reset
  }), [
    state,
    visualizer,
    algorithms,
    setVisualizer,
    setState,
    setConfig,
    setAlgorithm,
    setSpeed,
    start,
    stop,
    reset
  ]);

  return (
    <VisualizerContext.Provider value={value}>
      {children}
    </VisualizerContext.Provider>
  );
};

/**
 * Hook to use the visualizer context
 */
export function useVisualizer<
  TState = unknown,
  TStep extends BaseStep = BaseStep,
  TStats extends BaseStats = BaseStats,
  TConfig = unknown
>(): VisualizerContextValue<TState, TStep, TStats, TConfig> {
  const context = useContext(VisualizerContext);
  if (!context) {
    throw new Error('useVisualizer must be used within a VisualizerProvider');
  }
  return context as VisualizerContextValue<TState, TStep, TStats, TConfig>;
}

export default VisualizerContext;
