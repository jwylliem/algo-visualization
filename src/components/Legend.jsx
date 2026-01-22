import React from 'react';

const Legend = () => {
  const legendItems = [
    { className: 'start', label: 'Start Node' },
    { className: 'end', label: 'End Node' },
    { className: 'source', label: 'Extra Source' },
    { className: 'wall', label: 'Wall/Obstacle' },
    { className: 'visited', label: 'Visited' },
    { className: 'path', label: 'Shortest Path' }
  ];

  return (
    <div className="legend">
      {legendItems.map((item) => (
        <div key={item.className} className="legend-item">
          <div className={`legend-color ${item.className}`}></div>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
};

export default Legend;
