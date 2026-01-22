/**
 * Registry Tests
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { VisualizerRegistry } from './Registry';

// Mock visualizer for testing
const createMockVisualizer = (id: string) => ({
  id,
  metadata: {
    id,
    name: `Mock ${id}`,
    description: 'Test visualizer',
    supportedAlgorithmTypes: ['test']
  },
  defaultConfig: {},
  speedConfig: {
    min: 1,
    max: 100,
    default: 50,
    getDelay: () => 100,
    getLabel: () => 'Medium'
  },
  legendItems: [],
  createInitialState: () => ({}),
  resetState: (state: unknown) => state,
  getSupportedAlgorithms: () => ['algo1'],
  createAlgorithm: () => null,
  processStep: (state: unknown) => state,
  Component: () => null,
  ControlsComponent: () => null,
  StatsComponent: () => null,
  InfoComponent: () => null
});

describe('VisualizerRegistry', () => {
  let registry: VisualizerRegistry;

  beforeEach(() => {
    // Create a fresh registry for each test using static factory
    registry = VisualizerRegistry.createNew();
  });

  it('should register a visualizer', () => {
    const mock = createMockVisualizer('test1');
    registry.register(mock as never);
    
    expect(registry.get('test1')).toBe(mock);
  });

  it('should return null for unregistered visualizer', () => {
    expect(registry.get('nonexistent')).toBeNull();
  });

  it('should return all registered visualizers', () => {
    const mock1 = createMockVisualizer('test1');
    const mock2 = createMockVisualizer('test2');
    
    registry.register(mock1 as never);
    registry.register(mock2 as never);
    
    const all = registry.getAll();
    expect(all).toHaveLength(2);
    expect(all).toContain(mock1);
    expect(all).toContain(mock2);
  });

  it('should return first registered as default', () => {
    const mock1 = createMockVisualizer('first');
    const mock2 = createMockVisualizer('second');
    
    registry.register(mock1 as never);
    registry.register(mock2 as never);
    
    expect(registry.getDefault()).toBe(mock1);
  });

  it('should return null default when empty', () => {
    expect(registry.getDefault()).toBeNull();
  });

  it('should check if visualizer exists', () => {
    const mock = createMockVisualizer('exists');
    registry.register(mock as never);
    
    expect(registry.has('exists')).toBe(true);
    expect(registry.has('nope')).toBe(false);
  });
});
