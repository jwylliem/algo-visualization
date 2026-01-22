import React, { useMemo } from 'react';
import Node from './Node';
import { useVisualizer } from '../context/VisualizerContext';

const Grid = () => {
  const {
    grid,
    visitedNodes,
    pathNodes,
    visitingNode,
    sourceNodes,
    toggleWall,
    isRunning
  } = useVisualizer();

  // Convert source nodes array to a Set for O(1) lookups
  const sourceSet = useMemo(() => {
    return new Set(sourceNodes.map(s => `${s.row},${s.col}`));
  }, [sourceNodes]);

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
              <Node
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
                onClick={toggleWall}
                disabled={isRunning}
              />
            );
          })
        )}
      </div>
    </div>
  );
};

export default Grid;
