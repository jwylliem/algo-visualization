/**
 * Main Application Entry Point
 * Dijkstra's Algorithm Visualizer
 */

// Configuration
const CONFIG = {
    GRID_ROWS: 21,
    GRID_COLS: 35,
    DEFAULT_SPEED: 50,
    DEFAULT_DENSITY: 30,
    DEFAULT_START: { row: 10, col: 2 },
    DEFAULT_END: { row: 10, col: 32 }
};

// Current state
let currentDensity = CONFIG.DEFAULT_DENSITY;

// Global instances
let grid;
let currentAlgorithm;
let currentAlgorithmName = 'dijkstra';
let visualizer;

/**
 * Initialize the application
 */
function init() {
    // Create grid
    grid = new Grid(CONFIG.GRID_ROWS, CONFIG.GRID_COLS);
    
    // Generate the base map with obstacles
    grid.generateBaseMap();
    
    // Set default start and end positions
    grid.setStart(CONFIG.DEFAULT_START.row, CONFIG.DEFAULT_START.col);
    grid.setEnd(CONFIG.DEFAULT_END.row, CONFIG.DEFAULT_END.col);
    
    // Apply initial density
    grid.applyDensity(CONFIG.DEFAULT_DENSITY);
    
    // Create algorithm instance using registry
    currentAlgorithm = AlgorithmRegistry.create(currentAlgorithmName, grid);
    
    // Create visualizer
    visualizer = new Visualizer(grid, '#grid');
    visualizer.render();
    
    // Setup event listeners
    setupEventListeners();
    
    // Update initial stats
    visualizer.updateStats(0, 0);
    visualizer.updateStatus('Ready');
    
    console.log('Dijkstra\'s Algorithm Visualizer initialized');
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Start button
    const startBtn = document.getElementById('startBtn');
    startBtn.addEventListener('click', handleStart);
    
    // Reset button
    const resetBtn = document.getElementById('resetBtn');
    resetBtn.addEventListener('click', handleReset);
    
    // Randomize button
    const randomizeBtn = document.getElementById('randomizeBtn');
    randomizeBtn.addEventListener('click', handleRandomize);
    
    // Speed slider
    const speedSlider = document.getElementById('speedSlider');
    const speedValue = document.getElementById('speedValue');
    
    speedSlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        visualizer.setSpeed(value);
        speedValue.textContent = visualizer.getSpeedLabel(value);
    });
    
    // Set initial speed
    visualizer.setSpeed(CONFIG.DEFAULT_SPEED);
    speedValue.textContent = visualizer.getSpeedLabel(CONFIG.DEFAULT_SPEED);
    
    // Density slider
    const densitySlider = document.getElementById('densitySlider');
    const densityValue = document.getElementById('densityValue');
    
    densitySlider.addEventListener('input', (e) => {
        currentDensity = parseInt(e.target.value);
        densityValue.textContent = `${currentDensity}%`;
    });
    
    // Set initial density display
    densitySlider.value = CONFIG.DEFAULT_DENSITY;
    densityValue.textContent = `${CONFIG.DEFAULT_DENSITY}%`;
    
    // Regenerate button
    const regenerateBtn = document.getElementById('regenerateBtn');
    regenerateBtn.addEventListener('click', handleRegenerate);
    
    // Algorithm dropdown
    const algorithmSelect = document.getElementById('algorithmSelect');
    algorithmSelect.addEventListener('change', (e) => {
        handleAlgorithmChange(e.target.value);
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        switch (e.key.toLowerCase()) {
            case ' ':
            case 'enter':
                e.preventDefault();
                handleStart();
                break;
            case 'r':
                handleReset();
                break;
            case 'n':
                handleRandomize();
                break;
            case 'g':
                handleRegenerate();
                break;
        }
    });
}

/**
 * Handle algorithm selection change
 */
function handleAlgorithmChange(algorithmName) {
    // Stop any running visualization
    visualizer.stop();
    
    // Update algorithm
    currentAlgorithmName = algorithmName;
    currentAlgorithm = AlgorithmRegistry.create(algorithmName, grid);
    
    // Reset visual state
    grid.resetSearch();
    visualizer.updateAll();
    visualizer.updateStats(0, 0);
    
    // Get algorithm info and update status
    const algoInfo = AlgorithmRegistry.get(algorithmName);
    if (algoInfo) {
        visualizer.updateStatus(`${algoInfo.metadata.name} - Ready`);
    }
    
    // Ensure buttons are enabled
    resetButtonStates();
    
    console.log(`Switched to: ${algorithmName}`);
}

/**
 * Handle start button click
 */
async function handleStart() {
    const startBtn = document.getElementById('startBtn');
    const resetBtn = document.getElementById('resetBtn');
    const randomizeBtn = document.getElementById('randomizeBtn');
    const algorithmSelect = document.getElementById('algorithmSelect');
    
    if (visualizer.isRunning) {
        // Already running, do nothing
        return;
    }
    
    // Disable buttons during run
    startBtn.disabled = true;
    randomizeBtn.disabled = true;
    algorithmSelect.disabled = true;
    startBtn.innerHTML = '<span class="btn-icon">⏳</span> Running...';
    
    // Reset before starting
    currentAlgorithm.reset();
    visualizer.updateAll();
    
    // Start visualization
    await visualizer.start(currentAlgorithm);
    
    // Re-enable buttons
    startBtn.disabled = false;
    randomizeBtn.disabled = false;
    algorithmSelect.disabled = false;
    startBtn.innerHTML = '<span class="btn-icon">▶</span> Start';
}

/**
 * Handle reset button click
 */
function handleReset() {
    visualizer.stop();
    currentAlgorithm.reset();
    visualizer.reset();
    
    // Ensure buttons are re-enabled
    resetButtonStates();
}

/**
 * Handle randomize button click
 */
function handleRandomize() {
    visualizer.stop();
    
    // Reset search state
    currentAlgorithm.reset();
    
    // Keep the base map and current density, just randomize start/end
    grid.randomizeStartEnd();
    
    // Re-apply density to ensure path exists with new start/end
    grid.applyDensity(currentDensity);
    
    // Update visual
    visualizer.updateAll();
    visualizer.updateStats(0, 0);
    visualizer.updateStatus('Ready');
    
    // Ensure buttons are re-enabled
    resetButtonStates();
}

/**
 * Handle regenerate button click - regenerates walls with current density
 */
function handleRegenerate() {
    visualizer.stop();
    
    // Reset search state
    currentAlgorithm.reset();
    
    // Regenerate walls with current density
    grid.regenerateWithDensity(currentDensity);
    
    // Update visual
    visualizer.updateAll();
    visualizer.updateStats(0, 0);
    visualizer.updateStatus('Ready');
    
    // Ensure buttons are re-enabled
    resetButtonStates();
    
    // Show confirmation
    const densityValue = document.getElementById('densityValue');
    const originalText = densityValue.textContent;
    densityValue.textContent = '✓ Done!';
    setTimeout(() => {
        densityValue.textContent = originalText;
    }, 500);
}

/**
 * Reset all button states to their default
 */
function resetButtonStates() {
    const startBtn = document.getElementById('startBtn');
    const randomizeBtn = document.getElementById('randomizeBtn');
    const regenerateBtn = document.getElementById('regenerateBtn');
    const algorithmSelect = document.getElementById('algorithmSelect');
    
    startBtn.disabled = false;
    startBtn.innerHTML = '<span class="btn-icon">▶</span> Start';
    randomizeBtn.disabled = false;
    regenerateBtn.disabled = false;
    algorithmSelect.disabled = false;
}

/**
 * Run algorithm instantly (no animation)
 * Useful for testing
 */
function runInstant() {
    currentAlgorithm.reset();
    const result = currentAlgorithm.run();
    visualizer.updateAll();
    visualizer.updateStats(result.nodesVisited, result.pathLength);
    visualizer.updateStatus(result.found ? 'Complete!' : 'No Path!');
    return result;
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);

// Expose for debugging
window.dijkstraApp = {
    grid: () => grid,
    algorithm: () => currentAlgorithm,
    visualizer: () => visualizer,
    registry: AlgorithmRegistry,
    runInstant,
    setAlgorithm: handleAlgorithmChange
};
