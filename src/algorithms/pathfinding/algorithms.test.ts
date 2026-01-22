/**
 * Pathfinding Algorithms Tests
 */
import { describe, it, expect } from 'vitest';
import { 
  PATHFINDING_ALGORITHMS, 
  createPathfindingAlgorithm,
  DijkstraAlgorithm,
  AStarAlgorithm,
  BFSAlgorithm
} from './index';
import type { Grid, GridNode, PathfindingState } from './types';

// Helper to create a simple grid
const createTestGrid = (rows: number, cols: number): Grid => {
  const grid: Grid = [];
  for (let row = 0; row < rows; row++) {
    const currentRow: GridNode[] = [];
    for (let col = 0; col < cols; col++) {
      currentRow.push({
        row,
        col,
        isWall: false,
        isStart: false,
        isEnd: false,
        isSource: false,
        distance: Infinity,
        previousNode: null,
        isVisited: false,
        isPath: false,
        sourceId: null,
        fScore: undefined
      });
    }
    grid.push(currentRow);
  }
  return grid;
};

// Helper to create test state
const createTestState = (rows = 5, cols = 5): PathfindingState => {
  const grid = createTestGrid(rows, cols);
  grid[0][0].isStart = true;
  grid[rows - 1][cols - 1].isEnd = true;
  return {
    grid,
    startPos: { row: 0, col: 0 },
    endPos: { row: rows - 1, col: cols - 1 },
    rows,
    cols
  };
};

describe('PATHFINDING_ALGORITHMS registry', () => {
  it('should contain all expected algorithms', () => {
    const expectedAlgos = ['dijkstra', 'astar', 'bfs', 'greedy', 'bidirectional', 'fastDijkstra'];
    expectedAlgos.forEach(id => {
      expect(PATHFINDING_ALGORITHMS[id]).toBeDefined();
      expect(PATHFINDING_ALGORITHMS[id].metadata).toBeDefined();
      expect(PATHFINDING_ALGORITHMS[id].factory).toBeInstanceOf(Function);
    });
  });

  it('should create algorithms via factory', () => {
    Object.entries(PATHFINDING_ALGORITHMS).forEach(([id, entry]) => {
      const algo = entry.factory();
      expect(algo).toBeDefined();
      expect(algo.id).toBe(id);
      expect(algo.metadata.name).toBeTruthy();
    });
  });
});

describe('createPathfindingAlgorithm', () => {
  it('should create algorithm by id', () => {
    const algo = createPathfindingAlgorithm('dijkstra');
    expect(algo).toBeInstanceOf(DijkstraAlgorithm);
  });

  it('should return null for unknown algorithm', () => {
    const algo = createPathfindingAlgorithm('unknown');
    expect(algo).toBeNull();
  });
});

describe('Dijkstra Algorithm', () => {
  it('should find path in open grid', () => {
    const algo = new DijkstraAlgorithm();
    const state = createTestState(3, 3);
    
    algo.initialize(state);
    
    // Run to completion
    const steps = [...algo.run()];
    const stats = algo.getStats();
    
    expect(stats.found).toBe(true);
    expect(stats.pathLength).toBeGreaterThan(0);
    expect(steps.length).toBeGreaterThan(0);
  });

  it('should not find path when blocked', () => {
    const algo = new DijkstraAlgorithm();
    const state = createTestState(3, 3);
    
    // Block all paths
    state.grid[0][1].isWall = true;
    state.grid[1][0].isWall = true;
    state.grid[1][1].isWall = true;
    
    algo.initialize(state);
    [...algo.run()];
    
    const stats = algo.getStats();
    expect(stats.found).toBe(false);
  });

  it('should have correct metadata', () => {
    const algo = new DijkstraAlgorithm();
    expect(algo.metadata.name).toBe("Dijkstra's Algorithm");
    expect(algo.metadata.category).toBe('pathfinding');
  });
});

describe('A* Algorithm', () => {
  it('should find path in open grid', () => {
    const algo = new AStarAlgorithm();
    const state = createTestState(5, 5);
    
    algo.initialize(state);
    [...algo.run()];
    
    const stats = algo.getStats();
    expect(stats.found).toBe(true);
    expect(stats.pathLength).toBeGreaterThan(0);
  });

  it('should generally visit fewer nodes than Dijkstra', () => {
    // A* uses heuristic so should be more efficient
    const dijkstra = new DijkstraAlgorithm();
    const astar = new AStarAlgorithm();
    const state = createTestState(10, 10);
    
    dijkstra.initialize(JSON.parse(JSON.stringify(state)));
    [...dijkstra.run()];
    
    astar.initialize(JSON.parse(JSON.stringify(state)));
    [...astar.run()];
    
    // A* should visit same or fewer nodes
    expect(astar.getStats().nodesVisited).toBeLessThanOrEqual(
      dijkstra.getStats().nodesVisited + 5 // Allow small margin
    );
  });
});

describe('BFS Algorithm', () => {
  it('should find shortest path in unweighted grid', () => {
    const algo = new BFSAlgorithm();
    const state = createTestState(5, 5);
    
    algo.initialize(state);
    [...algo.run()];
    
    const stats = algo.getStats();
    expect(stats.found).toBe(true);
    // Manhattan distance from (0,0) to (4,4) = 8, path length = 9 nodes
    expect(stats.pathLength).toBe(9);
  });
});

describe('Algorithm step types', () => {
  it('should yield correct step types', () => {
    const algo = new DijkstraAlgorithm();
    const state = createTestState(3, 3);
    
    algo.initialize(state);
    const steps = [...algo.run()];
    
    const stepTypes = new Set(steps.map(s => s.type));
    
    // Should have init, visiting/visited, and path steps
    expect(stepTypes.has('init')).toBe(true);
    expect(stepTypes.has('visited') || stepTypes.has('visiting')).toBe(true);
  });
});
