/**
 * Bidirectional Dijkstra Algorithm Implementation
 */

import { BasePathfindingAlgorithm } from './BasePathfindingAlgorithm';
import { PriorityQueue } from './PriorityQueue';
import { getNeighbors } from './utils';
import type { AlgorithmMetadata } from '../../core/types';
import type { PathfindingStep, GridNode } from './types';

export class BidirectionalDijkstraAlgorithm extends BasePathfindingAlgorithm {
  readonly id = 'bidirectional';
  readonly metadata: AlgorithmMetadata = {
    id: 'bidirectional',
    name: 'Bidirectional Dijkstra',
    description: 'Searches from both ends. Often visits ~50% fewer nodes.',
    complexity: 'O((V+E) log V)',
    category: 'pathfinding',
    tags: ['optimal', 'bidirectional', 'efficient']
  };

  *run(): Generator<PathfindingStep, void, unknown> {
    if (!this.startNode || !this.endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    const forwardPQ = new PriorityQueue<GridNode>();
    const forwardVisited = new Set<string>();
    const forwardDist = new Map<string, number>();
    const forwardPrev = new Map<string, GridNode>();

    const backwardPQ = new PriorityQueue<GridNode>();
    const backwardVisited = new Set<string>();
    const backwardDist = new Map<string, number>();
    const backwardPrev = new Map<string, GridNode>();

    const getKey = (node: GridNode): string => `${node.row},${node.col}`;

    forwardDist.set(getKey(this.startNode), 0);
    backwardDist.set(getKey(this.endNode), 0);

    forwardPQ.enqueue(this.startNode, 0);
    backwardPQ.enqueue(this.endNode, 0);

    let meetingNode: GridNode | null = null;
    let bestPath = Infinity;

    yield { type: 'init', node: this.startNode, message: 'Starting Bidirectional Dijkstra' };

    while (!forwardPQ.isEmpty() && !backwardPQ.isEmpty()) {
      // Expand forward
      if (!forwardPQ.isEmpty()) {
        const current = forwardPQ.dequeue()!;
        const currentKey = getKey(current);

        if (!forwardVisited.has(currentKey) && !current.isWall) {
          forwardVisited.add(currentKey);
          current.isVisited = true;
          this.visitedNodesInOrder.push(current);

          yield { type: 'visiting', node: current };
          yield { type: 'visited', node: current, count: this.visitedNodesInOrder.length };

          if (backwardVisited.has(currentKey)) {
            const totalDist = (forwardDist.get(currentKey) || 0) + (backwardDist.get(currentKey) || 0);
            if (totalDist < bestPath) {
              bestPath = totalDist;
              meetingNode = current;
            }
          }

          const neighbors = getNeighbors(this.gridState, current);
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
        const current = backwardPQ.dequeue()!;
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
            const totalDist = (forwardDist.get(currentKey) || 0) + (backwardDist.get(currentKey) || 0);
            if (totalDist < bestPath) {
              bestPath = totalDist;
              meetingNode = current;
            }
          }

          const neighbors = getNeighbors(this.gridState, current);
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

      const forwardPath: GridNode[] = [];
      let node: GridNode | undefined = meetingNode;
      while (node) {
        forwardPath.unshift(node);
        node = forwardPrev.get(getKey(node));
      }

      const backwardPath: GridNode[] = [];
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

    this.complete();
  }
}
