/**
 * Visualizers Module
 * Central export point for all visualizers
 */

export * from './grid';

// Import and register all visualizers
import { registry } from '../core';
import { gridVisualizer } from './grid';

/**
 * Register all built-in visualizers
 */
export function registerVisualizers(): void {
  // Use type assertion since registry accepts any visualizer
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  registry.register(gridVisualizer as any);
}

// Auto-register on import
registerVisualizers();
