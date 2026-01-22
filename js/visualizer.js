/**
 * Visualizer
 * Handles DOM rendering and animation of the algorithm
 */
class Visualizer {
    constructor(grid, containerSelector) {
        this.grid = grid;
        this.container = document.querySelector(containerSelector);
        this.nodeElements = [];
        this.animationSpeed = 50; // milliseconds between steps
        this.isRunning = false;
        this.isPaused = false;
        this.animationGenerator = null;
        this.animationTimeout = null;
        this.animationResolve = null; // Store resolve function to force-complete
        
        // Stats elements
        this.statsElements = {
            nodesVisited: document.getElementById('nodesVisited'),
            pathLength: document.getElementById('pathLength'),
            status: document.getElementById('status')
        };
    }

    /**
     * Render the grid to the DOM
     */
    render() {
        this.container.innerHTML = '';
        this.container.style.gridTemplateColumns = `repeat(${this.grid.cols}, 1fr)`;
        this.nodeElements = [];
        
        for (let row = 0; row < this.grid.rows; row++) {
            const rowElements = [];
            for (let col = 0; col < this.grid.cols; col++) {
                const node = this.grid.getNode(row, col);
                const element = this.createNodeElement(node);
                this.container.appendChild(element);
                rowElements.push(element);
            }
            this.nodeElements.push(rowElements);
        }
    }

    /**
     * Create a DOM element for a node
     */
    createNodeElement(node) {
        const element = document.createElement('div');
        element.className = 'node';
        element.dataset.row = node.row;
        element.dataset.col = node.col;
        
        this.updateNodeElement(element, node);
        
        // Add click handler for toggling walls
        element.addEventListener('click', () => {
            if (!this.isRunning) {
                this.grid.toggleWall(node.row, node.col);
                this.updateNodeElement(element, node);
            }
        });
        
        return element;
    }

    /**
     * Update a node element's classes based on node state
     */
    updateNodeElement(element, node) {
        // Reset classes
        element.className = 'node';
        
        // Apply state classes (order matters for priority)
        if (node.isStart) {
            element.classList.add('start');
        } else if (node.isEnd) {
            element.classList.add('end');
        } else if (node.isSource) {
            element.classList.add('source');
        } else if (node.isPath) {
            element.classList.add('path');
        } else if (node.isVisited) {
            element.classList.add('visited');
        } else if (node.isWall) {
            element.classList.add('wall');
        }
    }

    /**
     * Get the DOM element for a node
     */
    getNodeElement(row, col) {
        if (this.nodeElements[row] && this.nodeElements[row][col]) {
            return this.nodeElements[row][col];
        }
        return null;
    }

    /**
     * Update all node elements to reflect current grid state
     */
    updateAll() {
        for (let row = 0; row < this.grid.rows; row++) {
            for (let col = 0; col < this.grid.cols; col++) {
                const node = this.grid.getNode(row, col);
                const element = this.getNodeElement(row, col);
                if (element) {
                    this.updateNodeElement(element, node);
                }
            }
        }
    }

    /**
     * Set animation speed
     * @param {number} value - Speed value from 1-100
     */
    setSpeed(value) {
        // Convert to delay (higher value = faster = lower delay)
        // Range: 200ms (slowest) to 5ms (fastest)
        this.animationSpeed = Math.max(5, 200 - (value * 2));
    }

    /**
     * Get speed label based on value
     */
    getSpeedLabel(value) {
        if (value < 25) return 'Slow';
        if (value < 50) return 'Medium';
        if (value < 75) return 'Fast';
        return 'Very Fast';
    }

    /**
     * Start the Dijkstra visualization
     */
    async start(dijkstra) {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.isPaused = false;
        this.updateStatus('Running...');
        
        // Reset visual state
        this.grid.resetSearch();
        this.updateAll();
        
        // Create generator
        this.animationGenerator = dijkstra.runGenerator();
        
        // Run animation
        await this.runAnimation();
    }

    /**
     * Run the animation loop
     */
    async runAnimation() {
        return new Promise((resolve) => {
            // Store resolve so we can force-complete from stop()
            this.animationResolve = resolve;
            
            const animate = () => {
                if (!this.isRunning || this.isPaused) {
                    this.animationResolve = null;
                    resolve();
                    return;
                }
                
                const result = this.animationGenerator.next();
                
                if (result.done) {
                    this.isRunning = false;
                    this.animationResolve = null;
                    resolve();
                    return;
                }
                
                const step = result.value;
                this.processStep(step);
                
                // Determine delay based on step type
                let delay = this.animationSpeed;
                if (step.type === 'path') {
                    delay = Math.max(30, this.animationSpeed * 1.5);
                } else if (step.type === 'complete') {
                    delay = 0;
                }
                
                this.animationTimeout = setTimeout(animate, delay);
            };
            
            animate();
        });
    }

    /**
     * Process a single step of the algorithm
     */
    processStep(step) {
        switch (step.type) {
            case 'init':
                this.updateStats(0, 0);
                break;
                
            case 'visiting':
                const visitingElement = this.getNodeElement(step.node.row, step.node.col);
                if (visitingElement && !step.node.isStart && !step.node.isEnd) {
                    visitingElement.classList.add('visiting');
                }
                break;
                
            case 'visited':
                const visitedElement = this.getNodeElement(step.node.row, step.node.col);
                if (visitedElement) {
                    visitedElement.classList.remove('visiting');
                    if (!step.node.isStart && !step.node.isEnd) {
                        visitedElement.classList.add('visited');
                    }
                }
                this.updateStats(step.count, 0);
                break;
                
            case 'update':
                // Could add distance label visualization here
                break;
                
            case 'found':
                this.updateStatus('Path Found!');
                break;
                
            case 'path':
                const pathElement = this.getNodeElement(step.node.row, step.node.col);
                if (pathElement && !step.node.isStart && !step.node.isEnd) {
                    pathElement.classList.remove('visited');
                    pathElement.classList.add('path');
                }
                this.updateStats(null, step.index + 1);
                break;
                
            case 'complete':
                this.isRunning = false;
                if (step.found) {
                    this.updateStatus('Complete!');
                    this.updateStats(step.nodesVisited, step.pathLength);
                } else {
                    this.updateStatus('No Path!');
                }
                break;
                
            case 'trapped':
            case 'error':
                this.isRunning = false;
                this.updateStatus('No Path!');
                break;
        }
    }

    /**
     * Stop the visualization
     */
    stop() {
        this.isRunning = false;
        this.isPaused = false;
        
        // Clear any pending timeout
        if (this.animationTimeout) {
            clearTimeout(this.animationTimeout);
            this.animationTimeout = null;
        }
        
        // Force-resolve the animation promise so handleStart() completes
        if (this.animationResolve) {
            this.animationResolve();
            this.animationResolve = null;
        }
    }

    /**
     * Reset the visualization
     */
    reset() {
        this.stop();
        this.grid.resetSearch();
        this.updateAll();
        this.updateStats(0, 0);
        this.updateStatus('Ready');
    }

    /**
     * Update statistics display
     */
    updateStats(nodesVisited, pathLength) {
        if (this.statsElements.nodesVisited && nodesVisited !== null) {
            this.statsElements.nodesVisited.textContent = nodesVisited;
        }
        if (this.statsElements.pathLength && pathLength !== null) {
            this.statsElements.pathLength.textContent = pathLength;
        }
    }

    /**
     * Update status display
     */
    updateStatus(status) {
        if (this.statsElements.status) {
            this.statsElements.status.textContent = status;
        }
    }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Visualizer;
}
