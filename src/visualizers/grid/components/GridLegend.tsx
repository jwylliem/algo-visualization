/**
 * Grid Legend Component
 */

import React from 'react';
import type { LegendItem } from '../../../core/types';

interface GridLegendProps {
  items: LegendItem[];
}

const GridLegend: React.FC<GridLegendProps> = ({ items }) => {
  return (
    <div className="legend">
      {items.map((item) => (
        <div key={item.className} className="legend-item">
          <div className={`legend-color ${item.className}`}></div>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
};

export default GridLegend;
