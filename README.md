# Algorithm Visualizer

A **React + TypeScript** web application with a **plugin-based architecture** for visualizing algorithms in real-time.

## Features

- **Plugin Architecture**: Easily add new visualizers and algorithms without modifying core code
- **Multiple Algorithms**: Dijkstra, A*, BFS, Bidirectional, Greedy Best-First, Fast Dijkstra
- **Interactive Grid**: Click to add/remove walls and obstacles
- **Customizable Settings**: Adjust visualization speed and obstacle density
- **Type-Safe**: Full TypeScript with strict mode enabled

## Project Structure

```
algo-visualization/
├── index.html                  # Entry HTML file
├── package.json                # Project dependencies & scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite configuration
├── Makefile                    # Development commands
├── src/
│   ├── main.tsx                # Application entry point
│   ├── App.tsx                 # Root component
│   │
│   ├── core/                   # Core framework (don't modify)
│   │   ├── types.ts            # Base types (BaseStep, BaseStats, etc.)
│   │   ├── Algorithm.ts        # Algorithm interface & base class
│   │   ├── Visualizer.ts       # Visualizer interface
│   │   ├── Registry.ts         # Plugin registry
│   │   └── index.ts            # Core exports
│   │
│   ├── algorithms/             # Algorithm implementations
│   │   ├── index.ts            # Algorithm exports
│   │   └── pathfinding/        # Pathfinding algorithms
│   │       ├── types.ts        # Pathfinding-specific types
│   │       ├── utils.ts        # Shared utilities
│   │       ├── BasePathfindingAlgorithm.ts
│   │       ├── Dijkstra.ts
│   │       ├── AStar.ts
│   │       ├── BFS.ts
│   │       ├── GreedyBestFirst.ts
│   │       ├── Bidirectional.ts
│   │       ├── FastDijkstra.ts
│   │       └── index.ts
│   │
│   ├── visualizers/            # Visualizer implementations
│   │   ├── index.ts            # Auto-registers visualizers
│   │   └── grid/               # Grid visualizer
│   │       ├── types.ts        # Grid-specific types
│   │       ├── gridUtils.ts    # Grid utilities
│   │       ├── GridVisualizer.ts
│   │       ├── components/     # Grid-specific components
│   │       │   ├── GridDisplay.tsx
│   │       │   ├── GridNode.tsx
│   │       │   ├── GridControls.tsx
│   │       │   ├── GridStats.tsx
│   │       │   ├── GridInfo.tsx
│   │       │   └── GridLegend.tsx
│   │       └── index.ts
│   │
│   ├── context/                # React context
│   │   └── VisualizerContext.tsx
│   │
│   └── styles/
│       └── index.css
```

## Architecture

### Plugin System

The application uses a **plugin-based architecture** with two main extension points:

1. **Algorithms**: Implement `IAlgorithm<TState, TStep, TStats>` interface
2. **Visualizers**: Implement `IVisualizer<TState, TStep, TStats, TConfig>` interface

### Core Interfaces

```typescript
// Algorithm interface
interface IAlgorithm<TState, TStep, TStats> {
  id: string;
  metadata: AlgorithmMetadata;
  initialize(state: TState): void;
  run(): Generator<TStep, void, unknown>;
  getStats(): TStats;
}

// Visualizer interface
interface IVisualizer<TState, TStep, TStats, TConfig> {
  id: string;
  metadata: VisualizerMetadata;
  createInitialState(config: TConfig): TState;
  processStep(state: TState, step: TStep): TState;
  Component: React.ComponentType<...>;
  ControlsComponent: React.ComponentType<...>;
  // ... more
}
```

### Data Flow

```
User Action → Context → Algorithm.run() → Generator yields Steps → 
Visualizer.processStep() → State Update → Component Re-render
```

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
make build      # Build for production (with type check)
make preview    # Preview production build
make typecheck  # Run TypeScript type checking
make clean      # Remove build artifacts and node_modules
make reinstall  # Clean and reinstall dependencies
make analyze    # Build and show bundle sizes
```

Using **npm** directly:

```bash
npm install       # Install dependencies
npm run dev       # Start development server
npm run build     # Type check and build for production
npm run preview   # Preview production build
npm run typecheck # Run TypeScript type checking only
```

## Extending the Project

### Adding a New Pathfinding Algorithm

1. Create a new file in `src/algorithms/pathfinding/`:

```typescript
// src/algorithms/pathfinding/MyAlgorithm.ts
import { BasePathfindingAlgorithm } from './BasePathfindingAlgorithm';
import type { AlgorithmMetadata } from '../../core/types';
import type { PathfindingStep } from './types';

export class MyAlgorithm extends BasePathfindingAlgorithm {
  readonly id = 'myAlgorithm';
  readonly metadata: AlgorithmMetadata = {
    id: 'myAlgorithm',
    name: 'My Algorithm',
    description: 'Description here',
    complexity: 'O(n)',
    category: 'pathfinding'
  };

  *run(): Generator<PathfindingStep, void, unknown> {
    // Initialize
    yield { type: 'init', message: 'Starting...' };
    
    // Your algorithm logic with yields
    yield { type: 'visiting', node: currentNode };
    yield { type: 'visited', node: currentNode, count: this.visitedNodesInOrder.length };
    
    // Finalize
    yield* this.finalizePath();
  }
}
```

2. Register in `src/algorithms/pathfinding/index.ts`:

```typescript
export { MyAlgorithm } from './MyAlgorithm';

// Add to PATHFINDING_ALGORITHMS
myAlgorithm: {
  metadata: new MyAlgorithm().metadata,
  factory: () => new MyAlgorithm()
}
```

### Adding a New Visualizer Type

1. Create a new directory in `src/visualizers/`:

```
src/visualizers/sorting/
├── types.ts           # Define SortingState, SortingStep, etc.
├── SortingVisualizer.ts
├── components/
│   ├── SortingDisplay.tsx
│   ├── SortingControls.tsx
│   └── index.ts
└── index.ts
```

2. Implement the `IVisualizer` interface:

```typescript
// src/visualizers/sorting/SortingVisualizer.ts
import type { IVisualizer } from '../../core/Visualizer';

export class SortingVisualizer implements IVisualizer<
  SortingState, SortingStep, SortingStats, SortingConfig
> {
  readonly id = 'sorting';
  readonly metadata = { ... };
  
  createInitialState(config: SortingConfig): SortingState { ... }
  processStep(state: SortingState, step: SortingStep): SortingState { ... }
  // ... implement all interface methods
}
```

3. Register in `src/visualizers/index.ts`:

```typescript
import { sortingVisualizer } from './sorting';

export function registerVisualizers(): void {
  registry.register(gridVisualizer);
  registry.register(sortingVisualizer);  // Add new visualizer
}
```

### Styling

Styles use CSS custom properties (variables) defined in `:root` for easy theming.
Modify `src/styles/index.css` to customize the appearance.

## Technology Stack

- **React 18**: UI library with hooks and context
- **TypeScript 5**: Type-safe JavaScript with strict mode
- **Vite 5**: Fast build tool and dev server
- **CSS Custom Properties**: Theming and styling

## Key Design Patterns

### Generator-based Algorithms
Algorithms use JavaScript generators (`function*`) for step-by-step execution:
- Yields control back to the visualizer after each step
- Enables pause/resume and speed control
- Memory efficient for large datasets

### Plugin Registry
Visualizers are registered at runtime:
```typescript
registry.register(myVisualizer);
```

### State Processing
Each visualizer defines how to process algorithm steps:
```typescript
processStep(state: TState, step: TStep): TState {
  // Transform state based on step type
  return newState;
}
```

## Extending the Framework

| Extension Type | Location | Interface |
|---------------|----------|-----------|
| New Algorithm | `src/algorithms/<type>/` | `IAlgorithm` |
| New Visualizer | `src/visualizers/<name>/` | `IVisualizer` |
| Shared Utils | `src/algorithms/<type>/utils.ts` | - |

## License

MIT
