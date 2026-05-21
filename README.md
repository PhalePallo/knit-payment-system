# Knit Payment System

A production-grade payment processing system for schools with automated fee splitting (2% Knit fee, 98% to school).

## Architecture

```
├── backend/           Flask REST API
│   ├── routes/        Blueprint-based route handlers
│   ├── services/      Business logic layer
│   ├── tests/         pytest test suite
│   ├── models.py      SQLAlchemy ORM models
│   ├── schemas.py     Marshmallow request/response schemas
│   ├── exceptions.py  Custom error hierarchy
│   ├── error_handler.py Global error middleware
│   └── config.py      Environment-based config dataclasses
├── frontend/          React SPA (TypeScript)
│   ├── src/pages/     Route-level page components
│   ├── src/hooks/     Custom React hooks
│   ├── src/components/ Reusable UI components
│   └── src/api/       Axios HTTP client
├── docker-compose.yml Production-ready deployment
└── .github/workflows/ CI pipeline
```

## Quick Start

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\Activate.ps1
pip install -r ../requirements.txt
python seed.py
python app.py
```

### Frontend

```bash
cd frontend
npm install
npm start
```

## API

| Method | Endpoint                        | Description            |
|--------|---------------------------------|------------------------|
| POST   | `/payments`                     | Create a payment       |
| GET    | `/students`                     | List all students      |
| GET    | `/students/:id/payments`        | Student payment history|
| GET    | `/schools`                      | List all schools       |
| GET    | `/schools/:id/revenue`          | School revenue summary |

## Testing

```bash
cd backend
pytest --verbose --tb=short --cov=.
```

## Deployment

```bash
docker compose up --build
```

## Tech Stack

- **Backend:** Flask, SQLAlchemy, Marshmallow, Gunicorn
- **Frontend:** React 18, TypeScript, React Router, Axios
- **Database:** SQLite (dev) / PostgreSQL (prod)
- **Infra:** Docker, GitHub Actions CI
