/**
 * Pathfinding Algorithms Module
 * Exports all pathfinding algorithms and their registry
 */

// Types
export * from './types';

// Utilities
export * from './utils';
export { PriorityQueue } from './PriorityQueue';

// Base class
export { BasePathfindingAlgorithm } from './BasePathfindingAlgorithm';

// Algorithms
export { DijkstraAlgorithm } from './Dijkstra';
export { AStarAlgorithm } from './AStar';
export { BFSAlgorithm } from './BFS';
export { GreedyBestFirstAlgorithm } from './GreedyBestFirst';
export { BidirectionalDijkstraAlgorithm } from './Bidirectional';
export { FastDijkstraAlgorithm } from './FastDijkstra';
export { MultiSourceDijkstraAlgorithm } from './MultiSourceDijkstra';

import { DijkstraAlgorithm } from './Dijkstra';
import { AStarAlgorithm } from './AStar';
import { BFSAlgorithm } from './BFS';
import { GreedyBestFirstAlgorithm } from './GreedyBestFirst';
import { BidirectionalDijkstraAlgorithm } from './Bidirectional';
import { FastDijkstraAlgorithm } from './FastDijkstra';
import { MultiSourceDijkstraAlgorithm } from './MultiSourceDijkstra';
import type { PathfindingState, PathfindingStep, PathfindingStats } from './types';
import type { IAlgorithm } from '../../core/Algorithm';
import type { AlgorithmMetadata } from '../../core/types';

/**
 * Pathfinding algorithm factory type
 */
type PathfindingAlgorithmFactory = () => IAlgorithm<PathfindingState, PathfindingStep, PathfindingStats>;

/**
 * Registry of all pathfinding algorithms
 */
export const PATHFINDING_ALGORITHMS: Record<string, {
  metadata: AlgorithmMetadata;
  factory: PathfindingAlgorithmFactory;
}> = {
  dijkstra: {
    metadata: new DijkstraAlgorithm().metadata,
    factory: () => new DijkstraAlgorithm()
  },
  astar: {
    metadata: new AStarAlgorithm().metadata,
    factory: () => new AStarAlgorithm()
  },
  bfs: {
    metadata: new BFSAlgorithm().metadata,
    factory: () => new BFSAlgorithm()
  },
  greedy: {
    metadata: new GreedyBestFirstAlgorithm().metadata,
    factory: () => new GreedyBestFirstAlgorithm()
  },
  bidirectional: {
    metadata: new BidirectionalDijkstraAlgorithm().metadata,
    factory: () => new BidirectionalDijkstraAlgorithm()
  },
  fastDijkstra: {
    metadata: new FastDijkstraAlgorithm().metadata,
    factory: () => new FastDijkstraAlgorithm()
  },
  multiSourceDijkstra: {
    metadata: new MultiSourceDijkstraAlgorithm().metadata,
    factory: () => new MultiSourceDijkstraAlgorithm()
  }
};

/**
 * Create a pathfinding algorithm by ID
 */
export const createPathfindingAlgorithm = (
  id: string
): IAlgorithm<PathfindingState, PathfindingStep, PathfindingStats> | null => {
  const entry = PATHFINDING_ALGORITHMS[id];
  return entry ? entry.factory() : null;
};

/**
 * Get all pathfinding algorithm metadata
 */
export const getPathfindingAlgorithms = (): AlgorithmMetadata[] => {
  return Object.values(PATHFINDING_ALGORITHMS).map(entry => entry.metadata);
};
