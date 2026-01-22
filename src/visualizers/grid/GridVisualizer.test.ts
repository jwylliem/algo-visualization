/**
 * GridVisualizer Tests
 */
import { describe, it, expect } from 'vitest';
import { GridVisualizer } from './GridVisualizer';
import type { PathfindingStep } from './types';

describe('GridVisualizer', () => {
  const visualizer = new GridVisualizer();

  describe('metadata', () => {
    it('should have correct id', () => {
      expect(visualizer.id).toBe('grid');
    });

    it('should have metadata', () => {
      expect(visualizer.metadata.name).toBe('Grid Pathfinding');
      expect(visualizer.metadata.supportedAlgorithmTypes).toContain('pathfinding');
    });
  });

  describe('createInitialState', () => {
    it('should create state with correct dimensions', () => {
      const config = { 
        ...visualizer.defaultConfig, 
        rows: 10, 
        cols: 15,
        defaultStart: { row: 5, col: 1 },
        defaultEnd: { row: 5, col: 14 }
      };
      const state = visualizer.createInitialState(config);

      expect(state.grid.length).toBe(10);
      expect(state.grid[0].length).toBe(15);
      expect(state.rows).toBe(10);
      expect(state.cols).toBe(15);
    });

    it('should set start and end positions', () => {
      const state = visualizer.createInitialState(visualizer.defaultConfig);

      expect(state.startPos).toBeDefined();
      expect(state.endPos).toBeDefined();
      expect(state.grid[state.startPos.row][state.startPos.col].isStart).toBe(true);
      expect(state.grid[state.endPos.row][state.endPos.col].isEnd).toBe(true);
    });

    it('should initialize empty visualization sets', () => {
      const state = visualizer.createInitialState(visualizer.defaultConfig);

      expect(state.visitedNodes.size).toBe(0);
      expect(state.pathNodes.size).toBe(0);
      expect(state.visitingNode).toBeNull();
    });
  });

  describe('resetState', () => {
    it('should clear visualization data', () => {
      const state = visualizer.createInitialState(visualizer.defaultConfig);
      state.visitedNodes.add('1,1');
      state.pathNodes.add('2,2');
      state.visitingNode = { row: 1, col: 1 };

      const reset = visualizer.resetState(state);

      expect(reset.visitedNodes.size).toBe(0);
      expect(reset.pathNodes.size).toBe(0);
      expect(reset.visitingNode).toBeNull();
    });

    it('should preserve grid structure', () => {
      const state = visualizer.createInitialState(visualizer.defaultConfig);
      const originalRows = state.grid.length;

      const reset = visualizer.resetState(state);

      expect(reset.grid.length).toBe(originalRows);
    });
  });

  describe('getSupportedAlgorithms', () => {
    it('should return array of algorithm ids', () => {
      const algos = visualizer.getSupportedAlgorithms();

      expect(Array.isArray(algos)).toBe(true);
      expect(algos.length).toBeGreaterThan(0);
      expect(algos).toContain('dijkstra');
      expect(algos).toContain('astar');
      expect(algos).toContain('bfs');
    });
  });

  describe('createAlgorithm', () => {
    it('should create algorithm by id', () => {
      const algo = visualizer.createAlgorithm('dijkstra');

      expect(algo).not.toBeNull();
      expect(algo?.id).toBe('dijkstra');
    });

    it('should return null for unknown algorithm', () => {
      const algo = visualizer.createAlgorithm('nonexistent');

      expect(algo).toBeNull();
    });
  });

  describe('processStep', () => {
    it('should handle visiting step', () => {
      const state = visualizer.createInitialState(visualizer.defaultConfig);
      const step: PathfindingStep = { type: 'visiting', node: state.grid[5][5] };

      const newState = visualizer.processStep(state, step);

      expect(newState.visitingNode).toEqual({ row: 5, col: 5 });
    });

    it('should handle visited step', () => {
      const state = visualizer.createInitialState(visualizer.defaultConfig);
      const step: PathfindingStep = { type: 'visited', node: state.grid[3][4], count: 1 };

      const newState = visualizer.processStep(state, step);

      expect(newState.visitedNodes.has('3,4')).toBe(true);
      expect(newState.visitingNode).toBeNull();
    });

    it('should handle path step', () => {
      const state = visualizer.createInitialState(visualizer.defaultConfig);
      const step: PathfindingStep = { type: 'path', node: state.grid[2][3] };

      const newState = visualizer.processStep(state, step);

      expect(newState.pathNodes.has('2,3')).toBe(true);
    });

    it('should handle init step with sources', () => {
      const state = visualizer.createInitialState(visualizer.defaultConfig);
      const sources = [{ row: 1, col: 1 }, { row: 2, col: 2 }];
      const step: PathfindingStep = { type: 'init', sources };

      const newState = visualizer.processStep(state, step);

      expect(newState.sourceNodes).toEqual(sources);
    });
  });

  describe('speedConfig', () => {
    it('should have valid speed configuration', () => {
      expect(visualizer.speedConfig.min).toBeLessThan(visualizer.speedConfig.max);
      expect(visualizer.speedConfig.default).toBeGreaterThanOrEqual(visualizer.speedConfig.min);
      expect(visualizer.speedConfig.default).toBeLessThanOrEqual(visualizer.speedConfig.max);
    });

    it('should calculate delay from speed', () => {
      const slowDelay = visualizer.speedConfig.getDelay(1);
      const fastDelay = visualizer.speedConfig.getDelay(100);

      expect(slowDelay).toBeGreaterThan(fastDelay);
    });
  });

  describe('components', () => {
    it('should have all required components', () => {
      expect(visualizer.Component).toBeDefined();
      expect(visualizer.ControlsComponent).toBeDefined();
      expect(visualizer.StatsComponent).toBeDefined();
      expect(visualizer.InfoComponent).toBeDefined();
    });
  });

  describe('legendItems', () => {
    it('should have legend items', () => {
      expect(visualizer.legendItems.length).toBeGreaterThan(0);
      expect(visualizer.legendItems.some(item => item.className === 'start')).toBe(true);
      expect(visualizer.legendItems.some(item => item.className === 'end')).toBe(true);
    });
  });
});
