/**
 * GridNode Component Tests
 */
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import GridNode from './GridNode';

describe('GridNode', () => {
  const defaultProps = {
    row: 5,
    col: 10,
    isStart: false,
    isEnd: false,
    isWall: false,
    isVisited: false,
    isPath: false,
    isVisiting: false,
    isSource: false,
    onClick: vi.fn(),
    disabled: false
  };

  it('should render with correct data attributes', () => {
    render(<GridNode {...defaultProps} />);
    
    const node = document.querySelector('[data-row="5"][data-col="10"]');
    expect(node).toBeInTheDocument();
  });

  it('should have base node class', () => {
    render(<GridNode {...defaultProps} />);
    
    const node = document.querySelector('.node');
    expect(node).toBeInTheDocument();
  });

  it('should add start class for start node', () => {
    render(<GridNode {...defaultProps} isStart={true} />);
    
    const node = document.querySelector('.node.start');
    expect(node).toBeInTheDocument();
  });

  it('should add end class for end node', () => {
    render(<GridNode {...defaultProps} isEnd={true} />);
    
    const node = document.querySelector('.node.end');
    expect(node).toBeInTheDocument();
  });

  it('should add wall class for wall node', () => {
    render(<GridNode {...defaultProps} isWall={true} />);
    
    const node = document.querySelector('.node.wall');
    expect(node).toBeInTheDocument();
  });

  it('should add visited class for visited node', () => {
    render(<GridNode {...defaultProps} isVisited={true} />);
    
    const node = document.querySelector('.node.visited');
    expect(node).toBeInTheDocument();
  });

  it('should add path class for path node', () => {
    render(<GridNode {...defaultProps} isPath={true} />);
    
    const node = document.querySelector('.node.path');
    expect(node).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    const onClick = vi.fn();
    render(<GridNode {...defaultProps} onClick={onClick} />);
    
    const node = document.querySelector('.node')!;
    fireEvent.click(node);
    
    expect(onClick).toHaveBeenCalledWith(5, 10);
  });

  it('should not call onClick when disabled', () => {
    const onClick = vi.fn();
    render(<GridNode {...defaultProps} onClick={onClick} disabled={true} />);
    
    const node = document.querySelector('.node')!;
    fireEvent.click(node);
    
    expect(onClick).not.toHaveBeenCalled();
  });

  it('should not call onClick for start node', () => {
    const onClick = vi.fn();
    render(<GridNode {...defaultProps} onClick={onClick} isStart={true} />);
    
    const node = document.querySelector('.node')!;
    fireEvent.click(node);
    
    expect(onClick).not.toHaveBeenCalled();
  });

  it('should not call onClick for end node', () => {
    const onClick = vi.fn();
    render(<GridNode {...defaultProps} onClick={onClick} isEnd={true} />);
    
    const node = document.querySelector('.node')!;
    fireEvent.click(node);
    
    expect(onClick).not.toHaveBeenCalled();
  });

  it('should prioritize classes correctly (start > path > visited)', () => {
    // Start should take precedence
    render(<GridNode {...defaultProps} isStart={true} isPath={true} isVisited={true} />);
    
    const node = document.querySelector('.node')!;
    expect(node.classList.contains('start')).toBe(true);
    expect(node.classList.contains('path')).toBe(false);
    expect(node.classList.contains('visited')).toBe(false);
  });
});
