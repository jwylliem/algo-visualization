/**
 * Grid Utilities Tests
 */
import { describe, it, expect } from 'vitest';
import {
  createNode,
  createGrid,
  getNeighbors,
  hasPath,
  applyWalls,
  toggleWall,
  resetSearchState
} from './gridUtils';

describe('createNode', () => {
  it('should create a node with default values', () => {
    const node = createNode(5, 10);
    
    expect(node.row).toBe(5);
    expect(node.col).toBe(10);
    expect(node.isWall).toBe(false);
    expect(node.isStart).toBe(false);
    expect(node.isEnd).toBe(false);
    expect(node.distance).toBe(Infinity);
    expect(node.previousNode).toBeNull();
    expect(node.isVisited).toBe(false);
    expect(node.isPath).toBe(false);
  });
});

describe('createGrid', () => {
  it('should create grid with correct dimensions', () => {
    const grid = createGrid(10, 15);
    
    expect(grid.length).toBe(10);
    expect(grid[0].length).toBe(15);
  });

  it('should initialize all nodes correctly', () => {
    const grid = createGrid(3, 3);
    
    grid.forEach((row, rowIdx) => {
      row.forEach((node, colIdx) => {
        expect(node.row).toBe(rowIdx);
        expect(node.col).toBe(colIdx);
        expect(node.isWall).toBe(false);
      });
    });
  });
});

describe('getNeighbors', () => {
  it('should return 4 neighbors for center node', () => {
    const grid = createGrid(3, 3);
    const centerNode = grid[1][1];
    
    const neighbors = getNeighbors(grid, centerNode);
    
    expect(neighbors.length).toBe(4);
  });

  it('should return 2 neighbors for corner node', () => {
    const grid = createGrid(3, 3);
    const cornerNode = grid[0][0];
    
    const neighbors = getNeighbors(grid, cornerNode);
    
    expect(neighbors.length).toBe(2);
  });

  it('should return 3 neighbors for edge node', () => {
    const grid = createGrid(3, 3);
    const edgeNode = grid[0][1];
    
    const neighbors = getNeighbors(grid, edgeNode);
    
    expect(neighbors.length).toBe(3);
  });
});

describe('hasPath', () => {
  it('should find path in open grid', () => {
    const grid = createGrid(5, 5);
    grid[0][0].isStart = true;
    grid[4][4].isEnd = true;
    
    const result = hasPath(grid, { row: 0, col: 0 }, { row: 4, col: 4 });
    
    expect(result).toBe(true);
  });

  it('should detect no path when blocked', () => {
    const grid = createGrid(3, 3);
    grid[0][0].isStart = true;
    grid[2][2].isEnd = true;
    
    // Block the path
    grid[0][1].isWall = true;
    grid[1][0].isWall = true;
    grid[1][1].isWall = true;
    
    const result = hasPath(grid, { row: 0, col: 0 }, { row: 2, col: 2 });
    
    expect(result).toBe(false);
  });
});

describe('applyWalls', () => {
  it('should set walls at specified positions', () => {
    const grid = createGrid(5, 5);
    const walls = [
      { row: 1, col: 1 },
      { row: 2, col: 2 },
      { row: 3, col: 3 }
    ];
    
    const result = applyWalls(grid, walls);
    
    expect(result[1][1].isWall).toBe(true);
    expect(result[2][2].isWall).toBe(true);
    expect(result[3][3].isWall).toBe(true);
    expect(result[0][0].isWall).toBe(false);
  });

  it('should not overwrite start/end nodes', () => {
    const grid = createGrid(3, 3);
    grid[0][0].isStart = true;
    grid[2][2].isEnd = true;
    
    const walls = [
      { row: 0, col: 0 },
      { row: 2, col: 2 }
    ];
    
    const result = applyWalls(grid, walls);
    
    expect(result[0][0].isWall).toBe(false);
    expect(result[2][2].isWall).toBe(false);
  });
});

describe('toggleWall', () => {
  it('should toggle wall on', () => {
    const grid = createGrid(3, 3);
    
    const result = toggleWall(grid, 1, 1);
    
    expect(result[1][1].isWall).toBe(true);
  });

  it('should toggle wall off', () => {
    const grid = createGrid(3, 3);
    grid[1][1].isWall = true;
    
    const result = toggleWall(grid, 1, 1);
    
    expect(result[1][1].isWall).toBe(false);
  });

  it('should not toggle start node', () => {
    const grid = createGrid(3, 3);
    grid[0][0].isStart = true;
    
    const result = toggleWall(grid, 0, 0);
    
    expect(result[0][0].isWall).toBe(false);
  });
});

describe('resetSearchState', () => {
  it('should reset search-related properties', () => {
    const grid = createGrid(3, 3);
    grid[1][1].isVisited = true;
    grid[1][1].isPath = true;
    grid[1][1].distance = 5;
    grid[1][1].previousNode = grid[0][0];
    
    const result = resetSearchState(grid);
    
    expect(result[1][1].isVisited).toBe(false);
    expect(result[1][1].isPath).toBe(false);
    expect(result[1][1].distance).toBe(Infinity);
    expect(result[1][1].previousNode).toBeNull();
  });

  it('should preserve walls', () => {
    const grid = createGrid(3, 3);
    grid[1][1].isWall = true;
    grid[1][1].isVisited = true;
    
    const result = resetSearchState(grid);
    
    expect(result[1][1].isWall).toBe(true);
    expect(result[1][1].isVisited).toBe(false);
  });
});
