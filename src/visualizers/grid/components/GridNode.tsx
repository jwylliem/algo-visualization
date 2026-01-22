/**
 * Grid Node Component
 */

import React, { memo } from 'react';

interface GridNodeProps {
  row: number;
  col: number;
  isStart: boolean;
  isEnd: boolean;
  isWall: boolean;
  isVisited: boolean;
  isPath: boolean;
  isVisiting: boolean;
  isSource: boolean;
  onClick: (row: number, col: number) => void;
  disabled: boolean;
}

const GridNode: React.FC<GridNodeProps> = memo(({
  row,
  col,
  isStart,
  isEnd,
  isWall,
  isVisited,
  isPath,
  isVisiting,
  isSource,
  onClick,
  disabled
}) => {
  const handleClick = (): void => {
    if (!disabled && !isStart && !isEnd) {
      onClick(row, col);
    }
  };

  const getClassName = (): string => {
    const classes = ['node'];

    if (isStart) {
      classes.push('start');
    } else if (isEnd) {
      classes.push('end');
    } else if (isSource) {
      classes.push('source');
    } else if (isPath) {
      classes.push('path');
    } else if (isVisiting) {
      classes.push('visiting');
    } else if (isVisited) {
      classes.push('visited');
    } else if (isWall) {
      classes.push('wall');
    }

    return classes.join(' ');
  };

  return (
    <div
      className={getClassName()}
      data-row={row}
      data-col={col}
      onClick={handleClick}
    />
  );
});

GridNode.displayName = 'GridNode';

export default GridNode;
