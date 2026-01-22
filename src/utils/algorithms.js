/**
 * Algorithm Library
 * A collection of pathfinding algorithms with a consistent interface
 */
import { PriorityQueue } from './priorityQueue';
import { getNeighbors, getRandomValidPosition } from './gridUtils';

// ============================================
// Base Algorithm Class
// ============================================
class PathfindingAlgorithm {
  constructor(grid, startNode, endNode) {
    this.grid = grid;
    this.startNode = startNode;
    this.endNode = endNode;
    this.visitedNodesInOrder = [];
    this.shortestPath = [];
    this.isComplete = false;
    this.foundPath = false;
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
}

// ============================================
// Dijkstra's Algorithm
// ============================================
class DijkstraAlgorithm extends PathfindingAlgorithm {
  *runGenerator() {
    const startNode = this.startNode;
    const endNode = this.endNode;

    if (!startNode || !endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    // Clone grid for algorithm state
    const gridState = this.grid.map(row => row.map(node => ({
      ...node,
      distance: Infinity,
      previousNode: null,
      isVisited: false
    })));

    const start = gridState[startNode.row][startNode.col];
    const end = gridState[endNode.row][endNode.col];

    start.distance = 0;
    const pq = new PriorityQueue();
    pq.enqueue(start, 0);

    yield { type: 'init', node: start, message: "Starting Dijkstra's algorithm" };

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

      if (currentNode.row === end.row && currentNode.col === end.col) {
        this.foundPath = true;
        yield { type: 'found', node: currentNode, message: 'Destination reached!' };
        break;
      }

      const neighbors = getNeighbors(gridState, currentNode);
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

    yield* this.finalize(gridState[endNode.row][endNode.col]);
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
    for (const _ of this.runGenerator()) { }
    return this.getStats();
  }
}

// ============================================
// A* Algorithm
// ============================================
class AStarAlgorithm extends PathfindingAlgorithm {
  heuristic(node, endNode) {
    return Math.abs(node.row - endNode.row) + Math.abs(node.col - endNode.col);
  }

  *runGenerator() {
    const startNode = this.startNode;
    const endNode = this.endNode;

    if (!startNode || !endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    const gridState = this.grid.map(row => row.map(node => ({
      ...node,
      distance: Infinity,
      fScore: Infinity,
      previousNode: null,
      isVisited: false
    })));

    const start = gridState[startNode.row][startNode.col];
    const end = gridState[endNode.row][endNode.col];

    start.distance = 0;
    start.fScore = this.heuristic(start, end);

    const pq = new PriorityQueue();
    pq.enqueue(start, start.fScore);

    yield { type: 'init', node: start, message: 'Starting A* algorithm with Manhattan heuristic' };

    while (!pq.isEmpty()) {
      const currentNode = pq.dequeue();

      if (currentNode.isVisited) continue;
      if (currentNode.isWall) continue;

      yield { type: 'visiting', node: currentNode };

      currentNode.isVisited = true;
      this.visitedNodesInOrder.push(currentNode);

      yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };

      if (currentNode.row === end.row && currentNode.col === end.col) {
        this.foundPath = true;
        yield { type: 'found', node: currentNode, message: 'Destination reached!' };
        break;
      }

      const neighbors = getNeighbors(gridState, currentNode);
      for (const neighbor of neighbors) {
        if (!neighbor.isVisited && !neighbor.isWall) {
          const tentativeG = currentNode.distance + 1;
          if (tentativeG < neighbor.distance) {
            neighbor.distance = tentativeG;
            neighbor.fScore = tentativeG + this.heuristic(neighbor, end);
            neighbor.previousNode = currentNode;
            pq.enqueue(neighbor, neighbor.fScore);
            yield { type: 'update', node: neighbor, from: currentNode, newDistance: tentativeG };
          }
        }
      }
    }

    yield* this.finalize(gridState[endNode.row][endNode.col]);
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
    for (const _ of this.runGenerator()) { }
    return this.getStats();
  }
}

// ============================================
// BFS (Breadth-First Search)
// ============================================
class BFSAlgorithm extends PathfindingAlgorithm {
  *runGenerator() {
    const startNode = this.startNode;
    const endNode = this.endNode;

    if (!startNode || !endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    const gridState = this.grid.map(row => row.map(node => ({
      ...node,
      distance: Infinity,
      previousNode: null,
      isVisited: false
    })));

    const start = gridState[startNode.row][startNode.col];
    const end = gridState[endNode.row][endNode.col];

    const queue = [start];
    start.isVisited = true;
    start.distance = 0;

    yield { type: 'init', node: start, message: 'Starting BFS (optimal for unweighted graphs)' };

    while (queue.length > 0) {
      const currentNode = queue.shift();

      if (currentNode.isWall) continue;

      yield { type: 'visiting', node: currentNode };
      this.visitedNodesInOrder.push(currentNode);
      yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };

      if (currentNode.row === end.row && currentNode.col === end.col) {
        this.foundPath = true;
        yield { type: 'found', node: currentNode, message: 'Destination reached!' };
        break;
      }

      const neighbors = getNeighbors(gridState, currentNode);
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

    yield* this.finalize(gridState[endNode.row][endNode.col]);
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
    for (const _ of this.runGenerator()) { }
    return this.getStats();
  }
}

// ============================================
// Bidirectional Dijkstra
// ============================================
class BidirectionalDijkstraAlgorithm extends PathfindingAlgorithm {
  *runGenerator() {
    const startNode = this.startNode;
    const endNode = this.endNode;

    if (!startNode || !endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    const gridState = this.grid.map(row => row.map(node => ({
      ...node,
      isVisited: false
    })));

    const forwardPQ = new PriorityQueue();
    const forwardVisited = new Set();
    const forwardDist = new Map();
    const forwardPrev = new Map();

    const backwardPQ = new PriorityQueue();
    const backwardVisited = new Set();
    const backwardDist = new Map();
    const backwardPrev = new Map();

    const getKey = (node) => `${node.row},${node.col}`;

    const start = gridState[startNode.row][startNode.col];
    const end = gridState[endNode.row][endNode.col];

    forwardDist.set(getKey(start), 0);
    backwardDist.set(getKey(end), 0);

    forwardPQ.enqueue(start, 0);
    backwardPQ.enqueue(end, 0);

    let meetingNode = null;
    let bestPath = Infinity;

    yield { type: 'init', node: start, message: 'Starting Bidirectional Dijkstra' };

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

          if (backwardVisited.has(currentKey)) {
            const totalDist = forwardDist.get(currentKey) + backwardDist.get(currentKey);
            if (totalDist < bestPath) {
              bestPath = totalDist;
              meetingNode = current;
            }
          }

          const neighbors = getNeighbors(gridState, current);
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

          if (forwardVisited.has(currentKey)) {
            const totalDist = forwardDist.get(currentKey) + backwardDist.get(currentKey);
            if (totalDist < bestPath) {
              bestPath = totalDist;
              meetingNode = current;
            }
          }

          const neighbors = getNeighbors(gridState, current);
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
    for (const _ of this.runGenerator()) { }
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
    const startNode = this.startNode;
    const endNode = this.endNode;

    if (!startNode || !endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    const gridState = this.grid.map(row => row.map(node => ({
      ...node,
      distance: Infinity,
      previousNode: null,
      isVisited: false
    })));

    const start = gridState[startNode.row][startNode.col];
    const end = gridState[endNode.row][endNode.col];

    const pq = new PriorityQueue();
    pq.enqueue(start, this.heuristic(start, end));
    start.distance = 0;

    yield { type: 'init', node: start, message: 'Starting Greedy Best-First (fast but not optimal)' };

    while (!pq.isEmpty()) {
      const currentNode = pq.dequeue();

      if (currentNode.isVisited) continue;
      if (currentNode.isWall) continue;

      yield { type: 'visiting', node: currentNode };

      currentNode.isVisited = true;
      this.visitedNodesInOrder.push(currentNode);

      yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };

      if (currentNode.row === end.row && currentNode.col === end.col) {
        this.foundPath = true;
        yield { type: 'found', node: currentNode, message: 'Destination reached!' };
        break;
      }

      const neighbors = getNeighbors(gridState, currentNode);
      for (const neighbor of neighbors) {
        if (!neighbor.isVisited && !neighbor.isWall) {
          neighbor.previousNode = currentNode;
          neighbor.distance = currentNode.distance + 1;
          pq.enqueue(neighbor, this.heuristic(neighbor, end));
          yield { type: 'update', node: neighbor, from: currentNode };
        }
      }
    }

    yield* this.finalize(gridState[endNode.row][endNode.col]);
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
    for (const _ of this.runGenerator()) { }
    return this.getStats();
  }
}

// ============================================
// Fast Dijkstra (Bucket-based)
// ============================================
class FastDijkstraAlgorithm extends PathfindingAlgorithm {
  *runGenerator() {
    const startNode = this.startNode;
    const endNode = this.endNode;

    if (!startNode || !endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    const gridState = this.grid.map(row => row.map(node => ({
      ...node,
      distance: Infinity,
      previousNode: null,
      isVisited: false
    })));

    const start = gridState[startNode.row][startNode.col];
    const end = gridState[endNode.row][endNode.col];

    const delta = 1;
    const buckets = new Map();

    const addToBucket = (node, dist) => {
      const bucketId = Math.floor(dist / delta);
      if (!buckets.has(bucketId)) {
        buckets.set(bucketId, []);
      }
      buckets.get(bucketId).push(node);
    };

    start.distance = 0;
    addToBucket(start, 0);

    let currentBucket = 0;

    yield { type: 'init', node: start, message: 'Starting Fast Dijkstra (bucket-based optimization)' };

    while (buckets.size > 0) {
      while (!buckets.has(currentBucket) || buckets.get(currentBucket).length === 0) {
        buckets.delete(currentBucket);
        currentBucket++;
        if (currentBucket > this.grid.length * this.grid[0].length) break;
      }

      if (!buckets.has(currentBucket)) break;

      const bucket = buckets.get(currentBucket);

      while (bucket.length > 0) {
        const currentNode = bucket.shift();

        if (currentNode.isVisited) continue;
        if (currentNode.isWall) continue;
        if (currentNode.distance > currentBucket * delta) continue;

        yield { type: 'visiting', node: currentNode };

        currentNode.isVisited = true;
        this.visitedNodesInOrder.push(currentNode);

        yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };

        if (currentNode.row === end.row && currentNode.col === end.col) {
          this.foundPath = true;
          yield { type: 'found', node: currentNode, message: 'Destination reached!' };
          buckets.clear();
          break;
        }

        const neighbors = getNeighbors(gridState, currentNode);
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

    yield* this.finalize(gridState[endNode.row][endNode.col]);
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
    for (const _ of this.runGenerator()) { }
    return this.getStats();
  }
}

// ============================================
// Multi-Source BFS
// ============================================
class MultiSourceBFSAlgorithm extends PathfindingAlgorithm {
  constructor(grid, startNode, endNode) {
    super(grid, startNode, endNode);
    this.sources = [];
    this.numExtraSources = 3;
  }

  generateSources(gridState) {
    const start = gridState[this.startNode.row][this.startNode.col];
    this.sources = [start];

    for (let i = 0; i < this.numExtraSources; i++) {
      const pos = getRandomValidPosition(gridState);
      if (pos) {
        const node = gridState[pos.row][pos.col];
        if (node && !node.isWall && !node.isEnd && !this.sources.includes(node)) {
          this.sources.push(node);
          node.isSource = true;
        }
      }
    }
  }

  findPathFromStart(gridState, endNode) {
    const start = gridState[this.startNode.row][this.startNode.col];
    const end = gridState[endNode.row][endNode.col];
    if (!start || !end) return [];

    const visited = new Set();
    const parent = new Map();
    const queue = [start];
    const getKey = (n) => `${n.row},${n.col}`;

    visited.add(getKey(start));

    while (queue.length > 0) {
      const current = queue.shift();

      if (current.row === end.row && current.col === end.col) {
        const path = [];
        let node = end;
        while (node) {
          path.unshift(node);
          const key = getKey(node);
          const parentKey = parent.get(key);
          if (parentKey) {
            const [r, c] = parentKey.split(',').map(Number);
            node = gridState[r][c];
          } else {
            node = null;
          }
        }
        return path;
      }

      const neighbors = getNeighbors(gridState, current);
      for (const neighbor of neighbors) {
        const key = getKey(neighbor);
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
    const startNode = this.startNode;
    const endNode = this.endNode;

    if (!startNode || !endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    const gridState = this.grid.map(row => row.map(node => ({
      ...node,
      distance: Infinity,
      previousNode: null,
      isVisited: false,
      sourceId: null
    })));

    const end = gridState[endNode.row][endNode.col];

    this.generateSources(gridState);

    yield {
      type: 'init',
      node: gridState[startNode.row][startNode.col],
      message: `Multi-Source BFS with ${this.sources.length} sources`,
      sources: this.sources.map(s => ({ row: s.row, col: s.col }))
    };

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

      if (currentNode.row === end.row && currentNode.col === end.col) {
        foundBySourceId = currentNode.sourceId;
        yield {
          type: 'found',
          node: currentNode,
          message: 'Found! Tracing path from original start...'
        };
        break;
      }

      const neighbors = getNeighbors(gridState, currentNode);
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

    if (foundBySourceId !== null) {
      this.shortestPath = this.findPathFromStart(gridState, endNode);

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

    this.isComplete = true;
  }

  run() {
    for (const _ of this.runGenerator()) { }
    return this.getStats();
  }
}

// ============================================
// Bounded Multi-Source Dijkstra
// ============================================
class BoundedMultiSourceDijkstraAlgorithm extends PathfindingAlgorithm {
  constructor(grid, startNode, endNode) {
    super(grid, startNode, endNode);
    this.sources = [];
    this.numExtraSources = 4;
    this.distanceBound = 25;
  }

  generateSources(gridState) {
    const start = gridState[this.startNode.row][this.startNode.col];
    this.sources = [start];

    const rows = gridState.length;
    const cols = gridState[0].length;

    const positions = [
      { row: 2, col: 2 },
      { row: 2, col: cols - 3 },
      { row: rows - 3, col: 2 },
      { row: rows - 3, col: cols - 3 },
      { row: Math.floor(rows / 2), col: Math.floor(cols / 2) }
    ];

    for (const pos of positions) {
      const node = gridState[pos.row]?.[pos.col];
      if (node && !node.isWall && !node.isStart && !node.isEnd) {
        this.sources.push(node);
        node.isSource = true;
      }
      if (this.sources.length >= this.numExtraSources + 1) break;
    }
  }

  findPathFromStart(gridState, endNode) {
    const start = gridState[this.startNode.row][this.startNode.col];
    const end = gridState[endNode.row][endNode.col];
    if (!start || !end) return [];

    const visited = new Set();
    const parent = new Map();
    const queue = [start];
    const getKey = (n) => `${n.row},${n.col}`;

    visited.add(getKey(start));

    while (queue.length > 0) {
      const current = queue.shift();

      if (current.row === end.row && current.col === end.col) {
        const path = [];
        let node = end;
        while (node) {
          path.unshift(node);
          const key = getKey(node);
          const parentKey = parent.get(key);
          if (parentKey) {
            const [r, c] = parentKey.split(',').map(Number);
            node = gridState[r][c];
          } else {
            node = null;
          }
        }
        return path;
      }

      const neighbors = getNeighbors(gridState, current);
      for (const neighbor of neighbors) {
        const key = getKey(neighbor);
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
    const startNode = this.startNode;
    const endNode = this.endNode;

    if (!startNode || !endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    const gridState = this.grid.map(row => row.map(node => ({
      ...node,
      distance: Infinity,
      previousNode: null,
      isVisited: false,
      sourceId: null
    })));

    const end = gridState[endNode.row][endNode.col];
    const rows = gridState.length;
    const cols = gridState[0].length;

    this.distanceBound = Math.floor((rows + cols) / 2);
    this.generateSources(gridState);

    yield {
      type: 'init',
      node: gridState[startNode.row][startNode.col],
      message: `Bounded Multi-Source (${this.sources.length} sources, max dist: ${this.distanceBound})`,
      sources: this.sources.map(s => ({ row: s.row, col: s.col }))
    };

    const pq = new PriorityQueue();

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
      if (currentNode.distance > this.distanceBound) continue;

      yield { type: 'visiting', node: currentNode };

      currentNode.isVisited = true;
      this.visitedNodesInOrder.push(currentNode);

      yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };

      if (currentNode.row === end.row && currentNode.col === end.col) {
        foundBySourceId = currentNode.sourceId;
        yield {
          type: 'found',
          node: currentNode,
          message: `Found by source #${foundBySourceId + 1}! Tracing path...`
        };
        break;
      }

      const neighbors = getNeighbors(gridState, currentNode);
      for (const neighbor of neighbors) {
        if (!neighbor.isVisited && !neighbor.isWall) {
          const newDist = currentNode.distance + 1;
          if (newDist < neighbor.distance && newDist <= this.distanceBound) {
            neighbor.distance = newDist;
            neighbor.previousNode = currentNode;
            neighbor.sourceId = currentNode.sourceId;
            pq.enqueue(neighbor, newDist);
          }
        }
      }
    }

    if (foundBySourceId !== null) {
      this.shortestPath = this.findPathFromStart(gridState, endNode);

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
          message: 'Path not reachable from original start'
        };
      }
    } else {
      yield {
        type: 'complete',
        found: false,
        nodesVisited: this.visitedNodesInOrder.length,
        message: `Target not within ${this.distanceBound} steps of any source`
      };
    }

    this.isComplete = true;
  }

  run() {
    for (const _ of this.runGenerator()) { }
    return this.getStats();
  }
}

// ============================================
// Algorithm Registry
// ============================================
export const ALGORITHMS = {
  dijkstra: {
    name: "Dijkstra's Algorithm",
    description: 'Classic algorithm. Explores all directions equally. Always optimal.',
    complexity: 'O((V+E) log V)',
    class: DijkstraAlgorithm,
    category: 'single'
  },
  astar: {
    name: 'A* (A-Star)',
    description: 'Uses heuristic to guide search toward goal. Faster in practice.',
    complexity: 'O((V+E) log V)',
    class: AStarAlgorithm,
    category: 'single'
  },
  bfs: {
    name: 'BFS (Unweighted)',
    description: 'Simplest approach. Optimal for unweighted graphs like grids.',
    complexity: 'O(V + E)',
    class: BFSAlgorithm,
    category: 'single'
  },
  bidirectional: {
    name: 'Bidirectional Dijkstra',
    description: 'Searches from both ends. Often visits ~50% fewer nodes.',
    complexity: 'O((V+E) log V)',
    class: BidirectionalDijkstraAlgorithm,
    category: 'single'
  },
  greedy: {
    name: 'Greedy Best-First',
    description: 'Only uses heuristic. Very fast but may not find optimal path!',
    complexity: 'O((V+E) log V)',
    class: GreedyBestFirstAlgorithm,
    category: 'single'
  },
  fastDijkstra: {
    name: 'Fast Dijkstra',
    description: 'Bucket/Delta-stepping. Near-linear time for unit weights.',
    complexity: 'O(V + E) *',
    class: FastDijkstraAlgorithm,
    category: 'single',
    highlight: true
  },
  multiSourceBFS: {
    name: 'Multi-Source BFS',
    description: 'Multiple start points race to target. Shows Voronoi-like regions.',
    complexity: 'O(V + E)',
    class: MultiSourceBFSAlgorithm,
    category: 'multi'
  },
  boundedMultiSource: {
    name: 'Bounded Multi-Source',
    description: 'Distance-limited search from multiple sources. "Reachable in K steps" queries.',
    complexity: 'O(V + E) bounded',
    class: BoundedMultiSourceDijkstraAlgorithm,
    category: 'multi'
  }
};

/**
 * Create an algorithm instance
 */
export const createAlgorithm = (algorithmName, grid, startNode, endNode) => {
  const algo = ALGORITHMS[algorithmName];
  if (!algo) {
    console.error(`Algorithm "${algorithmName}" not found`);
    return null;
  }
  return new algo.class(grid, startNode, endNode);
};

export default ALGORITHMS;
