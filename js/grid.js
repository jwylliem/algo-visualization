/**
 * Grid Manager
 * Handles the creation and management of the grid/map
 */
class Grid {
    constructor(rows, cols) {
        this.rows = rows;
        this.cols = cols;
        this.nodes = [];
        this.startNode = null;
        this.endNode = null;
        this.baseWalls = []; // Store the base map walls
        
        this.init();
    }

    /**
     * Initialize the grid with empty nodes
     */
    init() {
        this.nodes = [];
        for (let row = 0; row < this.rows; row++) {
            const currentRow = [];
            for (let col = 0; col < this.cols; col++) {
                currentRow.push(this.createNode(row, col));
            }
            this.nodes.push(currentRow);
        }
    }

    /**
     * Create a single node
     */
    createNode(row, col) {
        return {
            row,
            col,
            isWall: false,
            isStart: false,
            isEnd: false,
            isSource: false,  // For multi-source algorithms
            distance: Infinity,
            previousNode: null,
            isVisited: false,
            isPath: false,
            sourceId: null    // Track which source this node came from
        };
    }

    /**
     * Get a node at specific coordinates
     */
    getNode(row, col) {
        if (row >= 0 && row < this.rows && col >= 0 && col < this.cols) {
            return this.nodes[row][col];
        }
        return null;
    }

    /**
     * Get neighbors of a node (up, down, left, right)
     */
    getNeighbors(node) {
        const neighbors = [];
        const { row, col } = node;
        
        // Up
        if (row > 0) neighbors.push(this.nodes[row - 1][col]);
        // Down
        if (row < this.rows - 1) neighbors.push(this.nodes[row + 1][col]);
        // Left
        if (col > 0) neighbors.push(this.nodes[row][col - 1]);
        // Right
        if (col < this.cols - 1) neighbors.push(this.nodes[row][col + 1]);
        
        return neighbors;
    }

    /**
     * Set start node
     */
    setStart(row, col) {
        if (this.startNode) {
            this.startNode.isStart = false;
        }
        const node = this.getNode(row, col);
        if (node && !node.isWall && !node.isEnd) {
            node.isStart = true;
            this.startNode = node;
            return true;
        }
        return false;
    }

    /**
     * Set end node
     */
    setEnd(row, col) {
        if (this.endNode) {
            this.endNode.isEnd = false;
        }
        const node = this.getNode(row, col);
        if (node && !node.isWall && !node.isStart) {
            node.isEnd = true;
            this.endNode = node;
            return true;
        }
        return false;
    }

    /**
     * Toggle wall at position
     */
    toggleWall(row, col) {
        const node = this.getNode(row, col);
        if (node && !node.isStart && !node.isEnd) {
            node.isWall = !node.isWall;
            return true;
        }
        return false;
    }

    /**
     * Set wall at position
     */
    setWall(row, col, isWall = true) {
        const node = this.getNode(row, col);
        if (node && !node.isStart && !node.isEnd) {
            node.isWall = isWall;
            return true;
        }
        return false;
    }

    /**
     * Generate a base map with interesting obstacles
     * This creates a fixed layout that will be used as the base
     */
    generateBaseMap() {
        this.baseWalls = [];
        
        // Create interesting wall patterns
        const patterns = [
            // Horizontal barriers with gaps
            ...this.createHorizontalBarrier(5, 3, 12, [7, 8]),
            ...this.createHorizontalBarrier(10, 8, 17, [12, 13]),
            ...this.createHorizontalBarrier(15, 2, 10, [5, 6]),
            
            // Vertical barriers with gaps
            ...this.createVerticalBarrier(4, 7, 14, [10, 11]),
            ...this.createVerticalBarrier(12, 3, 11, [6, 7]),
            ...this.createVerticalBarrier(18, 8, 18, [12, 13]),
            
            // Some obstacle clusters
            ...this.createCluster(3, 15, 3, 3),
            ...this.createCluster(8, 3, 2, 3),
            ...this.createCluster(16, 6, 2, 2),
            ...this.createCluster(12, 15, 3, 2),
            
            // L-shaped obstacles
            ...this.createLShape(6, 18, 4, 3, 'down-left'),
            ...this.createLShape(14, 10, 3, 4, 'up-right'),
            
            // Diagonal-like patterns
            { row: 2, col: 8 }, { row: 3, col: 9 }, { row: 4, col: 10 },
            { row: 17, col: 14 }, { row: 18, col: 15 }, { row: 19, col: 16 },
        ];
        
        // Store and apply walls
        patterns.forEach(pos => {
            if (pos.row >= 0 && pos.row < this.rows && pos.col >= 0 && pos.col < this.cols) {
                this.baseWalls.push(pos);
            }
        });
        
        this.applyBaseWalls();
    }

    /**
     * Create a horizontal barrier with gaps
     */
    createHorizontalBarrier(row, startCol, endCol, gaps = []) {
        const walls = [];
        for (let col = startCol; col <= endCol; col++) {
            if (!gaps.includes(col)) {
                walls.push({ row, col });
            }
        }
        return walls;
    }

    /**
     * Create a vertical barrier with gaps
     */
    createVerticalBarrier(col, startRow, endRow, gaps = []) {
        const walls = [];
        for (let row = startRow; row <= endRow; row++) {
            if (!gaps.includes(row)) {
                walls.push({ row, col });
            }
        }
        return walls;
    }

    /**
     * Create a rectangular cluster of walls
     */
    createCluster(startRow, startCol, height, width) {
        const walls = [];
        for (let r = 0; r < height; r++) {
            for (let c = 0; c < width; c++) {
                walls.push({ row: startRow + r, col: startCol + c });
            }
        }
        return walls;
    }

    /**
     * Create an L-shaped obstacle
     */
    createLShape(row, col, length, width, direction) {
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
    }

    /**
     * Apply base walls to the grid
     */
    applyBaseWalls() {
        // Clear all walls first
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                this.nodes[row][col].isWall = false;
            }
        }
        
        // Apply base walls
        this.baseWalls.forEach(pos => {
            this.setWall(pos.row, pos.col, true);
        });
    }

    /**
     * Get valid random position (not a wall)
     */
    getRandomValidPosition() {
        let attempts = 0;
        const maxAttempts = 1000;
        
        while (attempts < maxAttempts) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);
            const node = this.getNode(row, col);
            
            if (node && !node.isWall && !node.isStart && !node.isEnd) {
                return { row, col };
            }
            attempts++;
        }
        
        // Fallback: find first valid position
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const node = this.nodes[row][col];
                if (!node.isWall && !node.isStart && !node.isEnd) {
                    return { row, col };
                }
            }
        }
        
        return null;
    }

    /**
     * Randomize start and end positions
     */
    randomizeStartEnd() {
        // Clear current start/end
        if (this.startNode) {
            this.startNode.isStart = false;
            this.startNode = null;
        }
        if (this.endNode) {
            this.endNode.isEnd = false;
            this.endNode = null;
        }
        
        // Get random start position (prefer left side)
        let startPos;
        let attempts = 0;
        do {
            startPos = {
                row: Math.floor(Math.random() * this.rows),
                col: Math.floor(Math.random() * Math.floor(this.cols / 3))
            };
            const node = this.getNode(startPos.row, startPos.col);
            if (node && !node.isWall) break;
            attempts++;
        } while (attempts < 100);
        
        this.setStart(startPos.row, startPos.col);
        
        // Get random end position (prefer right side)
        let endPos;
        attempts = 0;
        do {
            endPos = {
                row: Math.floor(Math.random() * this.rows),
                col: Math.floor(this.cols * 2/3) + Math.floor(Math.random() * Math.floor(this.cols / 3))
            };
            const node = this.getNode(endPos.row, endPos.col);
            if (node && !node.isWall && !node.isStart) break;
            attempts++;
        } while (attempts < 100);
        
        this.setEnd(endPos.row, endPos.col);
    }

    /**
     * Reset all node states for a new search (keep walls)
     */
    resetSearch() {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const node = this.nodes[row][col];
                node.distance = Infinity;
                node.previousNode = null;
                node.isVisited = false;
                node.isPath = false;
                node.isSource = false;
                node.sourceId = null;
                node.fScore = undefined;  // Used by A*
            }
        }
    }

    /**
     * Full reset - clear everything and regenerate
     */
    fullReset() {
        this.init();
        this.applyBaseWalls();
    }

    /**
     * Add random walls based on density percentage
     * @param {number} density - Percentage of non-base cells to fill with walls (0-100)
     */
    applyDensity(density) {
        // First apply base walls
        this.applyBaseWalls();
        
        if (density <= 0) return;
        
        // Get all valid cells (not base walls, not start, not end)
        const validCells = [];
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const node = this.nodes[row][col];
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
            this.setWall(row, col, true);
            addedWalls.push({ row, col });
        }
        
        // Verify path exists, if not, carve one
        if (!this.hasPath()) {
            this.carvePath(addedWalls);
        }
    }

    /**
     * Check if a path exists between start and end using BFS
     * @returns {boolean}
     */
    hasPath() {
        if (!this.startNode || !this.endNode) return false;
        
        const visited = new Set();
        const queue = [this.startNode];
        visited.add(`${this.startNode.row},${this.startNode.col}`);
        
        while (queue.length > 0) {
            const current = queue.shift();
            
            if (current === this.endNode) {
                return true;
            }
            
            const neighbors = this.getNeighbors(current);
            for (const neighbor of neighbors) {
                const key = `${neighbor.row},${neighbor.col}`;
                if (!visited.has(key) && !neighbor.isWall) {
                    visited.add(key);
                    queue.push(neighbor);
                }
            }
        }
        
        return false;
    }

    /**
     * Carve a path from start to end by removing walls
     * Uses a greedy approach: remove walls that get us closer to the goal
     * @param {Array} addedWalls - List of walls that were added (candidates for removal)
     */
    carvePath(addedWalls) {
        if (!this.startNode || !this.endNode) return;
        
        // Try removing walls one by one until path exists
        // Prioritize walls that are on the direct path
        
        // Sort walls by distance to the line between start and end
        const startRow = this.startNode.row;
        const startCol = this.startNode.col;
        const endRow = this.endNode.row;
        const endCol = this.endNode.col;
        
        // Score walls: prefer those that are between start and end
        addedWalls.sort((a, b) => {
            const scoreA = this.getPathScore(a.row, a.col, startRow, startCol, endRow, endCol);
            const scoreB = this.getPathScore(b.row, b.col, startRow, startCol, endRow, endCol);
            return scoreA - scoreB;
        });
        
        // Remove walls until path exists
        for (const wall of addedWalls) {
            this.setWall(wall.row, wall.col, false);
            if (this.hasPath()) {
                break;
            }
        }
        
        // If still no path, use BFS-based carving
        if (!this.hasPath()) {
            this.carvePathBFS();
        }
    }

    /**
     * Calculate how "on path" a cell is between start and end
     * Lower score = more likely to be on the path
     */
    getPathScore(row, col, startRow, startCol, endRow, endCol) {
        // Distance from point to line segment
        const dx = endCol - startCol;
        const dy = endRow - startRow;
        const len = Math.sqrt(dx * dx + dy * dy);
        
        if (len === 0) return Infinity;
        
        // Project point onto line
        const t = Math.max(0, Math.min(1, 
            ((col - startCol) * dx + (row - startRow) * dy) / (len * len)
        ));
        
        const projCol = startCol + t * dx;
        const projRow = startRow + t * dy;
        
        // Distance from point to projection
        return Math.sqrt((col - projCol) ** 2 + (row - projRow) ** 2);
    }

    /**
     * BFS-based path carving - guaranteed to create a path
     */
    carvePathBFS() {
        if (!this.startNode || !this.endNode) return;
        
        const visited = new Set();
        const parent = new Map();
        const queue = [this.startNode];
        visited.add(`${this.startNode.row},${this.startNode.col}`);
        
        // BFS ignoring walls to find shortest path shape
        while (queue.length > 0) {
            const current = queue.shift();
            const currentKey = `${current.row},${current.col}`;
            
            if (current === this.endNode) {
                // Trace back and remove walls
                let node = this.endNode;
                while (node && node !== this.startNode) {
                    if (node.isWall) {
                        node.isWall = false;
                    }
                    const nodeKey = `${node.row},${node.col}`;
                    const parentKey = parent.get(nodeKey);
                    if (parentKey) {
                        const [pRow, pCol] = parentKey.split(',').map(Number);
                        node = this.getNode(pRow, pCol);
                    } else {
                        break;
                    }
                }
                return;
            }
            
            const neighbors = this.getNeighbors(current);
            for (const neighbor of neighbors) {
                const key = `${neighbor.row},${neighbor.col}`;
                if (!visited.has(key)) {
                    visited.add(key);
                    parent.set(key, currentKey);
                    queue.push(neighbor);
                }
            }
        }
    }

    /**
     * Regenerate walls with current density
     * @param {number} density - Wall density percentage
     */
    regenerateWithDensity(density) {
        // Reset to base state
        this.resetSearch();
        this.applyDensity(density);
    }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Grid;
}
