/**
 * Application Entry Point
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { VisualizerProvider } from './context/VisualizerContext';
import './styles/index.css';

// Register visualizers (done automatically via import in context)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <VisualizerProvider defaultVisualizerId="grid">
      <App />
    </VisualizerProvider>
  </React.StrictMode>
);
