/**
 * Grid Visualizer Types
 */

import type { 
  Grid, 
  Position, 
  PathfindingStep, 
  PathfindingStats 
} from '../../algorithms/pathfinding';

/**
 * Grid visualizer state
 */
export interface GridVisualizerState {
  grid: Grid;
  startPos: Position;
  endPos: Position;
  rows: number;
  cols: number;
  baseWalls: Position[];
  visitedNodes: Set<string>;
  pathNodes: Set<string>;
  visitingNode: Position | null;
  sourceNodes: Position[];
}

/**
 * Grid visualizer configuration
 */
export interface GridConfig {
  rows: number;
  cols: number;
  density: number;
  defaultStart: Position;
  defaultEnd: Position;
}

/**
 * Re-export for convenience
 */
export type { Grid, Position, PathfindingStep, PathfindingStats };
