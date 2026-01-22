# Algorithm Visualizer - Makefile
# ================================

# Default port settings
PORT ?= 5173
PREVIEW_PORT ?= 4173

.PHONY: help install dev build preview clean lint lint-fix lint-report test test-watch test-coverage typecheck

# Default target
help:
	@echo "Algorithm Visualizer - Available Commands"
	@echo "=========================================="
	@echo ""
	@echo "  make install       - Install dependencies"
	@echo "  make dev           - Start development server (port $(PORT))"
	@echo "  make build         - Build for production (with type check)"
	@echo "  make preview       - Preview production build (port $(PREVIEW_PORT))"
	@echo "  make typecheck     - Run TypeScript type checking"
	@echo "  make lint          - Run ESLint"
	@echo "  make lint-fix      - Run ESLint with auto-fix"
	@echo "  make lint-report   - Generate ESLint JSON report"
	@echo "  make test          - Run tests once"
	@echo "  make test-watch    - Run tests in watch mode"
	@echo "  make test-coverage - Run tests with coverage"
	@echo "  make clean         - Remove build artifacts and node_modules"
	@echo "  make reinstall     - Clean and reinstall dependencies"
	@echo ""
	@echo "Custom port examples:"
	@echo "  make dev PORT=8080"
	@echo "  make preview PREVIEW_PORT=8000"
	@echo ""

# Install dependencies
install:
	@echo "📦 Installing dependencies..."
	npm install

# Start development server (exposed to network)
dev:
	@echo "🚀 Starting development server on http://0.0.0.0:$(PORT)"
	@echo "   Access from host machine using container/VM IP"
	npm run dev -- --port $(PORT) --host 0.0.0.0

# Build for production
build:
	@echo "🔨 Building for production..."
	npm run build

# Preview production build (exposed to network)
preview: build
	@echo "👀 Previewing production build on http://0.0.0.0:$(PREVIEW_PORT)"
	npm run preview -- --port $(PREVIEW_PORT) --host 0.0.0.0

# Clean build artifacts
clean:
	@echo "🧹 Cleaning build artifacts..."
	rm -rf dist
	rm -rf node_modules
	@echo "✨ Clean complete"

# Reinstall dependencies
reinstall: clean install
	@echo "✅ Reinstall complete"

# TypeScript type checking
typecheck:
	@echo "🔍 Running TypeScript type check..."
	npm run typecheck

# Run ESLint
lint:
	@echo "🔍 Running ESLint..."
	npm run lint

# Run ESLint with auto-fix
lint-fix:
	@echo "🔧 Running ESLint with auto-fix..."
	npm run lint:fix

# Generate ESLint JSON report
lint-report:
	@echo "📊 Generating ESLint report..."
	npm run lint:report
	@echo "Report saved to eslint-report.json"

# Run tests once
test:
	@echo "🧪 Running tests..."
	npm run test

# Run tests in watch mode
test-watch:
	@echo "🧪 Running tests in watch mode..."
	npm run test:watch

# Run tests with coverage
test-coverage:
	@echo "🧪 Running tests with coverage..."
	npm run test:coverage

# Build and analyze bundle size
analyze: build
	@echo "📊 Build complete. Bundle sizes:"
	@ls -lh dist/assets/*.js dist/assets/*.css 2>/dev/null || echo "No assets found"

# Show network info to help find the right IP
network-info:
	@echo "🌐 Network Information:"
	@echo "========================"
	@hostname -I 2>/dev/null || ip addr show 2>/dev/null | grep 'inet ' | awk '{print $$2}' || echo "Could not determine IP"
	@echo ""
	@echo "Use one of these IPs to access from your host machine:"
	@echo "  http://<IP>:$(PORT)"
