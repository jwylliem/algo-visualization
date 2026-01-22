/**
 * Pathfinding Algorithm Types
 */

import type { BaseStep, BaseStats } from '../../core/types';

/**
 * Represents a single node/cell in the grid
 */
export interface GridNode {
  row: number;
  col: number;
  isWall: boolean;
  isStart: boolean;
  isEnd: boolean;
  isSource: boolean;
  distance: number;
  previousNode: GridNode | null;
  isVisited: boolean;
  isPath: boolean;
  sourceId: number | null;
  fScore?: number;
}

/**
 * Position coordinates
 */
export interface Position {
  row: number;
  col: number;
}

/**
 * Grid type - 2D array of nodes
 */
export type Grid = GridNode[][];

/**
 * Pathfinding algorithm state
 */
export interface PathfindingState {
  grid: Grid;
  startPos: Position;
  endPos: Position;
  rows: number;
  cols: number;
}

/**
 * Step types for pathfinding visualization
 */
export type PathfindingStepType =
  | 'init'
  | 'visiting'
  | 'visited'
  | 'update'
  | 'found'
  | 'path'
  | 'complete'
  | 'trapped'
  | 'error';

/**
 * Pathfinding algorithm step
 */
export interface PathfindingStep extends BaseStep {
  type: PathfindingStepType;
  node?: GridNode;
  from?: GridNode;
  count?: number;
  index?: number;
  total?: number;
  found?: boolean;
  pathLength?: number;
  nodesVisited?: number;
  newDistance?: number;
  sources?: Position[];
}

/**
 * Pathfinding statistics
 */
export interface PathfindingStats extends BaseStats {
  nodesVisited: number;
  pathLength: number;
  found: boolean;
}

/**
 * Grid configuration
 */
export interface GridConfig {
  rows: number;
  cols: number;
  density: number;
  startPos: Position;
  endPos: Position;
}
