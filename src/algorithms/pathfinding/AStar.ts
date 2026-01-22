/**
 * A* Algorithm Implementation
 */

import { BasePathfindingAlgorithm } from './BasePathfindingAlgorithm';
import { PriorityQueue } from './PriorityQueue';
import { getNeighbors, manhattanDistance } from './utils';
import type { AlgorithmMetadata } from '../../core/types';
import type { PathfindingStep, GridNode } from './types';

export class AStarAlgorithm extends BasePathfindingAlgorithm {
  readonly id = 'astar';
  readonly metadata: AlgorithmMetadata = {
    id: 'astar',
    name: 'A* (A-Star)',
    description: 'Uses heuristic to guide search toward goal. Faster in practice.',
    complexity: 'O((V+E) log V)',
    category: 'pathfinding',
    tags: ['optimal', 'heuristic', 'informed']
  };

  *run(): Generator<PathfindingStep, void, unknown> {
    if (!this.startNode || !this.endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    this.startNode.distance = 0;
    this.startNode.fScore = manhattanDistance(this.startNode, this.endNode);

    const pq = new PriorityQueue<GridNode>();
    pq.enqueue(this.startNode, this.startNode.fScore);

    yield { type: 'init', node: this.startNode, message: 'Starting A* algorithm with Manhattan heuristic' };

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
          const tentativeG = currentNode.distance + 1;
          if (tentativeG < neighbor.distance) {
            neighbor.distance = tentativeG;
            neighbor.fScore = tentativeG + manhattanDistance(neighbor, this.endNode);
            neighbor.previousNode = currentNode;
            pq.enqueue(neighbor, neighbor.fScore);
            yield { type: 'update', node: neighbor, from: currentNode, newDistance: tentativeG };
          }
        }
      }
    }

    yield* this.finalizePath();
  }
}
