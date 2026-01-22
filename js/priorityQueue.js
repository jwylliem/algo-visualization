/**
 * Priority Queue implementation using a Min-Heap
 * Essential for efficient Dijkstra's algorithm (O(log n) operations)
 */
class PriorityQueue {
    constructor() {
        this.heap = [];
    }

    /**
     * Get parent index
     */
    parent(i) {
        return Math.floor((i - 1) / 2);
    }

    /**
     * Get left child index
     */
    leftChild(i) {
        return 2 * i + 1;
    }

    /**
     * Get right child index
     */
    rightChild(i) {
        return 2 * i + 2;
    }

    /**
     * Swap two elements in the heap
     */
    swap(i, j) {
        [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
    }

    /**
     * Insert a new element with priority
     * @param {Object} element - The element to insert
     * @param {number} priority - The priority (lower = higher priority)
     */
    enqueue(element, priority) {
        const node = { element, priority };
        this.heap.push(node);
        this.bubbleUp(this.heap.length - 1);
    }

    /**
     * Move element up to maintain heap property
     */
    bubbleUp(index) {
        while (index > 0) {
            const parentIdx = this.parent(index);
            if (this.heap[parentIdx].priority <= this.heap[index].priority) {
                break;
            }
            this.swap(parentIdx, index);
            index = parentIdx;
        }
    }

    /**
     * Remove and return the element with highest priority (lowest value)
     * @returns {Object|null} The element with highest priority
     */
    dequeue() {
        if (this.isEmpty()) return null;
        
        const min = this.heap[0];
        const last = this.heap.pop();
        
        if (this.heap.length > 0) {
            this.heap[0] = last;
            this.bubbleDown(0);
        }
        
        return min.element;
    }

    /**
     * Move element down to maintain heap property
     */
    bubbleDown(index) {
        const length = this.heap.length;
        
        while (true) {
            const left = this.leftChild(index);
            const right = this.rightChild(index);
            let smallest = index;
            
            if (left < length && this.heap[left].priority < this.heap[smallest].priority) {
                smallest = left;
            }
            
            if (right < length && this.heap[right].priority < this.heap[smallest].priority) {
                smallest = right;
            }
            
            if (smallest === index) break;
            
            this.swap(index, smallest);
            index = smallest;
        }
    }

    /**
     * Check if queue is empty
     * @returns {boolean}
     */
    isEmpty() {
        return this.heap.length === 0;
    }

    /**
     * Get the size of the queue
     * @returns {number}
     */
    size() {
        return this.heap.length;
    }

    /**
     * Clear the queue
     */
    clear() {
        this.heap = [];
    }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PriorityQueue;
}
