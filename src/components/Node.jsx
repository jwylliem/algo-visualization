import React, { memo } from 'react';

const Node = memo(({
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
  const handleClick = () => {
    if (!disabled && !isStart && !isEnd) {
      onClick(row, col);
    }
  };

  // Determine class name based on state (order matters for priority)
  const getClassName = () => {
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

Node.displayName = 'Node';

export default Node;
