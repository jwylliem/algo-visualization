# Algorithm Visualizer

A React-based web application for visualizing graph traversal and pathfinding algorithms in real-time.

## Features

- **Multiple Algorithms**: Visualize various pathfinding algorithms including:
  - Dijkstra's Algorithm
  - A* (A-Star)
  - BFS (Breadth-First Search)
  - Bidirectional Dijkstra
  - Greedy Best-First Search
  - Fast Dijkstra (Bucket-based)
  - Multi-Source BFS
  - Bounded Multi-Source Dijkstra

- **Interactive Grid**: Click to add/remove walls and obstacles
- **Customizable Settings**: Adjust visualization speed and obstacle density
- **Random Generation**: Randomize start/end points and regenerate mazes

## Project Structure

```
algo-visualization/
├── index.html              # Entry HTML file
├── package.json            # Project dependencies
├── vite.config.js          # Vite configuration
├── src/
│   ├── main.jsx            # Application entry point
│   ├── App.jsx             # Root component
│   ├── components/         # React components
│   │   ├── index.js        # Component exports
│   │   ├── Header.jsx      # App header
│   │   ├── Controls.jsx    # Control panel (buttons, sliders)
│   │   ├── Legend.jsx      # Color legend
│   │   ├── Grid.jsx        # Main visualization grid
│   │   ├── Node.jsx        # Individual grid node
│   │   ├── Stats.jsx       # Statistics display
│   │   ├── InfoPanel.jsx   # Algorithm information panel
│   │   └── AlgoCard.jsx    # Algorithm info card
│   ├── context/            # React context for state management
│   │   └── VisualizerContext.jsx
│   ├── hooks/              # Custom React hooks
│   │   └── index.js        # Hook exports (extensible)
│   ├── utils/              # Utility functions
│   │   ├── index.js        # Utility exports
│   │   ├── algorithms.js   # Algorithm implementations
│   │   ├── gridUtils.js    # Grid manipulation utilities
│   │   └── priorityQueue.js # Priority queue data structure
│   └── styles/             # CSS styles
│       └── index.css       # Global styles
└── public/                 # Static assets
```

## Architecture

### State Management
The application uses React Context (`VisualizerContext`) with `useReducer` for state management. This provides:
- Centralized state for grid, algorithm selection, visualization status
- Clean action-based updates
- Easy access to state throughout component tree

### Component Design
- **Presentational Components**: Header, Legend, Stats, AlgoCard - focused on display
- **Container Components**: Grid, Controls, InfoPanel - interact with context
- **Optimized Rendering**: Node component uses `React.memo` for performance

### Algorithm Implementation
Algorithms are implemented as generator functions, allowing:
- Step-by-step execution for visualization
- Pause/resume capability
- Easy addition of new algorithms

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- make (optional, for Makefile commands)

### Installation & Running

Using **Makefile** (recommended):

```bash
make install    # Install dependencies
make dev        # Start development server
make build      # Build for production
make preview    # Preview production build
make clean      # Remove build artifacts and node_modules
make reinstall  # Clean and reinstall dependencies
make analyze    # Build and show bundle sizes
```

Using **npm** directly:

```bash
npm install     # Install dependencies
npm run dev     # Start development server
npm run build   # Build for production
npm run preview # Preview production build
```

## Extending the Project

### Adding a New Algorithm

1. Create the algorithm class in `src/utils/algorithms.js`:

```javascript
class NewAlgorithm extends PathfindingAlgorithm {
  *runGenerator() {
    // Your algorithm implementation using yield for steps
    yield { type: 'visiting', node: currentNode };
    yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };
    // ...
  }
}
```

2. Register it in the `ALGORITHMS` object:

```javascript
export const ALGORITHMS = {
  // ...existing algorithms
  newAlgo: {
    name: 'New Algorithm',
    description: 'Description here',
    complexity: 'O(n)',
    class: NewAlgorithm,
    category: 'single' // or 'multi'
  }
};
```

### Adding Custom Hooks

Create hooks in `src/hooks/` for reusable logic:

```javascript
// src/hooks/useGridInteraction.js
export const useGridInteraction = (grid) => {
  // Hook implementation
};
```

### Styling

Styles use CSS custom properties (variables) defined in `:root` for easy theming.
Modify `src/styles/index.css` to customize the appearance.

## Technology Stack

- **React 18**: UI library
- **Vite**: Build tool and dev server
- **CSS Custom Properties**: Theming and styling

## License

MIT
