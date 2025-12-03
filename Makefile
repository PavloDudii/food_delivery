.PHONY: help build up down logs clean migrate test lint format

help:
	@echo "Available commands:"
	@echo "  make build      - Build Docker images"
	@echo "  make up         - Start all services"
	@echo "  make down       - Stop all services"
	@echo "  make logs       - View logs"
	@echo "  make clean      - Remove containers and volumes"
	@echo "  make migrate    - Run database migrations"
	@echo "  make shell      - Open backend shell"
	@echo "  make db-shell   - Open database shell"
	@echo "  make test       - Run tests"
	@echo "  make lint       - Run linting"
	@echo "  make format     - Format code"

build:
	docker-compose build

up:
	docker-compose up -d
	@echo "Services started! API available at http://localhost:8000"
	@echo "API docs at http://localhost:8000/docs"

down:
	docker-compose down

logs:
	docker-compose logs -f

clean:
	docker-compose down -v
	docker system prune -f

migrate:
	docker-compose exec backend alembic upgrade head

migration:
	docker-compose exec backend alembic revision --autogenerate -m "$(name)"

shell:
	docker-compose exec backend sh

db-shell:
	docker-compose exec postgres psql -U postgres -d food_delivery

test:
	docker-compose exec backend pytest

lint:
	docker-compose exec backend ruff check app/

format:
	docker-compose exec backend black app/

restart:
	docker-compose restart backend
