/**
 * Grid Utility Functions
 * Pure functions for grid manipulation
 */

/**
 * Create a single node
 */
export const createNode = (row, col) => ({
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
export const createGrid = (rows, cols) => {
  const nodes = [];
  for (let row = 0; row < rows; row++) {
    const currentRow = [];
    for (let col = 0; col < cols; col++) {
      currentRow.push(createNode(row, col));
    }
    nodes.push(currentRow);
  }
  return nodes;
};

/**
 * Get a node at specific coordinates
 */
export const getNode = (grid, row, col) => {
  if (row >= 0 && row < grid.length && col >= 0 && col < grid[0].length) {
    return grid[row][col];
  }
  return null;
};

/**
 * Get neighbors of a node (up, down, left, right)
 */
export const getNeighbors = (grid, node) => {
  const neighbors = [];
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
 * Create a horizontal barrier with gaps
 */
const createHorizontalBarrier = (row, startCol, endCol, gaps = []) => {
  const walls = [];
  for (let col = startCol; col <= endCol; col++) {
    if (!gaps.includes(col)) {
      walls.push({ row, col });
    }
  }
  return walls;
};

/**
 * Create a vertical barrier with gaps
 */
const createVerticalBarrier = (col, startRow, endRow, gaps = []) => {
  const walls = [];
  for (let row = startRow; row <= endRow; row++) {
    if (!gaps.includes(row)) {
      walls.push({ row, col });
    }
  }
  return walls;
};

/**
 * Create a rectangular cluster of walls
 */
const createCluster = (startRow, startCol, height, width) => {
  const walls = [];
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      walls.push({ row: startRow + r, col: startCol + c });
    }
  }
  return walls;
};

/**
 * Create an L-shaped obstacle
 */
const createLShape = (row, col, length, width, direction) => {
  const walls = [];

  switch (direction) {
    case 'down-left':
      for (let i = 0; i < length; i++) walls.push({ row: row + i, col });
      for (let i = 1; i < width; i++) walls.push({ row: row + length - 1, col: col - i });
      break;
    case 'down-right':
      for (let i = 0; i < length; i++) walls.push({ row: row + i, col });
      for (let i = 1; i < width; i++) walls.push({ row: row + length - 1, col: col + i });
      break;
    case 'up-left':
      for (let i = 0; i < length; i++) walls.push({ row: row - i, col });
      for (let i = 1; i < width; i++) walls.push({ row: row - length + 1, col: col - i });
      break;
    case 'up-right':
      for (let i = 0; i < length; i++) walls.push({ row: row - i, col });
      for (let i = 1; i < width; i++) walls.push({ row: row - length + 1, col: col + i });
      break;
  }

  return walls;
};

/**
 * Generate base wall positions for the map
 */
export const generateBaseWalls = (rows, cols) => {
  const patterns = [
    // Horizontal barriers with gaps
    ...createHorizontalBarrier(5, 3, 12, [7, 8]),
    ...createHorizontalBarrier(10, 8, 17, [12, 13]),
    ...createHorizontalBarrier(15, 2, 10, [5, 6]),

    // Vertical barriers with gaps
    ...createVerticalBarrier(4, 7, 14, [10, 11]),
    ...createVerticalBarrier(12, 3, 11, [6, 7]),
    ...createVerticalBarrier(18, 8, 18, [12, 13]),

    // Some obstacle clusters
    ...createCluster(3, 15, 3, 3),
    ...createCluster(8, 3, 2, 3),
    ...createCluster(16, 6, 2, 2),
    ...createCluster(12, 15, 3, 2),

    // L-shaped obstacles
    ...createLShape(6, 18, 4, 3, 'down-left'),
    ...createLShape(14, 10, 3, 4, 'up-right'),

    // Diagonal-like patterns
    { row: 2, col: 8 }, { row: 3, col: 9 }, { row: 4, col: 10 },
    { row: 17, col: 14 }, { row: 18, col: 15 }, { row: 19, col: 16 },
  ];

  return patterns.filter(pos => 
    pos.row >= 0 && pos.row < rows && pos.col >= 0 && pos.col < cols
  );
};

/**
 * Apply walls to grid (returns new grid)
 */
export const applyWalls = (grid, walls, startNode, endNode) => {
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
 * Check if a path exists between start and end using BFS
 */
export const hasPath = (grid, startNode, endNode) => {
  if (!startNode || !endNode) return false;

  const visited = new Set();
  const queue = [grid[startNode.row][startNode.col]];
  visited.add(`${startNode.row},${startNode.col}`);

  while (queue.length > 0) {
    const current = queue.shift();

    if (current.row === endNode.row && current.col === endNode.col) {
      return true;
    }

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
 * Get path score for carving algorithm
 */
const getPathScore = (row, col, startRow, startCol, endRow, endCol) => {
  const dx = endCol - startCol;
  const dy = endRow - startRow;
  const len = Math.sqrt(dx * dx + dy * dy);

  if (len === 0) return Infinity;

  const t = Math.max(0, Math.min(1,
    ((col - startCol) * dx + (row - startRow) * dy) / (len * len)
  ));

  const projCol = startCol + t * dx;
  const projRow = startRow + t * dy;

  return Math.sqrt((col - projCol) ** 2 + (row - projRow) ** 2);
};

/**
 * Apply density to grid (add random walls)
 */
export const applyDensity = (grid, baseWalls, density, startPos, endPos) => {
  // Start with base walls
  let newGrid = applyWalls(grid, baseWalls, startPos, endPos);

  if (density <= 0) return newGrid;

  // Get all valid cells (not base walls, not start, not end)
  const validCells = [];
  for (let row = 0; row < newGrid.length; row++) {
    for (let col = 0; col < newGrid[0].length; col++) {
      const node = newGrid[row][col];
      if (!node.isWall && !node.isStart && !node.isEnd) {
        validCells.push({ row, col });
      }
    }
  }

  // Calculate how many walls to add
  const wallCount = Math.floor(validCells.length * (density / 100));

  // Shuffle valid cells (Fisher-Yates)
  for (let i = validCells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [validCells[i], validCells[j]] = [validCells[j], validCells[i]];
  }

  // Add walls
  const addedWalls = [];
  for (let i = 0; i < wallCount && i < validCells.length; i++) {
    const { row, col } = validCells[i];
    newGrid[row][col] = { ...newGrid[row][col], isWall: true };
    addedWalls.push({ row, col });
  }

  // Verify path exists, if not, carve one
  if (!hasPath(newGrid, startPos, endPos)) {
    newGrid = carvePath(newGrid, addedWalls, startPos, endPos);
  }

  return newGrid;
};

/**
 * Carve a path by removing walls
 */
const carvePath = (grid, addedWalls, startPos, endPos) => {
  const newGrid = grid.map(row => row.map(node => ({ ...node })));

  // Sort walls by distance to the line between start and end
  addedWalls.sort((a, b) => {
    const scoreA = getPathScore(a.row, a.col, startPos.row, startPos.col, endPos.row, endPos.col);
    const scoreB = getPathScore(b.row, b.col, startPos.row, startPos.col, endPos.row, endPos.col);
    return scoreA - scoreB;
  });

  // Remove walls until path exists
  for (const wall of addedWalls) {
    newGrid[wall.row][wall.col].isWall = false;
    if (hasPath(newGrid, startPos, endPos)) {
      break;
    }
  }

  // If still no path, use BFS-based carving
  if (!hasPath(newGrid, startPos, endPos)) {
    return carvePathBFS(newGrid, startPos, endPos);
  }

  return newGrid;
};

/**
 * BFS-based path carving - guaranteed to create a path
 */
const carvePathBFS = (grid, startPos, endPos) => {
  const newGrid = grid.map(row => row.map(node => ({ ...node })));

  const visited = new Set();
  const parent = new Map();
  const queue = [newGrid[startPos.row][startPos.col]];
  visited.add(`${startPos.row},${startPos.col}`);

  // BFS ignoring walls to find shortest path shape
  while (queue.length > 0) {
    const current = queue.shift();
    const currentKey = `${current.row},${current.col}`;

    if (current.row === endPos.row && current.col === endPos.col) {
      // Trace back and remove walls
      let node = newGrid[endPos.row][endPos.col];
      while (node && !(node.row === startPos.row && node.col === startPos.col)) {
        if (node.isWall) {
          node.isWall = false;
        }
        const nodeKey = `${node.row},${node.col}`;
        const parentKey = parent.get(nodeKey);
        if (parentKey) {
          const [pRow, pCol] = parentKey.split(',').map(Number);
          node = newGrid[pRow][pCol];
        } else {
          break;
        }
      }
      return newGrid;
    }

    const neighbors = getNeighbors(newGrid, current);
    for (const neighbor of neighbors) {
      const key = `${neighbor.row},${neighbor.col}`;
      if (!visited.has(key)) {
        visited.add(key);
        parent.set(key, currentKey);
        queue.push(neighbor);
      }
    }
  }

  return newGrid;
};

/**
 * Reset search state (keep walls)
 */
export const resetSearch = (grid) => {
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

/**
 * Set start node position
 */
export const setStartNode = (grid, row, col) => {
  return grid.map((rowArr, rIdx) =>
    rowArr.map((node, cIdx) => ({
      ...node,
      isStart: rIdx === row && cIdx === col,
    }))
  );
};

/**
 * Set end node position
 */
export const setEndNode = (grid, row, col) => {
  return grid.map((rowArr, rIdx) =>
    rowArr.map((node, cIdx) => ({
      ...node,
      isEnd: rIdx === row && cIdx === col,
    }))
  );
};

/**
 * Toggle wall at position
 */
export const toggleWall = (grid, row, col) => {
  const node = grid[row][col];
  if (node.isStart || node.isEnd) return grid;

  return grid.map((rowArr, rIdx) =>
    rowArr.map((node, cIdx) => {
      if (rIdx === row && cIdx === col) {
        return { ...node, isWall: !node.isWall };
      }
      return node;
    })
  );
};

/**
 * Randomize start and end positions
 */
export const randomizeStartEnd = (grid) => {
  const rows = grid.length;
  const cols = grid[0].length;

  // Clear current start/end
  let newGrid = grid.map(row => row.map(node => ({
    ...node,
    isStart: false,
    isEnd: false
  })));

  // Get random start position (prefer left side)
  let startPos;
  let attempts = 0;
  do {
    startPos = {
      row: Math.floor(Math.random() * rows),
      col: Math.floor(Math.random() * Math.floor(cols / 3))
    };
    const node = newGrid[startPos.row]?.[startPos.col];
    if (node && !node.isWall) break;
    attempts++;
  } while (attempts < 100);

  newGrid[startPos.row][startPos.col] = {
    ...newGrid[startPos.row][startPos.col],
    isStart: true
  };

  // Get random end position (prefer right side)
  let endPos;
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

  newGrid[endPos.row][endPos.col] = {
    ...newGrid[endPos.row][endPos.col],
    isEnd: true
  };

  return { grid: newGrid, startPos, endPos };
};

/**
 * Get random valid position on grid
 */
export const getRandomValidPosition = (grid, excludeStart = null, excludeEnd = null) => {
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

  // Fallback: find first valid position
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
