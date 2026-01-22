/**
 * Fast Dijkstra (Bucket-based) Algorithm Implementation
 */

import { BasePathfindingAlgorithm } from './BasePathfindingAlgorithm';
import { getNeighbors } from './utils';
import type { AlgorithmMetadata } from '../../core/types';
import type { PathfindingStep, GridNode } from './types';

export class FastDijkstraAlgorithm extends BasePathfindingAlgorithm {
  readonly id = 'fastDijkstra';
  readonly metadata: AlgorithmMetadata = {
    id: 'fastDijkstra',
    name: 'Fast Dijkstra',
    description: 'Bucket/Delta-stepping. Near-linear time for unit weights.',
    complexity: 'O(V + E) *',
    category: 'pathfinding',
    tags: ['optimal', 'fast', 'bucket-based']
  };

  *run(): Generator<PathfindingStep, void, unknown> {
    if (!this.startNode || !this.endNode) {
      yield { type: 'error', message: 'Start or end node not set' };
      return;
    }

    const delta = 1;
    const buckets = new Map<number, GridNode[]>();

    const addToBucket = (node: GridNode, dist: number): void => {
      const bucketId = Math.floor(dist / delta);
      if (!buckets.has(bucketId)) {
        buckets.set(bucketId, []);
      }
      buckets.get(bucketId)!.push(node);
    };

    this.startNode.distance = 0;
    addToBucket(this.startNode, 0);

    let currentBucket = 0;

    yield { type: 'init', node: this.startNode, message: 'Starting Fast Dijkstra (bucket-based optimization)' };

    while (buckets.size > 0) {
      while (!buckets.has(currentBucket) || buckets.get(currentBucket)!.length === 0) {
        buckets.delete(currentBucket);
        currentBucket++;
        if (currentBucket > this.gridState.length * this.gridState[0].length) break;
      }

      if (!buckets.has(currentBucket)) break;

      const bucket = buckets.get(currentBucket)!;

      while (bucket.length > 0) {
        const currentNode = bucket.shift()!;

        if (currentNode.isVisited) continue;
        if (currentNode.isWall) continue;
        if (currentNode.distance > currentBucket * delta) continue;

        yield { type: 'visiting', node: currentNode };

        currentNode.isVisited = true;
        this.visitedNodesInOrder.push(currentNode);

        yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };

        if (this.isEndNode(currentNode)) {
          this.foundPath = true;
          yield { type: 'found', node: currentNode, message: 'Destination reached!' };
          buckets.clear();
          break;
        }

        const neighbors = getNeighbors(this.gridState, currentNode);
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

    yield* this.finalizePath();
  }
}
