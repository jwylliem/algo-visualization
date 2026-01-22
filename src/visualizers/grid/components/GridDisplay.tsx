/**
 * Grid Display Component
 */

import React, { useMemo } from 'react';
import GridNode from './GridNode';
import type { GridVisualizerState, PathfindingStep } from '../types';

interface GridDisplayProps {
  state: GridVisualizerState;
  currentStep: PathfindingStep | null;
  isRunning: boolean;
  onStateChange: (state: GridVisualizerState) => void;
}

const GridDisplay: React.FC<GridDisplayProps> = ({
  state,
  isRunning,
  onStateChange
}) => {
  const { grid, visitedNodes, pathNodes, visitingNode, sourceNodes } = state;

  const sourceSet = useMemo(() => {
    return new Set(sourceNodes.map(s => `${s.row},${s.col}`));
  }, [sourceNodes]);

  const handleToggleWall = (row: number, col: number): void => {
    if (isRunning) return;
    
    const node = grid[row][col];
    if (node.isStart || node.isEnd) return;

    const newGrid = grid.map((rowArr, rIdx) =>
      rowArr.map((n, cIdx) => {
        if (rIdx === row && cIdx === col) {
          return { ...n, isWall: !n.isWall };
        }
        return n;
      })
    );

    onStateChange({ ...state, grid: newGrid });
  };

  const cols = grid[0]?.length || 0;

  return (
    <div className="grid-container">
      <div
        className="grid"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {grid.map((row, rowIdx) =>
          row.map((node, colIdx) => {
            const key = `${rowIdx},${colIdx}`;
            const isVisited = visitedNodes.has(key);
            const isPath = pathNodes.has(key);
            const isVisiting = visitingNode?.row === rowIdx && visitingNode?.col === colIdx;
            const isSource = sourceSet.has(key) && !node.isStart;

            return (
              <GridNode
                key={key}
                row={rowIdx}
                col={colIdx}
                isStart={node.isStart}
                isEnd={node.isEnd}
                isWall={node.isWall}
                isVisited={isVisited}
                isPath={isPath}
                isVisiting={isVisiting}
                isSource={isSource}
                onClick={handleToggleWall}
                disabled={isRunning}
              />
            );
          })
        )}
      </div>
    </div>
  );
};

export default GridDisplay;
