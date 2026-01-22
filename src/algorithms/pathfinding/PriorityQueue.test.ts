/**
 * PriorityQueue Tests
 */
import { describe, it, expect } from 'vitest';
import { PriorityQueue } from './PriorityQueue';

describe('PriorityQueue', () => {
  it('should create an empty queue', () => {
    const pq = new PriorityQueue<number>();
    expect(pq.isEmpty()).toBe(true);
    expect(pq.size()).toBe(0);
  });

  it('should enqueue and dequeue in priority order (min heap)', () => {
    const pq = new PriorityQueue<string>();
    
    pq.enqueue('five', 5);
    pq.enqueue('two', 2);
    pq.enqueue('eight', 8);
    pq.enqueue('one', 1);
    pq.enqueue('nine', 9);
    
    expect(pq.dequeue()).toBe('one');
    expect(pq.dequeue()).toBe('two');
    expect(pq.dequeue()).toBe('five');
    expect(pq.dequeue()).toBe('eight');
    expect(pq.dequeue()).toBe('nine');
  });

  it('should handle objects', () => {
    interface Task {
      name: string;
    }
    
    const pq = new PriorityQueue<Task>();
    
    pq.enqueue({ name: 'low' }, 3);
    pq.enqueue({ name: 'high' }, 1);
    pq.enqueue({ name: 'medium' }, 2);
    
    expect(pq.dequeue()?.name).toBe('high');
    expect(pq.dequeue()?.name).toBe('medium');
    expect(pq.dequeue()?.name).toBe('low');
  });

  it('should return null when dequeueing empty queue', () => {
    const pq = new PriorityQueue<number>();
    expect(pq.dequeue()).toBeNull();
  });

  it('should track size correctly', () => {
    const pq = new PriorityQueue<number>();
    
    expect(pq.size()).toBe(0);
    pq.enqueue(10, 10);
    expect(pq.size()).toBe(1);
    pq.enqueue(20, 20);
    expect(pq.size()).toBe(2);
    pq.dequeue();
    expect(pq.size()).toBe(1);
  });

  it('should clear all elements', () => {
    const pq = new PriorityQueue<number>();
    
    pq.enqueue(1, 1);
    pq.enqueue(2, 2);
    pq.enqueue(3, 3);
    
    expect(pq.size()).toBe(3);
    pq.clear();
    expect(pq.size()).toBe(0);
    expect(pq.isEmpty()).toBe(true);
  });
});
