/**
 * Algorithm Library
 * A collection of pathfinding algorithms with a consistent interface
 * 
 * Each algorithm implements:
 * - run(): Execute algorithm and return result
 * - runGenerator(): Generator for step-by-step visualization
 */

// ============================================
// Algorithm Registry
// ============================================
const AlgorithmRegistry = {
    algorithms: {},
    
    register(name, algorithmClass, metadata = {}) {
        this.algorithms[name] = {
            class: algorithmClass,
            metadata: {
                name: metadata.name || name,
                description: metadata.description || '',
                complexity: metadata.complexity || 'Unknown',
                ...metadata
            }
        };
    },
    
    get(name) {
        return this.algorithms[name];
    },
    
    create(name, grid) {
        const algo = this.algorithms[name];
        if (!algo) {
            console.error(`Algorithm "${name}" not found`);
            return null;
        }
        return new algo.class(grid);
    },
    
    list() {
        return Object.keys(this.algorithms).map(key => ({
            id: key,
            ...this.algorithms[key].metadata
        }));
    }
};

// ============================================
// Base Algorithm Class
// ============================================
class PathfindingAlgorithm {
    constructor(grid) {
        this.grid = grid;
        this.visitedNodesInOrder = [];
        this.shortestPath = [];
        this.isComplete = false;
        this.foundPath = false;
    }
    
    reset() {
        this.visitedNodesInOrder = [];
        this.shortestPath = [];
        this.isComplete = false;
        this.foundPath = false;
        this.grid.resetSearch();
    }
    
    reconstructPath(endNode) {
        const path = [];
        let current = endNode;
        while (current !== null) {
            path.unshift(current);
            current = current.previousNode;
        }
        return path;
    }
    
    getStats() {
        return {
            nodesVisited: this.visitedNodesInOrder.length,
            pathLength: this.shortestPath.length,
            found: this.foundPath,
            isComplete: this.isComplete
        };
    }
    
    // To be implemented by subclasses
    run() { throw new Error('run() must be implemented'); }
    *runGenerator() { throw new Error('runGenerator() must be implemented'); }
}

// ============================================
// Dijkstra's Algorithm
// ============================================
class DijkstraAlgorithm extends PathfindingAlgorithm {
    *runGenerator() {
        this.reset();
        
        const startNode = this.grid.startNode;
        const endNode = this.grid.endNode;
        
        if (!startNode || !endNode) {
            yield { type: 'error', message: 'Start or end node not set' };
            return;
        }
        
        startNode.distance = 0;
        const pq = new PriorityQueue();
        pq.enqueue(startNode, 0);
        
        yield { type: 'init', node: startNode, message: 'Starting Dijkstra\'s algorithm' };
        
        while (!pq.isEmpty()) {
            const currentNode = pq.dequeue();
            
            if (currentNode.isVisited) continue;
            if (currentNode.isWall) continue;
            if (currentNode.distance === Infinity) {
                yield { type: 'trapped', message: 'No path exists!' };
                break;
            }
            
            yield { type: 'visiting', node: currentNode };
            
            currentNode.isVisited = true;
            this.visitedNodesInOrder.push(currentNode);
            
            yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };
            
            if (currentNode === endNode) {
                this.foundPath = true;
                yield { type: 'found', node: currentNode, message: 'Destination reached!' };
                break;
            }
            
            const neighbors = this.grid.getNeighbors(currentNode);
            for (const neighbor of neighbors) {
                if (!neighbor.isVisited && !neighbor.isWall) {
                    const newDistance = currentNode.distance + 1;
                    if (newDistance < neighbor.distance) {
                        neighbor.distance = newDistance;
                        neighbor.previousNode = currentNode;
                        pq.enqueue(neighbor, newDistance);
                        yield { type: 'update', node: neighbor, from: currentNode, newDistance };
                    }
                }
            }
        }
        
        yield* this.finalize(endNode);
    }
    
    *finalize(endNode) {
        if (this.foundPath) {
            this.shortestPath = this.reconstructPath(endNode);
            for (let i = 0; i < this.shortestPath.length; i++) {
                const node = this.shortestPath[i];
                node.isPath = true;
                yield { type: 'path', node, index: i, total: this.shortestPath.length };
            }
            yield { type: 'complete', found: true, pathLength: this.shortestPath.length, nodesVisited: this.visitedNodesInOrder.length };
        } else {
            yield { type: 'complete', found: false, nodesVisited: this.visitedNodesInOrder.length, message: 'No path found!' };
        }
        this.isComplete = true;
    }
    
    run() {
        for (const _ of this.runGenerator()) {}
        return this.getStats();
    }
}

// ============================================
// A* Algorithm
// ============================================
class AStarAlgorithm extends PathfindingAlgorithm {
    heuristic(node, endNode) {
        // Manhattan distance - admissible heuristic for grid
        return Math.abs(node.row - endNode.row) + Math.abs(node.col - endNode.col);
    }
    
    *runGenerator() {
        this.reset();
        
        const startNode = this.grid.startNode;
        const endNode = this.grid.endNode;
        
        if (!startNode || !endNode) {
            yield { type: 'error', message: 'Start or end node not set' };
            return;
        }
        
        startNode.distance = 0;
        startNode.fScore = this.heuristic(startNode, endNode);
        
        const pq = new PriorityQueue();
        pq.enqueue(startNode, startNode.fScore);
        
        yield { type: 'init', node: startNode, message: 'Starting A* algorithm with Manhattan heuristic' };
        
        while (!pq.isEmpty()) {
            const currentNode = pq.dequeue();
            
            if (currentNode.isVisited) continue;
            if (currentNode.isWall) continue;
            
            yield { type: 'visiting', node: currentNode };
            
            currentNode.isVisited = true;
            this.visitedNodesInOrder.push(currentNode);
            
            yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };
            
            if (currentNode === endNode) {
                this.foundPath = true;
                yield { type: 'found', node: currentNode, message: 'Destination reached!' };
                break;
            }
            
            const neighbors = this.grid.getNeighbors(currentNode);
            for (const neighbor of neighbors) {
                if (!neighbor.isVisited && !neighbor.isWall) {
                    const tentativeG = currentNode.distance + 1;
                    if (tentativeG < neighbor.distance) {
                        neighbor.distance = tentativeG;
                        neighbor.fScore = tentativeG + this.heuristic(neighbor, endNode);
                        neighbor.previousNode = currentNode;
                        pq.enqueue(neighbor, neighbor.fScore);
                        yield { type: 'update', node: neighbor, from: currentNode, newDistance: tentativeG };
                    }
                }
            }
        }
        
        yield* this.finalize(endNode);
    }
    
    *finalize(endNode) {
        if (this.foundPath) {
            this.shortestPath = this.reconstructPath(endNode);
            for (let i = 0; i < this.shortestPath.length; i++) {
                const node = this.shortestPath[i];
                node.isPath = true;
                yield { type: 'path', node, index: i, total: this.shortestPath.length };
            }
            yield { type: 'complete', found: true, pathLength: this.shortestPath.length, nodesVisited: this.visitedNodesInOrder.length };
        } else {
            yield { type: 'complete', found: false, nodesVisited: this.visitedNodesInOrder.length };
        }
        this.isComplete = true;
    }
    
    run() {
        for (const _ of this.runGenerator()) {}
        return this.getStats();
    }
}

// ============================================
// BFS (Breadth-First Search)
// ============================================
class BFSAlgorithm extends PathfindingAlgorithm {
    *runGenerator() {
        this.reset();
        
        const startNode = this.grid.startNode;
        const endNode = this.grid.endNode;
        
        if (!startNode || !endNode) {
            yield { type: 'error', message: 'Start or end node not set' };
            return;
        }
        
        const queue = [startNode];
        startNode.isVisited = true;
        startNode.distance = 0;
        
        yield { type: 'init', node: startNode, message: 'Starting BFS (optimal for unweighted graphs)' };
        
        while (queue.length > 0) {
            const currentNode = queue.shift();
            
            if (currentNode.isWall) continue;
            
            yield { type: 'visiting', node: currentNode };
            this.visitedNodesInOrder.push(currentNode);
            yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };
            
            if (currentNode === endNode) {
                this.foundPath = true;
                yield { type: 'found', node: currentNode, message: 'Destination reached!' };
                break;
            }
            
            const neighbors = this.grid.getNeighbors(currentNode);
            for (const neighbor of neighbors) {
                if (!neighbor.isVisited && !neighbor.isWall) {
                    neighbor.isVisited = true;
                    neighbor.distance = currentNode.distance + 1;
                    neighbor.previousNode = currentNode;
                    queue.push(neighbor);
                    yield { type: 'update', node: neighbor, from: currentNode };
                }
            }
        }
        
        yield* this.finalize(endNode);
    }
    
    *finalize(endNode) {
        if (this.foundPath) {
            this.shortestPath = this.reconstructPath(endNode);
            for (let i = 0; i < this.shortestPath.length; i++) {
                const node = this.shortestPath[i];
                node.isPath = true;
                yield { type: 'path', node, index: i, total: this.shortestPath.length };
            }
            yield { type: 'complete', found: true, pathLength: this.shortestPath.length, nodesVisited: this.visitedNodesInOrder.length };
        } else {
            yield { type: 'complete', found: false, nodesVisited: this.visitedNodesInOrder.length };
        }
        this.isComplete = true;
    }
    
    run() {
        for (const _ of this.runGenerator()) {}
        return this.getStats();
    }
}

// ============================================
// Bidirectional Dijkstra
// ============================================
class BidirectionalDijkstraAlgorithm extends PathfindingAlgorithm {
    *runGenerator() {
        this.reset();
        
        const startNode = this.grid.startNode;
        const endNode = this.grid.endNode;
        
        if (!startNode || !endNode) {
            yield { type: 'error', message: 'Start or end node not set' };
            return;
        }
        
        // Forward search from start
        const forwardPQ = new PriorityQueue();
        const forwardVisited = new Set();
        const forwardDist = new Map();
        const forwardPrev = new Map();
        
        // Backward search from end
        const backwardPQ = new PriorityQueue();
        const backwardVisited = new Set();
        const backwardDist = new Map();
        const backwardPrev = new Map();
        
        const getKey = (node) => `${node.row},${node.col}`;
        
        forwardDist.set(getKey(startNode), 0);
        backwardDist.set(getKey(endNode), 0);
        
        forwardPQ.enqueue(startNode, 0);
        backwardPQ.enqueue(endNode, 0);
        
        let meetingNode = null;
        let bestPath = Infinity;
        
        yield { type: 'init', node: startNode, message: 'Starting Bidirectional Dijkstra' };
        
        while (!forwardPQ.isEmpty() && !backwardPQ.isEmpty()) {
            // Expand forward
            if (!forwardPQ.isEmpty()) {
                const current = forwardPQ.dequeue();
                const currentKey = getKey(current);
                
                if (!forwardVisited.has(currentKey) && !current.isWall) {
                    forwardVisited.add(currentKey);
                    current.isVisited = true;
                    this.visitedNodesInOrder.push(current);
                    
                    yield { type: 'visiting', node: current };
                    yield { type: 'visited', node: current, count: this.visitedNodesInOrder.length };
                    
                    // Check if backward search visited this
                    if (backwardVisited.has(currentKey)) {
                        const totalDist = forwardDist.get(currentKey) + backwardDist.get(currentKey);
                        if (totalDist < bestPath) {
                            bestPath = totalDist;
                            meetingNode = current;
                        }
                    }
                    
                    const neighbors = this.grid.getNeighbors(current);
                    for (const neighbor of neighbors) {
                        const neighborKey = getKey(neighbor);
                        if (!forwardVisited.has(neighborKey) && !neighbor.isWall) {
                            const newDist = (forwardDist.get(currentKey) || Infinity) + 1;
                            if (newDist < (forwardDist.get(neighborKey) || Infinity)) {
                                forwardDist.set(neighborKey, newDist);
                                forwardPrev.set(neighborKey, current);
                                forwardPQ.enqueue(neighbor, newDist);
                            }
                        }
                    }
                }
            }
            
            // Expand backward
            if (!backwardPQ.isEmpty()) {
                const current = backwardPQ.dequeue();
                const currentKey = getKey(current);
                
                if (!backwardVisited.has(currentKey) && !current.isWall) {
                    backwardVisited.add(currentKey);
                    if (!current.isVisited) {
                        current.isVisited = true;
                        this.visitedNodesInOrder.push(current);
                        yield { type: 'visiting', node: current };
                        yield { type: 'visited', node: current, count: this.visitedNodesInOrder.length };
                    }
                    
                    // Check if forward search visited this
                    if (forwardVisited.has(currentKey)) {
                        const totalDist = forwardDist.get(currentKey) + backwardDist.get(currentKey);
                        if (totalDist < bestPath) {
                            bestPath = totalDist;
                            meetingNode = current;
                        }
                    }
                    
                    const neighbors = this.grid.getNeighbors(current);
                    for (const neighbor of neighbors) {
                        const neighborKey = getKey(neighbor);
                        if (!backwardVisited.has(neighborKey) && !neighbor.isWall) {
                            const newDist = (backwardDist.get(currentKey) || Infinity) + 1;
                            if (newDist < (backwardDist.get(neighborKey) || Infinity)) {
                                backwardDist.set(neighborKey, newDist);
                                backwardPrev.set(neighborKey, current);
                                backwardPQ.enqueue(neighbor, newDist);
                            }
                        }
                    }
                }
            }
            
            // Early termination check
            if (meetingNode && bestPath < Infinity) {
                const forwardMin = forwardPQ.isEmpty() ? Infinity : forwardDist.get(getKey(forwardPQ.heap[0]?.element)) || Infinity;
                const backwardMin = backwardPQ.isEmpty() ? Infinity : backwardDist.get(getKey(backwardPQ.heap[0]?.element)) || Infinity;
                if (forwardMin + backwardMin >= bestPath) {
                    break;
                }
            }
        }
        
        if (meetingNode) {
            this.foundPath = true;
            yield { type: 'found', node: meetingNode, message: 'Paths met!' };
            
            // Reconstruct path
            const forwardPath = [];
            let node = meetingNode;
            while (node) {
                forwardPath.unshift(node);
                node = forwardPrev.get(getKey(node));
            }
            
            const backwardPath = [];
            node = backwardPrev.get(getKey(meetingNode));
            while (node) {
                backwardPath.push(node);
                node = backwardPrev.get(getKey(node));
            }
            
            this.shortestPath = [...forwardPath, ...backwardPath];
            
            for (let i = 0; i < this.shortestPath.length; i++) {
                const n = this.shortestPath[i];
                n.isPath = true;
                yield { type: 'path', node: n, index: i, total: this.shortestPath.length };
            }
            
            yield { type: 'complete', found: true, pathLength: this.shortestPath.length, nodesVisited: this.visitedNodesInOrder.length };
        } else {
            yield { type: 'complete', found: false, nodesVisited: this.visitedNodesInOrder.length, message: 'No path found!' };
        }
        
        this.isComplete = true;
    }
    
    run() {
        for (const _ of this.runGenerator()) {}
        return this.getStats();
    }
}

// ============================================
// Greedy Best-First Search
// ============================================
class GreedyBestFirstAlgorithm extends PathfindingAlgorithm {
    heuristic(node, endNode) {
        return Math.abs(node.row - endNode.row) + Math.abs(node.col - endNode.col);
    }
    
    *runGenerator() {
        this.reset();
        
        const startNode = this.grid.startNode;
        const endNode = this.grid.endNode;
        
        if (!startNode || !endNode) {
            yield { type: 'error', message: 'Start or end node not set' };
            return;
        }
        
        const pq = new PriorityQueue();
        pq.enqueue(startNode, this.heuristic(startNode, endNode));
        startNode.distance = 0;
        
        yield { type: 'init', node: startNode, message: 'Starting Greedy Best-First (fast but not optimal)' };
        
        while (!pq.isEmpty()) {
            const currentNode = pq.dequeue();
            
            if (currentNode.isVisited) continue;
            if (currentNode.isWall) continue;
            
            yield { type: 'visiting', node: currentNode };
            
            currentNode.isVisited = true;
            this.visitedNodesInOrder.push(currentNode);
            
            yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };
            
            if (currentNode === endNode) {
                this.foundPath = true;
                yield { type: 'found', node: currentNode, message: 'Destination reached!' };
                break;
            }
            
            const neighbors = this.grid.getNeighbors(currentNode);
            for (const neighbor of neighbors) {
                if (!neighbor.isVisited && !neighbor.isWall) {
                    neighbor.previousNode = currentNode;
                    neighbor.distance = currentNode.distance + 1;
                    // Only use heuristic, ignore actual distance (greedy)
                    pq.enqueue(neighbor, this.heuristic(neighbor, endNode));
                    yield { type: 'update', node: neighbor, from: currentNode };
                }
            }
        }
        
        yield* this.finalize(endNode);
    }
    
    *finalize(endNode) {
        if (this.foundPath) {
            this.shortestPath = this.reconstructPath(endNode);
            for (let i = 0; i < this.shortestPath.length; i++) {
                const node = this.shortestPath[i];
                node.isPath = true;
                yield { type: 'path', node, index: i, total: this.shortestPath.length };
            }
            yield { type: 'complete', found: true, pathLength: this.shortestPath.length, nodesVisited: this.visitedNodesInOrder.length };
        } else {
            yield { type: 'complete', found: false, nodesVisited: this.visitedNodesInOrder.length };
        }
        this.isComplete = true;
    }
    
    run() {
        for (const _ of this.runGenerator()) {}
        return this.getStats();
    }
}

// ============================================
// Fast Dijkstra (Bucket-based / Delta-Stepping inspired)
// Based on recent optimizations for sparse graphs
// ============================================
class FastDijkstraAlgorithm extends PathfindingAlgorithm {
    *runGenerator() {
        this.reset();
        
        const startNode = this.grid.startNode;
        const endNode = this.grid.endNode;
        
        if (!startNode || !endNode) {
            yield { type: 'error', message: 'Start or end node not set' };
            return;
        }
        
        // Delta-stepping inspired: use buckets for distances
        // For unit weights, this becomes very efficient
        const delta = 1; // Bucket width (1 for unit weights)
        const buckets = new Map(); // distance -> array of nodes
        
        const addToBucket = (node, dist) => {
            const bucketId = Math.floor(dist / delta);
            if (!buckets.has(bucketId)) {
                buckets.set(bucketId, []);
            }
            buckets.get(bucketId).push(node);
        };
        
        startNode.distance = 0;
        addToBucket(startNode, 0);
        
        let currentBucket = 0;
        
        yield { type: 'init', node: startNode, message: 'Starting Fast Dijkstra (bucket-based optimization)' };
        
        while (buckets.size > 0) {
            // Find smallest non-empty bucket
            while (!buckets.has(currentBucket) || buckets.get(currentBucket).length === 0) {
                buckets.delete(currentBucket);
                currentBucket++;
                if (currentBucket > this.grid.rows * this.grid.cols) break;
            }
            
            if (!buckets.has(currentBucket)) break;
            
            const bucket = buckets.get(currentBucket);
            
            // Process all nodes in current bucket (light edges)
            while (bucket.length > 0) {
                const currentNode = bucket.shift();
                
                if (currentNode.isVisited) continue;
                if (currentNode.isWall) continue;
                if (currentNode.distance > currentBucket * delta) continue;
                
                yield { type: 'visiting', node: currentNode };
                
                currentNode.isVisited = true;
                this.visitedNodesInOrder.push(currentNode);
                
                yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };
                
                if (currentNode === endNode) {
                    this.foundPath = true;
                    yield { type: 'found', node: currentNode, message: 'Destination reached!' };
                    buckets.clear();
                    break;
                }
                
                // Relax edges
                const neighbors = this.grid.getNeighbors(currentNode);
                for (const neighbor of neighbors) {
                    if (!neighbor.isVisited && !neighbor.isWall) {
                        const newDist = currentNode.distance + 1;
                        if (newDist < neighbor.distance) {
                            neighbor.distance = newDist;
                            neighbor.previousNode = currentNode;
                            addToBucket(neighbor, newDist);
                            yield { type: 'update', node: neighbor, from: currentNode, newDistance: newDist };
                        }
                    }
                }
            }
            
            if (bucket.length === 0) {
                buckets.delete(currentBucket);
            }
        }
        
        yield* this.finalize(endNode);
    }
    
    *finalize(endNode) {
        if (this.foundPath) {
            this.shortestPath = this.reconstructPath(endNode);
            for (let i = 0; i < this.shortestPath.length; i++) {
                const node = this.shortestPath[i];
                node.isPath = true;
                yield { type: 'path', node, index: i, total: this.shortestPath.length };
            }
            yield { type: 'complete', found: true, pathLength: this.shortestPath.length, nodesVisited: this.visitedNodesInOrder.length };
        } else {
            yield { type: 'complete', found: false, nodesVisited: this.visitedNodesInOrder.length, message: 'No path found!' };
        }
        this.isComplete = true;
    }
    
    run() {
        for (const _ of this.runGenerator()) {}
        return this.getStats();
    }
}

// ============================================
// Multi-Source BFS
// Multiple sources for exploration, but path is always START -> END
// ============================================
class MultiSourceBFSAlgorithm extends PathfindingAlgorithm {
    constructor(grid) {
        super(grid);
        this.sources = [];
        this.numExtraSources = 3; // Additional random sources besides the start
    }
    
    generateSources() {
        this.sources = [this.grid.startNode];
        
        // Add random source points
        for (let i = 0; i < this.numExtraSources; i++) {
            const pos = this.grid.getRandomValidPosition();
            if (pos) {
                const node = this.grid.getNode(pos.row, pos.col);
                if (node && !node.isWall && !node.isEnd && !this.sources.includes(node)) {
                    this.sources.push(node);
                    node.isSource = true; // Mark as additional source
                }
            }
        }
    }
    
    /**
     * Find the TRUE shortest path from start to end using BFS
     * This ignores multi-source state and finds the actual optimal path
     */
    findPathFromStart(endNode) {
        const startNode = this.grid.startNode;
        if (!startNode || !endNode) return [];
        
        const visited = new Set();
        const parent = new Map();
        const queue = [startNode];
        const getKey = (n) => `${n.row},${n.col}`;
        
        visited.add(getKey(startNode));
        
        while (queue.length > 0) {
            const current = queue.shift();
            
            if (current === endNode) {
                // Reconstruct path
                const path = [];
                let node = endNode;
                while (node) {
                    path.unshift(node);
                    const key = getKey(node);
                    const parentKey = parent.get(key);
                    if (parentKey) {
                        const [r, c] = parentKey.split(',').map(Number);
                        node = this.grid.getNode(r, c);
                    } else {
                        node = null;
                    }
                }
                return path;
            }
            
            const neighbors = this.grid.getNeighbors(current);
            for (const neighbor of neighbors) {
                const key = getKey(neighbor);
                // Traverse through ANY non-wall node (not just visited ones)
                // This finds the TRUE shortest path, not path through multi-source exploration
                if (!visited.has(key) && !neighbor.isWall) {
                    visited.add(key);
                    parent.set(key, getKey(current));
                    queue.push(neighbor);
                }
            }
        }
        
        return [];
    }
    
    *runGenerator() {
        this.reset();
        
        const startNode = this.grid.startNode;
        const endNode = this.grid.endNode;
        if (!startNode || !endNode) {
            yield { type: 'error', message: 'Start or end node not set' };
            return;
        }
        
        // Generate multiple source points
        this.generateSources();
        
        yield { 
            type: 'init', 
            node: startNode, 
            message: `Multi-Source BFS with ${this.sources.length} sources` 
        };
        
        // Initialize all sources with distance 0
        const queue = [];
        for (const source of this.sources) {
            source.distance = 0;
            source.isVisited = true;
            source.sourceId = this.sources.indexOf(source);
            queue.push(source);
        }
        
        let foundBySourceId = null;
        
        while (queue.length > 0) {
            const currentNode = queue.shift();
            
            if (currentNode.isWall) continue;
            
            yield { type: 'visiting', node: currentNode };
            this.visitedNodesInOrder.push(currentNode);
            yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };
            
            if (currentNode === endNode) {
                foundBySourceId = currentNode.sourceId;
                yield { 
                    type: 'found', 
                    node: currentNode, 
                    message: `Found! Tracing path from original start...` 
                };
                break;
            }
            
            const neighbors = this.grid.getNeighbors(currentNode);
            for (const neighbor of neighbors) {
                if (!neighbor.isVisited && !neighbor.isWall) {
                    neighbor.isVisited = true;
                    neighbor.distance = currentNode.distance + 1;
                    neighbor.previousNode = currentNode;
                    neighbor.sourceId = currentNode.sourceId;
                    queue.push(neighbor);
                }
            }
        }
        
        // Find path from original START to END
        if (foundBySourceId !== null) {
            this.shortestPath = this.findPathFromStart(endNode);
            
            if (this.shortestPath.length > 0) {
                this.foundPath = true;
                
                for (let i = 0; i < this.shortestPath.length; i++) {
                    const node = this.shortestPath[i];
                    node.isPath = true;
                    yield { type: 'path', node, index: i, total: this.shortestPath.length };
                }
                
                yield { 
                    type: 'complete', 
                    found: true, 
                    pathLength: this.shortestPath.length, 
                    nodesVisited: this.visitedNodesInOrder.length 
                };
            } else {
                yield { 
                    type: 'complete', 
                    found: false, 
                    nodesVisited: this.visitedNodesInOrder.length,
                    message: `End found by source #${foundBySourceId + 1}, but not reachable from original start`
                };
            }
        } else {
            yield { 
                type: 'complete', 
                found: false, 
                nodesVisited: this.visitedNodesInOrder.length 
            };
        }
        
        // Clean up source markers
        for (const source of this.sources) {
            if (source !== startNode) {
                source.isSource = false;
            }
        }
        
        this.isComplete = true;
    }
    
    run() {
        for (const _ of this.runGenerator()) {}
        return this.getStats();
    }
}

// ============================================
// Bounded Multi-Source Dijkstra
// Multiple sources with a maximum distance bound
// Exploration uses multiple sources, but path is always START -> END
// ============================================
class BoundedMultiSourceDijkstraAlgorithm extends PathfindingAlgorithm {
    constructor(grid) {
        super(grid);
        this.sources = [];
        this.numExtraSources = 4;
        this.distanceBound = 25; // Maximum distance to explore
    }
    
    generateSources() {
        this.sources = [this.grid.startNode];
        
        // Distribute sources across the grid
        const positions = [
            { row: 2, col: 2 },
            { row: 2, col: this.grid.cols - 3 },
            { row: this.grid.rows - 3, col: 2 },
            { row: this.grid.rows - 3, col: this.grid.cols - 3 },
            { row: Math.floor(this.grid.rows / 2), col: Math.floor(this.grid.cols / 2) }
        ];
        
        for (const pos of positions) {
            const node = this.grid.getNode(pos.row, pos.col);
            if (node && !node.isWall && !node.isStart && !node.isEnd) {
                this.sources.push(node);
                node.isSource = true;
            }
            if (this.sources.length >= this.numExtraSources + 1) break;
        }
    }
    
    /**
     * Find the TRUE shortest path from start to end using BFS
     * This ignores multi-source exploration state and finds the actual optimal path
     */
    findPathFromStart(endNode) {
        const startNode = this.grid.startNode;
        if (!startNode || !endNode) return [];
        
        // BFS from start through ANY non-wall node
        const visited = new Set();
        const parent = new Map();
        const queue = [startNode];
        const getKey = (n) => `${n.row},${n.col}`;
        
        visited.add(getKey(startNode));
        
        while (queue.length > 0) {
            const current = queue.shift();
            
            if (current === endNode) {
                // Reconstruct path
                const path = [];
                let node = endNode;
                while (node) {
                    path.unshift(node);
                    const key = getKey(node);
                    const parentKey = parent.get(key);
                    if (parentKey) {
                        const [r, c] = parentKey.split(',').map(Number);
                        node = this.grid.getNode(r, c);
                    } else {
                        node = null;
                    }
                }
                return path;
            }
            
            const neighbors = this.grid.getNeighbors(current);
            for (const neighbor of neighbors) {
                const key = getKey(neighbor);
                // Traverse through ANY non-wall node (not just multi-source visited ones)
                // This finds the TRUE shortest path
                if (!visited.has(key) && !neighbor.isWall) {
                    visited.add(key);
                    parent.set(key, getKey(current));
                    queue.push(neighbor);
                }
            }
        }
        
        return [];
    }
    
    *runGenerator() {
        this.reset();
        
        const startNode = this.grid.startNode;
        const endNode = this.grid.endNode;
        if (!startNode || !endNode) {
            yield { type: 'error', message: 'Start or end node not set' };
            return;
        }
        
        // Calculate dynamic bound based on grid size
        this.distanceBound = Math.floor((this.grid.rows + this.grid.cols) / 2);
        
        // Generate multiple source points
        this.generateSources();
        
        yield { 
            type: 'init', 
            node: startNode, 
            message: `Bounded Multi-Source (${this.sources.length} sources, max dist: ${this.distanceBound})` 
        };
        
        const pq = new PriorityQueue();
        
        // Initialize all sources
        for (let i = 0; i < this.sources.length; i++) {
            const source = this.sources[i];
            source.distance = 0;
            source.sourceId = i;
            pq.enqueue(source, 0);
        }
        
        let foundBySourceId = null;
        
        while (!pq.isEmpty()) {
            const currentNode = pq.dequeue();
            
            if (currentNode.isVisited) continue;
            if (currentNode.isWall) continue;
            
            // BOUNDED: Stop if we exceed the distance limit
            if (currentNode.distance > this.distanceBound) {
                yield { 
                    type: 'bounded', 
                    node: currentNode, 
                    message: `Reached bound at distance ${this.distanceBound}` 
                };
                continue;
            }
            
            yield { type: 'visiting', node: currentNode };
            
            currentNode.isVisited = true;
            this.visitedNodesInOrder.push(currentNode);
            
            yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };
            
            if (currentNode === endNode) {
                foundBySourceId = currentNode.sourceId;
                yield { 
                    type: 'found', 
                    node: currentNode, 
                    message: `Found! Now tracing path from original start...` 
                };
                // Don't break - continue exploring to ensure we have full coverage
                // for path reconstruction. Actually we can break since we just need
                // to find path through visited nodes
                break;
            }
            
            const neighbors = this.grid.getNeighbors(currentNode);
            for (const neighbor of neighbors) {
                if (!neighbor.isVisited && !neighbor.isWall) {
                    const newDist = currentNode.distance + 1;
                    
                    // Only add if within bound
                    if (newDist <= this.distanceBound && newDist < neighbor.distance) {
                        neighbor.distance = newDist;
                        neighbor.previousNode = currentNode;
                        neighbor.sourceId = currentNode.sourceId;
                        pq.enqueue(neighbor, newDist);
                    }
                }
            }
        }
        
        // Check if end was reached AND if original start can reach end
        // We need to find path from original start to end
        if (foundBySourceId !== null) {
            // Find path from original START to END (not from whichever source found it)
            this.shortestPath = this.findPathFromStart(endNode);
            
            if (this.shortestPath.length > 0) {
                this.foundPath = true;
                
                // Animate the path from start to end
                for (let i = 0; i < this.shortestPath.length; i++) {
                    const node = this.shortestPath[i];
                    node.isPath = true;
                    yield { type: 'path', node, index: i, total: this.shortestPath.length };
                }
                
                yield { 
                    type: 'complete', 
                    found: true, 
                    pathLength: this.shortestPath.length, 
                    nodesVisited: this.visitedNodesInOrder.length,
                    message: `Path from start to end: ${this.shortestPath.length} steps`
                };
            } else {
                // End was found by another source, but original start can't reach it
                yield { 
                    type: 'complete', 
                    found: false, 
                    nodesVisited: this.visitedNodesInOrder.length,
                    message: `End reachable from source #${foundBySourceId + 1}, but not from original start within bounds`
                };
            }
        } else {
            yield { 
                type: 'complete', 
                found: false, 
                nodesVisited: this.visitedNodesInOrder.length,
                message: `Target not reachable within ${this.distanceBound} steps from any source`
            };
        }
        
        // Clean up source markers
        for (const source of this.sources) {
            if (source !== startNode) {
                source.isSource = false;
            }
        }
        
        this.isComplete = true;
    }
    
    run() {
        for (const _ of this.runGenerator()) {}
        return this.getStats();
    }
}

// ============================================
// Register All Algorithms
// ============================================
AlgorithmRegistry.register('dijkstra', DijkstraAlgorithm, {
    name: "Dijkstra's Algorithm",
    description: 'Classic shortest path algorithm. Guarantees optimal path.',
    complexity: 'O((V + E) log V)',
    optimal: true
});

AlgorithmRegistry.register('astar', AStarAlgorithm, {
    name: 'A* (A-Star)',
    description: 'Dijkstra with heuristic guidance. Faster in practice.',
    complexity: 'O((V + E) log V)',
    optimal: true
});

AlgorithmRegistry.register('bfs', BFSAlgorithm, {
    name: 'Breadth-First Search',
    description: 'Optimal for unweighted graphs. Simple and fast.',
    complexity: 'O(V + E)',
    optimal: true
});

AlgorithmRegistry.register('bidirectional', BidirectionalDijkstraAlgorithm, {
    name: 'Bidirectional Dijkstra',
    description: 'Searches from both ends. Can be 2x faster.',
    complexity: 'O((V + E) log V)',
    optimal: true
});

AlgorithmRegistry.register('greedy', GreedyBestFirstAlgorithm, {
    name: 'Greedy Best-First',
    description: 'Uses only heuristic. Very fast but NOT optimal.',
    complexity: 'O((V + E) log V)',
    optimal: false
});

AlgorithmRegistry.register('fastDijkstra', FastDijkstraAlgorithm, {
    name: 'Fast Dijkstra (Bucket-based)',
    description: 'Delta-stepping optimization. Efficient for sparse graphs with small integer weights.',
    complexity: 'O(V + E) for unit weights',
    optimal: true
});

AlgorithmRegistry.register('multiSourceBFS', MultiSourceBFSAlgorithm, {
    name: 'Multi-Source BFS',
    description: 'Multiple starting points race to find the target. Shows Voronoi-like expansion.',
    complexity: 'O(V + E)',
    optimal: true,
    multiSource: true
});

AlgorithmRegistry.register('boundedMultiSource', BoundedMultiSourceDijkstraAlgorithm, {
    name: 'Bounded Multi-Source Dijkstra',
    description: 'Multiple sources with distance limit. Answers "reachable within K steps" queries.',
    complexity: 'O(V + E) bounded',
    optimal: true,
    multiSource: true,
    bounded: true
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AlgorithmRegistry, PathfindingAlgorithm };
}
