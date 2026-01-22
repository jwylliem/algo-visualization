/**
 * Grid Visualizer Implementation
 */

import type { ComponentType } from 'react';
import type { IVisualizer, VisualizerComponentProps, VisualizerControlsProps, VisualizerStatsProps, VisualizerInfoProps } from '../../core/Visualizer';
import type { LegendItem, SpeedConfig, VisualizerMetadata } from '../../core/types';
import type { IAlgorithm } from '../../core/Algorithm';
import { 
  PATHFINDING_ALGORITHMS, 
  createPathfindingAlgorithm,
  type PathfindingState,
  type PathfindingStep,
  type PathfindingStats
} from '../../algorithms/pathfinding';
import type { GridVisualizerState, GridConfig } from './types';
import { 
  createGrid, 
  generateBaseWalls, 
  applyDensity, 
  resetSearchState 
} from './gridUtils';
import { GridDisplay, GridControls, GridStats, GridInfo } from './components';

/**
 * Grid Visualizer - visualizes pathfinding algorithms on a 2D grid
 */
export class GridVisualizer implements IVisualizer<
  GridVisualizerState,
  PathfindingStep,
  PathfindingStats,
  GridConfig
> {
  readonly id = 'grid';
  
  readonly metadata: VisualizerMetadata = {
    id: 'grid',
    name: 'Grid Pathfinding',
    description: 'Visualize pathfinding algorithms on a 2D grid',
    supportedAlgorithmTypes: ['pathfinding']
  };

  readonly defaultConfig: GridConfig = {
    rows: 21,
    cols: 35,
    density: 30,
    defaultStart: { row: 10, col: 2 },
    defaultEnd: { row: 10, col: 32 }
  };

  readonly speedConfig: SpeedConfig = {
    min: 1,
    max: 100,
    default: 50,
    getDelay: (speed: number) => Math.max(5, 200 - (speed * 2)),
    getLabel: (speed: number) => {
      if (speed < 25) return 'Slow';
      if (speed < 50) return 'Medium';
      if (speed < 75) return 'Fast';
      return 'Very Fast';
    }
  };

  readonly legendItems: LegendItem[] = [
    { className: 'start', label: 'Start Node' },
    { className: 'end', label: 'End Node' },
    { className: 'source', label: 'Extra Source' },
    { className: 'wall', label: 'Wall/Obstacle' },
    { className: 'visited', label: 'Visited' },
    { className: 'path', label: 'Shortest Path' }
  ];

  /**
   * Create initial state from config
   */
  createInitialState(config: GridConfig): GridVisualizerState {
    let grid = createGrid(config.rows, config.cols);
    const baseWalls = generateBaseWalls(config.rows, config.cols);
    const startPos = config.defaultStart;
    const endPos = config.defaultEnd;

    // Set start and end
    grid[startPos.row][startPos.col] = { ...grid[startPos.row][startPos.col], isStart: true };
    grid[endPos.row][endPos.col] = { ...grid[endPos.row][endPos.col], isEnd: true };

    // Apply density
    grid = applyDensity(grid, baseWalls, config.density, startPos, endPos);

    return {
      grid,
      startPos,
      endPos,
      rows: config.rows,
      cols: config.cols,
      baseWalls,
      visitedNodes: new Set<string>(),
      pathNodes: new Set<string>(),
      visitingNode: null,
      sourceNodes: []
    };
  }

  /**
   * Reset state for a new run
   */
  resetState(state: GridVisualizerState): GridVisualizerState {
    return {
      ...state,
      grid: resetSearchState(state.grid),
      visitedNodes: new Set<string>(),
      pathNodes: new Set<string>(),
      visitingNode: null,
      sourceNodes: []
    };
  }

  /**
   * Get supported algorithm IDs
   */
  getSupportedAlgorithms(): string[] {
    return Object.keys(PATHFINDING_ALGORITHMS);
  }

  /**
   * Create an algorithm instance
   */
  createAlgorithm(algorithmId: string): IAlgorithm<PathfindingState, PathfindingStep, PathfindingStats> | null {
    return createPathfindingAlgorithm(algorithmId);
  }

  /**
   * Process a step and return updated state
   */
  processStep(state: GridVisualizerState, step: PathfindingStep): GridVisualizerState {
    switch (step.type) {
      case 'init':
        if (step.sources) {
          return { ...state, sourceNodes: step.sources };
        }
        return state;

      case 'visiting':
        if (step.node) {
          return { 
            ...state, 
            visitingNode: { row: step.node.row, col: step.node.col } 
          };
        }
        return state;

      case 'visited':
        if (step.node) {
          const newVisited = new Set(state.visitedNodes);
          newVisited.add(`${step.node.row},${step.node.col}`);
          return { 
            ...state, 
            visitedNodes: newVisited,
            visitingNode: null
          };
        }
        return state;

      case 'path':
        if (step.node) {
          const newPath = new Set(state.pathNodes);
          newPath.add(`${step.node.row},${step.node.col}`);
          return { ...state, pathNodes: newPath };
        }
        return state;

      default:
        return state;
    }
  }

  /**
   * Convert visualizer state to algorithm state
   */
  toAlgorithmState(state: GridVisualizerState): PathfindingState {
    return {
      grid: state.grid,
      startPos: state.startPos,
      endPos: state.endPos,
      rows: state.rows,
      cols: state.cols
    };
  }

  // Components
  readonly Component: ComponentType<VisualizerComponentProps<GridVisualizerState, PathfindingStep>> = GridDisplay;
  readonly ControlsComponent: ComponentType<VisualizerControlsProps<GridConfig>> = GridControls;
  readonly StatsComponent: ComponentType<VisualizerStatsProps<PathfindingStats>> = GridStats;
  readonly InfoComponent: ComponentType<VisualizerInfoProps> = GridInfo;
}

// Export singleton instance
export const gridVisualizer = new GridVisualizer();
