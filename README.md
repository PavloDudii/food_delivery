# Food Delivery Service

A full-stack food delivery application built with FastAPI, PostgreSQL, and React.

## Features

### Customer Features
- Browse restaurants by cuisine type, rating, delivery time
- View restaurant menus and dish details
- Create orders with multiple items
- Choose delivery options (Standard, Express, Pickup)
- Multiple payment methods (Cash, Online, Card)
- Track order status in real-time
- View order history
- One-click reorder functionality
- Loyalty points system
- Premium membership with benefits

### Restaurant Owner Features
- Manage restaurant information
- Create and update menu items
- View and manage incoming orders
- Update order status
- View analytics and ratings

### Admin Features
- User management
- Restaurant approval and management
- System-wide oversight

## Technology Stack

### Backend
- **FastAPI** - Modern, fast web framework
- **PostgreSQL** - Relational database
- **SQLAlchemy** - ORM with async support
- **Alembic** - Database migrations
- **Pydantic** - Data validation
- **Poetry** - Dependency management
- **Docker** - Containerization

### Architecture & Design Patterns

The application implements several software design patterns:

1. **Repository Pattern** - Data access abstraction
2. **Strategy Pattern** - Payment and delivery strategies
3. **Factory Pattern** - Creating payment and delivery handlers
4. **Observer Pattern** - Order status notifications
5. **Builder Pattern** - Complex order construction
6. **Dependency Injection** - Service and repository management
7. **Singleton Pattern** - Configuration and database engine

### SOLID Principles
- Single Responsibility Principle
- Open/Closed Principle
- Liskov Substitution Principle
- Interface Segregation Principle
- Dependency Inversion Principle

## Getting Started

### Prerequisites
- Docker and Docker Compose
- Python 3.11+
- Poetry (optional, for local development)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd food_delivery
```

2. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Start the application with Docker Compose:
```bash
docker-compose up --build
```

4. The API will be available at:
- API: http://localhost:8000
- API Documentation: http://localhost:8000/docs
- Alternative API Docs: http://localhost:8000/redoc

### Database Migrations

Migrations are automatically run on startup. To create new migrations:

```bash
# Enter the backend container
docker-compose exec backend sh

# Create a new migration
alembic revision --autogenerate -m "Description of changes"

# Apply migrations
alembic upgrade head
```

### Local Development

1. Install dependencies with Poetry:
```bash
cd backend
poetry install
```

2. Activate virtual environment:
```bash
poetry shell
```

3. Run the development server:
```bash
uvicorn app.main:app --reload
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token

### Users
- `GET /api/users/me` - Get current user info
- `PUT /api/users/me` - Update current user
- `GET /api/users/` - List all users (admin only)

### Restaurants
- `POST /api/restaurants/` - Create restaurant
- `GET /api/restaurants/` - List all restaurants
- `POST /api/restaurants/filter` - Filter restaurants
- `GET /api/restaurants/{id}` - Get restaurant details
- `PUT /api/restaurants/{id}` - Update restaurant
- `DELETE /api/restaurants/{id}` - Delete restaurant

### Dishes
- `POST /api/dishes/` - Create dish
- `GET /api/dishes/restaurant/{id}` - Get restaurant dishes
- `GET /api/dishes/{id}` - Get dish details
- `PUT /api/dishes/{id}` - Update dish
- `DELETE /api/dishes/{id}` - Delete dish

### Orders
- `POST /api/orders/` - Create order
- `GET /api/orders/my` - Get user's orders
- `GET /api/orders/{id}` - Get order details
- `PUT /api/orders/{id}/status` - Update order status
- `POST /api/orders/{id}/reorder` - Reorder previous order

## Project Structure

```
food_delivery/
├── backend/
│   ├── app/
│   │   ├── api/              # API endpoints
│   │   │   ├── auth.py
│   │   │   ├── users.py
│   │   │   ├── restaurants.py
│   │   │   ├── dishes.py
│   │   │   └── orders.py
│   │   ├── core/             # Core configuration
│   │   │   ├── config.py
│   │   │   └── security.py
│   │   ├── db/               # Database setup
│   │   │   └── base.py
│   │   ├── models/           # SQLAlchemy models
│   │   │   ├── user.py
│   │   │   ├── restaurant.py
│   │   │   ├── dish.py
│   │   │   ├── order.py
│   │   │   └── delivery.py
│   │   ├── repositories/     # Data access layer
│   │   │   ├── base.py
│   │   │   ├── user.py
│   │   │   ├── restaurant.py
│   │   │   ├── dish.py
│   │   │   └── order.py
│   │   ├── schemas/          # Pydantic schemas
│   │   │   ├── user.py
│   │   │   ├── restaurant.py
│   │   │   ├── dish.py
│   │   │   ├── order.py
│   │   │   └── delivery.py
│   │   ├── services/         # Business logic
│   │   │   ├── order_service.py
│   │   │   ├── payment_strategy.py
│   │   │   ├── delivery_strategy.py
│   │   │   └── notification_service.py
│   │   └── main.py           # FastAPI application
│   ├── alembic/              # Database migrations
│   ├── Dockerfile
│   └── pyproject.toml
├── docker-compose.yml
├── .env
└── README.md
```

## Development Guidelines

### Code Style
- Follow PEP 8 guidelines
- Use type hints
- Write docstrings for functions and classes
- Use meaningful variable and function names

### Testing
```bash
pytest
```

### Code Quality
```bash
# Format code
black app/

# Lint code
ruff check app/

# Type checking
mypy app/
```

## License

This project is for educational purposes.
