/**
 * Breadth-First Search Algorithm Implementation
 */

import { BasePathfindingAlgorithm } from './BasePathfindingAlgorithm';
import { getNeighbors } from './utils';
import type { AlgorithmMetadata } from '../../core/types';
import type { PathfindingStep } from './types';

export class BFSAlgorithm extends BasePathfindingAlgorithm {
  readonly id = 'bfs';
  readonly metadata: AlgorithmMetadata = {
    id: 'bfs',
    name: 'BFS (Unweighted)',
    description: 'Simplest approach. Optimal for unweighted graphs like grids.',
    complexity: 'O(V + E)',
    category: 'pathfinding',
    tags: ['optimal', 'unweighted', 'simple']
  };

  *run(): Generator<PathfindingStep, void, unknown> {
    if (!this.startNode || !this.endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    const queue = [this.startNode];
    this.startNode.isVisited = true;
    this.startNode.distance = 0;

    yield { type: 'init', node: this.startNode, message: 'Starting BFS (optimal for unweighted graphs)' };

    while (queue.length > 0) {
      const currentNode = queue.shift()!;

      if (currentNode.isWall) continue;

      yield { type: 'visiting', node: currentNode };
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
          neighbor.isVisited = true;
          neighbor.distance = currentNode.distance + 1;
          neighbor.previousNode = currentNode;
          queue.push(neighbor);
          yield { type: 'update', node: neighbor, from: currentNode };
        }
      }
    }

    yield* this.finalizePath();
  }
}
