/**
 * Plugin Registry
 * Manages registration and retrieval of visualizers
 */

import type { BaseStep, BaseStats, VisualizerMetadata } from './types';
import type { IVisualizer } from './Visualizer';

/**
 * Generic visualizer wrapper for type-safe storage
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyVisualizer = IVisualizer<any, any, any, any>;

/**
 * Registry entry
 */
interface RegistryEntry {
  visualizer: AnyVisualizer;
  metadata: VisualizerMetadata;
}

/**
 * Visualizer Registry - singleton pattern
 */
class VisualizerRegistry {
  private static instance: VisualizerRegistry;
  private visualizers: Map<string, RegistryEntry> = new Map();

  private constructor() {}

  static getInstance(): VisualizerRegistry {
    if (!VisualizerRegistry.instance) {
      VisualizerRegistry.instance = new VisualizerRegistry();
    }
    return VisualizerRegistry.instance;
  }

  /**
   * Create a new isolated registry (for testing)
   */
  static createNew(): VisualizerRegistry {
    // Bypass private constructor for testing
    const registry = Object.create(VisualizerRegistry.prototype);
    registry.visualizers = new Map();
    return registry;
  }

  /**
   * Register a visualizer
   */
  register<TState, TStep extends BaseStep, TStats extends BaseStats, TConfig>(
    visualizer: IVisualizer<TState, TStep, TStats, TConfig>
  ): void {
    if (this.visualizers.has(visualizer.id)) {
      console.warn(`Visualizer "${visualizer.id}" is already registered. Overwriting.`);
    }
    this.visualizers.set(visualizer.id, {
      visualizer: visualizer as AnyVisualizer,
      metadata: visualizer.metadata
    });
  }

  /**
   * Get a visualizer by ID
   */
  get<TState, TStep extends BaseStep, TStats extends BaseStats, TConfig>(
    id: string
  ): IVisualizer<TState, TStep, TStats, TConfig> | null {
    const entry = this.visualizers.get(id);
    return entry ? (entry.visualizer as IVisualizer<TState, TStep, TStats, TConfig>) : null;
  }

  /**
   * Get all registered visualizers
   */
  getAll(): AnyVisualizer[] {
    return Array.from(this.visualizers.values()).map(entry => entry.visualizer);
  }

  /**
   * Get all visualizer metadata
   */
  getAllMetadata(): VisualizerMetadata[] {
    return Array.from(this.visualizers.values()).map(entry => entry.metadata);
  }

  /**
   * Check if a visualizer is registered
   */
  has(id: string): boolean {
    return this.visualizers.has(id);
  }

  /**
   * Get the first registered visualizer (default)
   */
  getDefault(): AnyVisualizer | null {
    const first = this.visualizers.values().next().value;
    return first ? first.visualizer : null;
  }

  /**
   * Clear all registrations (useful for testing)
   */
  clear(): void {
    this.visualizers.clear();
  }
}

// Export singleton instance
export const registry = VisualizerRegistry.getInstance();

// Export class for typing
export { VisualizerRegistry };
