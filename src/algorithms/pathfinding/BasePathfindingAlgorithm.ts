/**
 * Base class for pathfinding algorithms
 */

import { BaseAlgorithm } from '../../core/Algorithm';
import type { AlgorithmMetadata } from '../../core/types';
import type { 
  PathfindingState, 
  PathfindingStep, 
  PathfindingStats,
  Grid,
  GridNode
} from './types';
import { reconstructPath } from './utils';

/**
 * Abstract base class for all pathfinding algorithms
 */
export abstract class BasePathfindingAlgorithm 
  extends BaseAlgorithm<PathfindingState, PathfindingStep, PathfindingStats> {
  
  protected gridState: Grid = [];
  protected startNode: GridNode | null = null;
  protected endNode: GridNode | null = null;
  protected visitedNodesInOrder: GridNode[] = [];
  protected shortestPath: GridNode[] = [];
  protected foundPath = false;

  abstract readonly id: string;
  abstract readonly metadata: AlgorithmMetadata;

  protected onInitialize(state: PathfindingState): void {
    // Clone the grid for algorithm state
    this.gridState = state.grid.map(row => row.map(node => ({
      ...node,
      distance: Infinity,
      previousNode: null,
      isVisited: false,
      isPath: false,
      fScore: undefined
    })));
    
    this.startNode = this.gridState[state.startPos.row][state.startPos.col];
    this.endNode = this.gridState[state.endPos.row][state.endPos.col];
    this.visitedNodesInOrder = [];
    this.shortestPath = [];
    this.foundPath = false;
  }

  protected onReset(): void {
    this.visitedNodesInOrder = [];
    this.shortestPath = [];
    this.foundPath = false;
    this.startNode = null;
    this.endNode = null;
    this.gridState = [];
  }

  getStats(): PathfindingStats {
    return {
      nodesVisited: this.visitedNodesInOrder.length,
      pathLength: this.shortestPath.length,
      found: this.foundPath,
      isComplete: this._isComplete
    };
  }

  /**
   * Finalize and yield path steps
   */
  protected *finalizePath(): Generator<PathfindingStep, void, unknown> {
    if (this.foundPath && this.endNode) {
      this.shortestPath = reconstructPath(this.endNode);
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
    } else {
      yield { 
        type: 'complete', 
        found: false, 
        nodesVisited: this.visitedNodesInOrder.length,
        message: 'No path found!' 
      };
    }
    this.complete();
  }

  /**
   * Helper to check if current node is the end
   */
  protected isEndNode(node: GridNode): boolean {
    return this.endNode !== null && 
           node.row === this.endNode.row && 
           node.col === this.endNode.col;
  }
}
