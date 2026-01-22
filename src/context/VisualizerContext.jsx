import React, { createContext, useContext, useReducer, useCallback, useRef } from 'react';
import {
  createGrid,
  generateBaseWalls,
  applyDensity,
  resetSearch,
  toggleWall,
  randomizeStartEnd,
} from '../utils/gridUtils';
import { createAlgorithm, ALGORITHMS } from '../utils/algorithms';

// Configuration
const CONFIG = {
  GRID_ROWS: 21,
  GRID_COLS: 35,
  DEFAULT_SPEED: 50,
  DEFAULT_DENSITY: 30,
  DEFAULT_START: { row: 10, col: 2 },
  DEFAULT_END: { row: 10, col: 32 }
};

// Initial state
const createInitialState = () => {
  let grid = createGrid(CONFIG.GRID_ROWS, CONFIG.GRID_COLS);
  const baseWalls = generateBaseWalls(CONFIG.GRID_ROWS, CONFIG.GRID_COLS);
  const startPos = CONFIG.DEFAULT_START;
  const endPos = CONFIG.DEFAULT_END;

  // Set start and end
  grid[startPos.row][startPos.col] = { ...grid[startPos.row][startPos.col], isStart: true };
  grid[endPos.row][endPos.col] = { ...grid[endPos.row][endPos.col], isEnd: true };

  // Apply density
  grid = applyDensity(grid, baseWalls, CONFIG.DEFAULT_DENSITY, startPos, endPos);

  return {
    grid,
    baseWalls,
    startPos,
    endPos,
    selectedAlgorithm: 'dijkstra',
    speed: CONFIG.DEFAULT_SPEED,
    density: CONFIG.DEFAULT_DENSITY,
    isRunning: false,
    status: 'Ready',
    nodesVisited: 0,
    pathLength: 0,
    visitedNodes: new Set(),
    pathNodes: new Set(),
    visitingNode: null,
    sourceNodes: []
  };
};

// Action types
const ACTIONS = {
  SET_GRID: 'SET_GRID',
  SET_ALGORITHM: 'SET_ALGORITHM',
  SET_SPEED: 'SET_SPEED',
  SET_DENSITY: 'SET_DENSITY',
  SET_RUNNING: 'SET_RUNNING',
  SET_STATUS: 'SET_STATUS',
  UPDATE_STATS: 'UPDATE_STATS',
  TOGGLE_WALL: 'TOGGLE_WALL',
  RESET: 'RESET',
  RANDOMIZE: 'RANDOMIZE',
  REGENERATE: 'REGENERATE',
  MARK_VISITED: 'MARK_VISITED',
  MARK_VISITING: 'MARK_VISITING',
  MARK_PATH: 'MARK_PATH',
  SET_SOURCES: 'SET_SOURCES',
  CLEAR_VISUALIZATION: 'CLEAR_VISUALIZATION'
};

// Reducer
const visualizerReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_GRID:
      return { ...state, grid: action.payload };

    case ACTIONS.SET_ALGORITHM:
      return {
        ...state,
        selectedAlgorithm: action.payload,
        status: `${ALGORITHMS[action.payload].name} - Ready`,
        nodesVisited: 0,
        pathLength: 0,
        visitedNodes: new Set(),
        pathNodes: new Set(),
        visitingNode: null,
        sourceNodes: []
      };

    case ACTIONS.SET_SPEED:
      return { ...state, speed: action.payload };

    case ACTIONS.SET_DENSITY:
      return { ...state, density: action.payload };

    case ACTIONS.SET_RUNNING:
      return { ...state, isRunning: action.payload };

    case ACTIONS.SET_STATUS:
      return { ...state, status: action.payload };

    case ACTIONS.UPDATE_STATS:
      return {
        ...state,
        nodesVisited: action.payload.nodesVisited ?? state.nodesVisited,
        pathLength: action.payload.pathLength ?? state.pathLength
      };

    case ACTIONS.TOGGLE_WALL: {
      const { row, col } = action.payload;
      const newGrid = toggleWall(state.grid, row, col);
      return { ...state, grid: newGrid };
    }

    case ACTIONS.RESET: {
      const resetGrid = resetSearch(state.grid);
      return {
        ...state,
        grid: resetGrid,
        status: 'Ready',
        nodesVisited: 0,
        pathLength: 0,
        visitedNodes: new Set(),
        pathNodes: new Set(),
        visitingNode: null,
        sourceNodes: []
      };
    }

    case ACTIONS.RANDOMIZE: {
      const { grid: newGrid, startPos, endPos } = randomizeStartEnd(state.grid);
      const gridWithDensity = applyDensity(newGrid, state.baseWalls, state.density, startPos, endPos);
      return {
        ...state,
        grid: gridWithDensity,
        startPos,
        endPos,
        status: 'Ready',
        nodesVisited: 0,
        pathLength: 0,
        visitedNodes: new Set(),
        pathNodes: new Set(),
        visitingNode: null,
        sourceNodes: []
      };
    }

    case ACTIONS.REGENERATE: {
      const newGrid = applyDensity(
        resetSearch(state.grid),
        state.baseWalls,
        state.density,
        state.startPos,
        state.endPos
      );
      return {
        ...state,
        grid: newGrid,
        status: 'Ready',
        nodesVisited: 0,
        pathLength: 0,
        visitedNodes: new Set(),
        pathNodes: new Set(),
        visitingNode: null,
        sourceNodes: []
      };
    }

    case ACTIONS.MARK_VISITED: {
      const newVisited = new Set(state.visitedNodes);
      newVisited.add(`${action.payload.row},${action.payload.col}`);
      return {
        ...state,
        visitedNodes: newVisited,
        nodesVisited: newVisited.size
      };
    }

    case ACTIONS.MARK_VISITING:
      return { ...state, visitingNode: action.payload };

    case ACTIONS.MARK_PATH: {
      const newPath = new Set(state.pathNodes);
      newPath.add(`${action.payload.row},${action.payload.col}`);
      return {
        ...state,
        pathNodes: newPath,
        pathLength: newPath.size
      };
    }

    case ACTIONS.SET_SOURCES:
      return { ...state, sourceNodes: action.payload };

    case ACTIONS.CLEAR_VISUALIZATION:
      return {
        ...state,
        visitedNodes: new Set(),
        pathNodes: new Set(),
        visitingNode: null,
        nodesVisited: 0,
        pathLength: 0,
        sourceNodes: []
      };

    default:
      return state;
  }
};

// Context
const VisualizerContext = createContext(null);

// Provider component
export const VisualizerProvider = ({ children }) => {
  const [state, dispatch] = useReducer(visualizerReducer, null, createInitialState);
  const animationRef = useRef(null);
  const generatorRef = useRef(null);

  // Get speed delay
  const getSpeedDelay = useCallback((speed) => {
    return Math.max(5, 200 - (speed * 2));
  }, []);

  // Get speed label
  const getSpeedLabel = useCallback((speed) => {
    if (speed < 25) return 'Slow';
    if (speed < 50) return 'Medium';
    if (speed < 75) return 'Fast';
    return 'Very Fast';
  }, []);

  // Actions
  const setAlgorithm = useCallback((algorithm) => {
    dispatch({ type: ACTIONS.SET_ALGORITHM, payload: algorithm });
  }, []);

  const setSpeed = useCallback((speed) => {
    dispatch({ type: ACTIONS.SET_SPEED, payload: speed });
  }, []);

  const setDensity = useCallback((density) => {
    dispatch({ type: ACTIONS.SET_DENSITY, payload: density });
  }, []);

  const handleToggleWall = useCallback((row, col) => {
    if (state.isRunning) return;
    dispatch({ type: ACTIONS.TOGGLE_WALL, payload: { row, col } });
  }, [state.isRunning]);

  const reset = useCallback(() => {
    if (animationRef.current) {
      clearTimeout(animationRef.current);
      animationRef.current = null;
    }
    dispatch({ type: ACTIONS.SET_RUNNING, payload: false });
    dispatch({ type: ACTIONS.RESET });
  }, []);

  const randomize = useCallback(() => {
    if (animationRef.current) {
      clearTimeout(animationRef.current);
      animationRef.current = null;
    }
    dispatch({ type: ACTIONS.SET_RUNNING, payload: false });
    dispatch({ type: ACTIONS.RANDOMIZE });
  }, []);

  const regenerate = useCallback(() => {
    if (animationRef.current) {
      clearTimeout(animationRef.current);
      animationRef.current = null;
    }
    dispatch({ type: ACTIONS.SET_RUNNING, payload: false });
    dispatch({ type: ACTIONS.REGENERATE });
  }, []);

  const stop = useCallback(() => {
    if (animationRef.current) {
      clearTimeout(animationRef.current);
      animationRef.current = null;
    }
    dispatch({ type: ACTIONS.SET_RUNNING, payload: false });
    dispatch({ type: ACTIONS.SET_STATUS, payload: 'Stopped' });
  }, []);

  const start = useCallback(async () => {
    if (state.isRunning) return;

    // Clear previous visualization
    dispatch({ type: ACTIONS.CLEAR_VISUALIZATION });
    dispatch({ type: ACTIONS.SET_RUNNING, payload: true });
    dispatch({ type: ACTIONS.SET_STATUS, payload: 'Running...' });

    // Get current grid state for algorithm
    const currentGrid = state.grid.map(row => row.map(node => ({ ...node })));

    // Create algorithm
    const algorithm = createAlgorithm(
      state.selectedAlgorithm,
      currentGrid,
      state.startPos,
      state.endPos
    );

    if (!algorithm) {
      dispatch({ type: ACTIONS.SET_STATUS, payload: 'Error: Algorithm not found' });
      dispatch({ type: ACTIONS.SET_RUNNING, payload: false });
      return;
    }

    // Get generator
    generatorRef.current = algorithm.runGenerator();

    // Run animation
    const animate = () => {
      const result = generatorRef.current.next();

      if (result.done) {
        dispatch({ type: ACTIONS.SET_RUNNING, payload: false });
        return;
      }

      const step = result.value;

      // Process step
      switch (step.type) {
        case 'init':
          if (step.sources) {
            dispatch({ type: ACTIONS.SET_SOURCES, payload: step.sources });
          }
          break;

        case 'visiting':
          dispatch({ type: ACTIONS.MARK_VISITING, payload: { row: step.node.row, col: step.node.col } });
          break;

        case 'visited':
          dispatch({ type: ACTIONS.MARK_VISITED, payload: { row: step.node.row, col: step.node.col } });
          dispatch({ type: ACTIONS.MARK_VISITING, payload: null });
          break;

        case 'found':
          dispatch({ type: ACTIONS.SET_STATUS, payload: 'Path Found!' });
          break;

        case 'path':
          dispatch({ type: ACTIONS.MARK_PATH, payload: { row: step.node.row, col: step.node.col } });
          break;

        case 'complete':
          dispatch({ type: ACTIONS.SET_RUNNING, payload: false });
          if (step.found) {
            dispatch({ type: ACTIONS.SET_STATUS, payload: 'Complete!' });
          } else {
            dispatch({ type: ACTIONS.SET_STATUS, payload: step.message || 'No Path!' });
          }
          return;

        case 'trapped':
        case 'error':
          dispatch({ type: ACTIONS.SET_RUNNING, payload: false });
          dispatch({ type: ACTIONS.SET_STATUS, payload: step.message || 'No Path!' });
          return;
      }

      // Determine delay
      let delay = getSpeedDelay(state.speed);
      if (step.type === 'path') {
        delay = Math.max(30, delay * 1.5);
      } else if (step.type === 'complete') {
        delay = 0;
      }

      animationRef.current = setTimeout(animate, delay);
    };

    animate();
  }, [state.isRunning, state.grid, state.selectedAlgorithm, state.startPos, state.endPos, state.speed, getSpeedDelay]);

  const value = {
    // State
    ...state,
    config: CONFIG,

    // Actions
    setAlgorithm,
    setSpeed,
    setDensity,
    toggleWall: handleToggleWall,
    reset,
    randomize,
    regenerate,
    start,
    stop,

    // Helpers
    getSpeedLabel,
    algorithms: ALGORITHMS
  };

  return (
    <VisualizerContext.Provider value={value}>
      {children}
    </VisualizerContext.Provider>
  );
};

// Hook to use the context
export const useVisualizer = () => {
  const context = useContext(VisualizerContext);
  if (!context) {
    throw new Error('useVisualizer must be used within a VisualizerProvider');
  }
  return context;
};

export default VisualizerContext;
