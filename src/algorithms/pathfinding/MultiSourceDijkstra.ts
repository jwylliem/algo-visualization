/**
 * Multi-Source Dijkstra's Algorithm
 * 
 * Starts from multiple source nodes simultaneously and expands outward.
 * Useful for finding the nearest source to any destination, or for
 * scenarios like evacuation routing, facility location problems, etc.
 * 
 * In this visualization, it starts from both the start node and
 * additional randomly placed source nodes, racing to reach the end.
 */

import { BasePathfindingAlgorithm } from './BasePathfindingAlgorithm';
import { PriorityQueue } from './PriorityQueue';
import { getNeighbors, reconstructPath } from './utils';
import type { AlgorithmMetadata } from '../../core/types';
import type { PathfindingStep, GridNode, Position } from './types';

export class MultiSourceDijkstraAlgorithm extends BasePathfindingAlgorithm {
  readonly id = 'multiSourceDijkstra';
  
  readonly metadata: AlgorithmMetadata = {
    id: 'multiSourceDijkstra',
    name: 'Multi-Source Dijkstra',
    description: 'Dijkstra from multiple sources simultaneously - finds shortest path from any source',
    complexity: 'O((V + E) log V)',
    category: 'pathfinding'
  };

  private sources: Position[] = [];
  private numExtraSources = 3;

  /**
   * Generate random source positions
   */
  private generateSources(): Position[] {
    if (!this.state) return [];
    
    const { startPos, endPos } = this.state;
    const sources: Position[] = [startPos];
    const rows = this.gridState.length;
    const cols = this.gridState[0].length;
    
    let attempts = 0;
    const maxAttempts = 100;
    
    while (sources.length < this.numExtraSources + 1 && attempts < maxAttempts) {
      const row = Math.floor(Math.random() * rows);
      const col = Math.floor(Math.random() * cols);
      
      const node = this.gridState[row][col];
      const isValid = !node.isWall && 
                      !node.isEnd &&
                      !sources.some(s => s.row === row && s.col === col);
      
      // Ensure sources are spread out (not too close to each other or end)
      const minDist = Math.min(rows, cols) / 4;
      const isFarEnough = sources.every(s => 
        Math.abs(s.row - row) + Math.abs(s.col - col) >= minDist
      );
      const notTooCloseToEnd = Math.abs(endPos.row - row) + Math.abs(endPos.col - col) >= minDist;
      
      if (isValid && isFarEnough && notTooCloseToEnd) {
        sources.push({ row, col });
      }
      
      attempts++;
    }
    
    return sources;
  }

  *run(): Generator<PathfindingStep, void, unknown> {
    if (!this.state) return;
    
    const { endPos } = this.state;
    
    // Generate multiple sources
    this.sources = this.generateSources();
    
    // Yield init with sources for visualization
    yield { 
      type: 'init', 
      message: `Starting Multi-Source Dijkstra with ${this.sources.length} sources`,
      sources: this.sources
    };
    
    const pq = new PriorityQueue<GridNode>();
    
    // Initialize all sources with distance 0
    for (let i = 0; i < this.sources.length; i++) {
      const source = this.sources[i];
      const node = this.gridState[source.row][source.col];
      node.distance = 0;
      node.sourceId = i;
      node.isSource = true;
      pq.enqueue(node, 0);
    }
    
    while (!pq.isEmpty()) {
      const current = pq.dequeue();
      if (!current) break;
      
      // Skip if already visited
      if (current.isVisited) continue;
      
      // Mark as visiting
      yield { type: 'visiting', node: current };
      
      // Mark as visited
      current.isVisited = true;
      this.visitedNodesInOrder.push(current);
      
      yield { 
        type: 'visited', 
        node: current, 
        count: this.visitedNodesInOrder.length 
      };
      
      // Check if we reached the end
      if (current.row === endPos.row && current.col === endPos.col) {
        this.foundPath = true;
        yield { 
          type: 'found', 
          message: `Path found from source ${current.sourceId ?? 0}!` 
        };
        
        // Reconstruct and yield path
        this.shortestPath = reconstructPath(current);
        for (let i = 0; i < this.shortestPath.length; i++) {
          const node = this.shortestPath[i];
          node.isPath = true;
          yield { 
            type: 'path', 
            node, 
            index: i, 
            total: this.shortestPath.length 
          };
        }
        
        yield { 
          type: 'complete', 
          found: true, 
          pathLength: this.shortestPath.length, 
          nodesVisited: this.visitedNodesInOrder.length 
        };
        this.complete();
        return;
      }
      
      // Process neighbors
      const neighbors = getNeighbors(this.gridState, current);
      
      for (const neighbor of neighbors) {
        if (neighbor.isVisited || neighbor.isWall) continue;
        
        const newDistance = current.distance + 1;
        
        if (newDistance < neighbor.distance) {
          neighbor.distance = newDistance;
          neighbor.previousNode = current;
          neighbor.sourceId = current.sourceId;
          pq.enqueue(neighbor, newDistance);
        }
      }
    }
    
    // No path found
    yield { 
      type: 'complete', 
      found: false, 
      message: 'No path found from any source!' 
    };
    this.complete();
  }
}
