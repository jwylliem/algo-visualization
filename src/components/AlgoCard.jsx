import React from 'react';

const AlgoCard = ({ name, complexity, description, highlight, multiSource }) => {
  const getClassName = () => {
    const classes = ['algo-card'];
    if (highlight) classes.push('highlight');
    if (multiSource) classes.push('multi-source');
    return classes.join(' ');
  };

  return (
    <div className={getClassName()}>
      <div className="algo-name">{name}</div>
      <div className="algo-complexity">{complexity}</div>
      <div className="algo-desc">{description}</div>
    </div>
  );
};

export default AlgoCard;
