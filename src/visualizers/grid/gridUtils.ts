/**
 * Grid Utility Functions for Visualizer
 */

import type { Grid, GridNode, Position } from '../../algorithms/pathfinding';

/**
 * Create a single node
 */
export const createNode = (row: number, col: number): GridNode => ({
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

/**
 * Initialize a grid with empty nodes
 */
export const createGrid = (rows: number, cols: number): Grid => {
  const nodes: Grid = [];
  for (let row = 0; row < rows; row++) {
    const currentRow: GridNode[] = [];
    for (let col = 0; col < cols; col++) {
      currentRow.push(createNode(row, col));
    }
    nodes.push(currentRow);
  }
  return nodes;
};

/**
 * Get neighbors of a node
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
 * Generate base wall positions
 */
export const generateBaseWalls = (rows: number, cols: number): Position[] => {
  const createHorizontalBarrier = (row: number, startCol: number, endCol: number, gaps: number[] = []): Position[] => {
    const walls: Position[] = [];
    for (let col = startCol; col <= endCol; col++) {
      if (!gaps.includes(col)) walls.push({ row, col });
    }
    return walls;
  };

  const createVerticalBarrier = (col: number, startRow: number, endRow: number, gaps: number[] = []): Position[] => {
    const walls: Position[] = [];
    for (let row = startRow; row <= endRow; row++) {
      if (!gaps.includes(row)) walls.push({ row, col });
    }
    return walls;
  };

  const createCluster = (startRow: number, startCol: number, height: number, width: number): Position[] => {
    const walls: Position[] = [];
    for (let r = 0; r < height; r++) {
      for (let c = 0; c < width; c++) {
        walls.push({ row: startRow + r, col: startCol + c });
      }
    }
    return walls;
  };

  const patterns: Position[] = [
    ...createHorizontalBarrier(5, 3, 12, [7, 8]),
    ...createHorizontalBarrier(10, 8, 17, [12, 13]),
    ...createHorizontalBarrier(15, 2, 10, [5, 6]),
    ...createVerticalBarrier(4, 7, 14, [10, 11]),
    ...createVerticalBarrier(12, 3, 11, [6, 7]),
    ...createVerticalBarrier(18, 8, 18, [12, 13]),
    ...createCluster(3, 15, 3, 3),
    ...createCluster(8, 3, 2, 3),
    ...createCluster(16, 6, 2, 2),
    ...createCluster(12, 15, 3, 2),
    { row: 2, col: 8 }, { row: 3, col: 9 }, { row: 4, col: 10 },
    { row: 17, col: 14 }, { row: 18, col: 15 }, { row: 19, col: 16 },
  ];

  return patterns.filter(pos => pos.row >= 0 && pos.row < rows && pos.col >= 0 && pos.col < cols);
};

/**
 * Check if a path exists using BFS
 */
export const hasPath = (grid: Grid, startPos: Position, endPos: Position): boolean => {
  if (!startPos || !endPos) return false;

  const visited = new Set<string>();
  const queue: GridNode[] = [grid[startPos.row][startPos.col]];
  visited.add(`${startPos.row},${startPos.col}`);

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.row === endPos.row && current.col === endPos.col) return true;

    const neighbors = getNeighbors(grid, current);
    for (const neighbor of neighbors) {
      const key = `${neighbor.row},${neighbor.col}`;
      if (!visited.has(key) && !neighbor.isWall) {
        visited.add(key);
        queue.push(neighbor);
      }
    }
  }
  return false;
};

/**
 * Apply walls to grid
 */
export const applyWalls = (grid: Grid, walls: Position[]): Grid => {
  const newGrid = grid.map(row => row.map(node => ({ ...node, isWall: false })));
  walls.forEach(pos => {
    const node = newGrid[pos.row]?.[pos.col];
    if (node && !node.isStart && !node.isEnd) {
      node.isWall = true;
    }
  });
  return newGrid;
};

/**
 * Apply density to grid
 */
export const applyDensity = (
  grid: Grid,
  baseWalls: Position[],
  density: number,
  startPos: Position,
  endPos: Position
): Grid => {
  let newGrid = applyWalls(grid, baseWalls);
  if (density <= 0) return newGrid;

  const validCells: Position[] = [];
  for (let row = 0; row < newGrid.length; row++) {
    for (let col = 0; col < newGrid[0].length; col++) {
      const node = newGrid[row][col];
      if (!node.isWall && !node.isStart && !node.isEnd) {
        validCells.push({ row, col });
      }
    }
  }

  const wallCount = Math.floor(validCells.length * (density / 100));

  // Shuffle
  for (let i = validCells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [validCells[i], validCells[j]] = [validCells[j], validCells[i]];
  }

  const addedWalls: Position[] = [];
  for (let i = 0; i < wallCount && i < validCells.length; i++) {
    const { row, col } = validCells[i];
    newGrid[row][col] = { ...newGrid[row][col], isWall: true };
    addedWalls.push({ row, col });
  }

  // Ensure path exists
  if (!hasPath(newGrid, startPos, endPos)) {
    newGrid = carvePath(newGrid, addedWalls, startPos, endPos);
  }

  return newGrid;
};

/**
 * Carve a path by removing walls
 */
const carvePath = (grid: Grid, addedWalls: Position[], startPos: Position, endPos: Position): Grid => {
  const newGrid = grid.map(row => row.map(node => ({ ...node })));

  // Sort by proximity to ideal path
  addedWalls.sort((a, b) => {
    const getScore = (pos: Position): number => {
      const dx = endPos.col - startPos.col;
      const dy = endPos.row - startPos.row;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len === 0) return Infinity;
      const t = Math.max(0, Math.min(1, ((pos.col - startPos.col) * dx + (pos.row - startPos.row) * dy) / (len * len)));
      const projCol = startPos.col + t * dx;
      const projRow = startPos.row + t * dy;
      return Math.sqrt((pos.col - projCol) ** 2 + (pos.row - projRow) ** 2);
    };
    return getScore(a) - getScore(b);
  });

  for (const wall of addedWalls) {
    newGrid[wall.row][wall.col].isWall = false;
    if (hasPath(newGrid, startPos, endPos)) break;
  }

  return newGrid;
};

/**
 * Toggle wall at position
 */
export const toggleWall = (grid: Grid, row: number, col: number): Grid => {
  const node = grid[row][col];
  if (node.isStart || node.isEnd) return grid;

  return grid.map((rowArr, rIdx) =>
    rowArr.map((n, cIdx) => {
      if (rIdx === row && cIdx === col) {
        return { ...n, isWall: !n.isWall };
      }
      return n;
    })
  );
};

/**
 * Randomize start and end positions
 */
export const randomizeStartEnd = (grid: Grid): { grid: Grid; startPos: Position; endPos: Position } => {
  const rows = grid.length;
  const cols = grid[0].length;

  let newGrid = grid.map(row => row.map(node => ({ ...node, isStart: false, isEnd: false })));

  let startPos: Position = { row: 0, col: 0 };
  let attempts = 0;
  do {
    startPos = {
      row: Math.floor(Math.random() * rows),
      col: Math.floor(Math.random() * Math.floor(cols / 3))
    };
    if (newGrid[startPos.row]?.[startPos.col] && !newGrid[startPos.row][startPos.col].isWall) break;
    attempts++;
  } while (attempts < 100);

  newGrid[startPos.row][startPos.col] = { ...newGrid[startPos.row][startPos.col], isStart: true };

  let endPos: Position = { row: 0, col: cols - 1 };
  attempts = 0;
  do {
    endPos = {
      row: Math.floor(Math.random() * rows),
      col: Math.floor(cols * 2 / 3) + Math.floor(Math.random() * Math.floor(cols / 3))
    };
    const node = newGrid[endPos.row]?.[endPos.col];
    if (node && !node.isWall && !node.isStart) break;
    attempts++;
  } while (attempts < 100);

  newGrid[endPos.row][endPos.col] = { ...newGrid[endPos.row][endPos.col], isEnd: true };

  return { grid: newGrid, startPos, endPos };
};

/**
 * Reset search state (keep walls)
 */
export const resetSearchState = (grid: Grid): Grid => {
  return grid.map(row => row.map(node => ({
    ...node,
    distance: Infinity,
    previousNode: null,
    isVisited: false,
    isPath: false,
    isSource: false,
    sourceId: null,
    fScore: undefined
  })));
};
