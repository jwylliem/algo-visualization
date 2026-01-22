/**
 * Dijkstra's Algorithm Implementation
 */

import { BasePathfindingAlgorithm } from './BasePathfindingAlgorithm';
import { PriorityQueue } from './PriorityQueue';
import { getNeighbors } from './utils';
import type { AlgorithmMetadata } from '../../core/types';
import type { PathfindingStep, GridNode } from './types';

export class DijkstraAlgorithm extends BasePathfindingAlgorithm {
  readonly id = 'dijkstra';
  readonly metadata: AlgorithmMetadata = {
    id: 'dijkstra',
    name: "Dijkstra's Algorithm",
    description: 'Classic algorithm. Explores all directions equally. Always optimal.',
    complexity: 'O((V+E) log V)',
    category: 'pathfinding',
    tags: ['optimal', 'weighted', 'single-source']
  };

  *run(): Generator<PathfindingStep, void, unknown> {
    if (!this.startNode || !this.endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    this.startNode.distance = 0;
    const pq = new PriorityQueue<GridNode>();
    pq.enqueue(this.startNode, 0);

    yield { type: 'init', node: this.startNode, message: "Starting Dijkstra's algorithm" };

    while (!pq.isEmpty()) {
      const currentNode = pq.dequeue()!;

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

      if (this.isEndNode(currentNode)) {
        this.foundPath = true;
        yield { type: 'found', node: currentNode, message: 'Destination reached!' };
        break;
      }

      const neighbors = getNeighbors(this.gridState, currentNode);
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

    yield* this.finalizePath();
  }
}
