/**
 * Greedy Best-First Search Algorithm Implementation
 */

import { BasePathfindingAlgorithm } from './BasePathfindingAlgorithm';
import { PriorityQueue } from './PriorityQueue';
import { getNeighbors, manhattanDistance } from './utils';
import type { AlgorithmMetadata } from '../../core/types';
import type { PathfindingStep, GridNode } from './types';

export class GreedyBestFirstAlgorithm extends BasePathfindingAlgorithm {
  readonly id = 'greedy';
  readonly metadata: AlgorithmMetadata = {
    id: 'greedy',
    name: 'Greedy Best-First',
    description: 'Only uses heuristic. Very fast but may not find optimal path!',
    complexity: 'O((V+E) log V)',
    category: 'pathfinding',
    tags: ['fast', 'heuristic', 'non-optimal']
  };

  *run(): Generator<PathfindingStep, void, unknown> {
    if (!this.startNode || !this.endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    const pq = new PriorityQueue<GridNode>();
    pq.enqueue(this.startNode, manhattanDistance(this.startNode, this.endNode));
    this.startNode.distance = 0;

    yield { type: 'init', node: this.startNode, message: 'Starting Greedy Best-First (fast but not optimal)' };

    while (!pq.isEmpty()) {
      const currentNode = pq.dequeue()!;

      if (currentNode.isVisited) continue;
      if (currentNode.isWall) continue;

      yield { type: 'visiting', node: currentNode };

      currentNode.isVisited = true;
      this.visitedNodesInOrder.push(currentNode);

      yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };

      if (this.isEndNode(currentNode)) {
        this.foundPath = true;
        yield { type: 'found', node: currentNode, message: 'Destination reached!' };
        break;
      }

      const neighbors = getNeighbors(this.gridState, currentNode);
      for (const neighbor of neighbors) {
        if (!neighbor.isVisited && !neighbor.isWall) {
          neighbor.previousNode = currentNode;
          neighbor.distance = currentNode.distance + 1;
          pq.enqueue(neighbor, manhattanDistance(neighbor, this.endNode));
          yield { type: 'update', node: neighbor, from: currentNode };
        }
      }
    }

    yield* this.finalizePath();
  }
}
