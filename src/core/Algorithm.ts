/**
 * Base Algorithm Interface and Abstract Class
 * All algorithms must implement this interface
 */

import type { AlgorithmMetadata, BaseStep, BaseStats } from './types';

/**
 * Algorithm interface - the contract all algorithms must follow
 */
export interface IAlgorithm<TState, TStep extends BaseStep, TStats extends BaseStats> {
  /** Unique identifier */
  readonly id: string;
  
  /** Algorithm metadata */
  readonly metadata: AlgorithmMetadata;
  
  /** Initialize the algorithm with state */
  initialize(state: TState): void;
  
  /** Reset the algorithm */
  reset(): void;
  
  /** Run the algorithm as a generator for step-by-step execution */
  run(): Generator<TStep, void, unknown>;
  
  /** Get current statistics */
  getStats(): TStats;
  
  /** Check if algorithm is complete */
  isComplete(): boolean;
}

/**
 * Algorithm factory function type
 */
export type AlgorithmFactory<TState, TStep extends BaseStep, TStats extends BaseStats> = 
  () => IAlgorithm<TState, TStep, TStats>;

/**
 * Algorithm registration entry
 */
export interface AlgorithmRegistration<TState, TStep extends BaseStep, TStats extends BaseStats> {
  metadata: AlgorithmMetadata;
  factory: AlgorithmFactory<TState, TStep, TStats>;
}

/**
 * Abstract base class for algorithms - provides common functionality
 */
export abstract class BaseAlgorithm<TState, TStep extends BaseStep, TStats extends BaseStats> 
  implements IAlgorithm<TState, TStep, TStats> {
  
  abstract readonly id: string;
  abstract readonly metadata: AlgorithmMetadata;
  
  protected state: TState | null = null;
  protected _isComplete = false;

  initialize(state: TState): void {
    this.state = state;
    this._isComplete = false;
    this.onInitialize(state);
  }

  reset(): void {
    this._isComplete = false;
    this.onReset();
  }

  isComplete(): boolean {
    return this._isComplete;
  }

  protected complete(): void {
    this._isComplete = true;
  }

  /** Hook for subclasses to handle initialization */
  protected abstract onInitialize(state: TState): void;

  /** Hook for subclasses to handle reset */
  protected abstract onReset(): void;

  /** Run the algorithm */
  abstract run(): Generator<TStep, void, unknown>;

  /** Get statistics */
  abstract getStats(): TStats;
}
