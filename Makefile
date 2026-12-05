.PHONY: start stop restart status help

PORT = 8000
PIDFILE = .server.pid

start:
	@if [ -f $(PIDFILE) ]; then \
		PID=$$(cat $(PIDFILE)); \
		if ps -p $$PID > /dev/null 2>&1; then \
			echo "Server is already running (PID: $$PID)"; \
			exit 1; \
		else \
			echo "Cleaning up stale PID file..."; \
			rm $(PIDFILE); \
		fi; \
	fi
	@if lsof -ti:$(PORT) > /dev/null 2>&1; then \
		echo "Port $(PORT) is already in use. Please stop the existing server first."; \
		echo "Run 'make stop' or kill the process using port $(PORT)"; \
		exit 1; \
	fi
	@echo "Starting server on port $(PORT)..."
	@python3 -m http.server $(PORT) > /dev/null 2>&1 & \
	echo $$! > $(PIDFILE); \
	echo "Server started! PID: $$(cat $(PIDFILE))"; \
	echo "Open http://localhost:$(PORT) in your browser"

stop:
	@if [ ! -f $(PIDFILE) ]; then \
		echo "Server is not running"; \
		exit 1; \
	fi
	@PID=$$(cat $(PIDFILE)); \
	if ps -p $$PID > /dev/null 2>&1; then \
		kill $$PID; \
		rm $(PIDFILE); \
		echo "Server stopped (PID: $$PID)"; \
	else \
		echo "Server process not found, cleaning up PID file"; \
		rm $(PIDFILE); \
	fi

restart: stop start

status:
	@if [ -f $(PIDFILE) ]; then \
		PID=$$(cat $(PIDFILE)); \
		if ps -p $$PID > /dev/null 2>&1; then \
			echo "Server is running (PID: $$PID) on port $(PORT)"; \
		else \
			echo "Server PID file exists but process is not running"; \
			rm $(PIDFILE); \
		fi; \
	else \
		echo "Server is not running"; \
	fi

help:
	@echo "Available commands:"
	@echo "  make start   - Start the web server on port $(PORT)"
	@echo "  make stop    - Stop the web server"
	@echo "  make restart - Restart the web server"
	@echo "  make status  - Check if the server is running"
	@echo "  make help    - Show this help message"

