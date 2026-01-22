/**
 * Pathfinding Utility Functions
 */

import type { Grid, GridNode, Position } from './types';

/**
 * Get neighbors of a node (up, down, left, right)
 */
export const getNeighbors = (grid: Grid, node: GridNode): GridNode[] => {
  const neighbors: GridNode[] = [];
  const { row, col } = node;
  const rows = grid.length;
  const cols = grid[0].length;

  if (row > 0) neighbors.push(grid[row - 1][col]);
  if (row < rows - 1) neighbors.push(grid[row + 1][col]);
  if (col > 0) neighbors.push(grid[row][col - 1]);
  if (col < cols - 1) neighbors.push(grid[row][col + 1]);

  return neighbors;
};

/**
 * Get random valid position on grid
 */
export const getRandomValidPosition = (grid: Grid): Position | null => {
  const rows = grid.length;
  const cols = grid[0].length;
  let attempts = 0;
  const maxAttempts = 1000;

  while (attempts < maxAttempts) {
    const row = Math.floor(Math.random() * rows);
    const col = Math.floor(Math.random() * cols);
    const node = grid[row]?.[col];

    if (node && !node.isWall && !node.isStart && !node.isEnd) {
      return { row, col };
    }
    attempts++;
  }

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const node = grid[row][col];
      if (!node.isWall && !node.isStart && !node.isEnd) {
        return { row, col };
      }
    }
  }

  return null;
};

/**
 * Reconstruct path from end node
 */
export const reconstructPath = (endNode: GridNode): GridNode[] => {
  const path: GridNode[] = [];
  let current: GridNode | null = endNode;
  while (current !== null) {
    path.unshift(current);
    current = current.previousNode;
  }
  return path;
};

/**
 * Manhattan distance heuristic
 */
export const manhattanDistance = (node: GridNode, end: GridNode): number => {
  return Math.abs(node.row - end.row) + Math.abs(node.col - end.col);
};
