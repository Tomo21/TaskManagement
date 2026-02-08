# TaskFlow — Task Management System

A full-stack task management application built with **.NET 10 Web API** and **React 19**, featuring CRUD operations, drag-and-drop reordering, filtering, priority management, JWT authentication, and Docker containerisation.

---

## Table of Contents

- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [Option 1: Docker (Recommended)](#option-1-docker-recommended)
  - [Option 2: Manual Setup](#option-2-manual-setup)
- [API Documentation](#api-documentation)
- [Running Tests](#running-tests)
- [Project Structure](#project-structure)

---

## Architecture

```
┌──────────────────┐       ┌──────────────────┐       ┌──────────────┐
│   React Frontend │──────▶│  .NET Web API    │──────▶│   SQLite DB  │
│   (Port 3000)    │  HTTP │  (Port 5001)     │  EF   │              │
│                  │◀──────│                  │◀──────│              │
└──────────────────┘       └──────────────────┘       └──────────────┘
```

The frontend communicates with the backend via RESTful API endpoints. In development, Vite proxies `/api` requests to the backend. In Docker, Nginx handles the proxying.

---

## Features

**Core**
- Create, read, update, and delete tasks
- Mark tasks as Pending, In Progress, or Completed (status toggle)
- Task prioritisation: Low, Medium, High, Critical
- Due date tracking with overdue highlighting
- Search tasks by title and description
- Filter by status and priority
- Sort by date, priority, title, or custom order
- Drag-and-drop task reordering

**Bonus**
- JWT-based authentication (register/login)
- Unit tests with xUnit + FluentAssertions
- Docker containerisation (frontend, backend, persistent DB volume)
- Swagger/OpenAPI documentation
- Responsive design for mobile and desktop
- Global error handling middleware
- Input validation (FluentValidation)

---

## Tech Stack

| Layer       | Technology                                         |
|-------------|---------------------------------------------------|
| Backend     | .NET 10, ASP.NET Core Web API, Entity Framework Core |
| Database    | SQLite (via EF Core)                               |
| Validation  | FluentValidation                                   |
| Auth        | JWT Bearer Tokens, BCrypt password hashing         |
| Frontend    | React 19, Vite, Tailwind CSS                      |
| State Mgmt  | React Context API + useReducer                    |
| HTTP Client | Axios                                              |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable                 |
| Testing     | xUnit, Moq, FluentAssertions, EF Core InMemory   |
| Containers  | Docker, Docker Compose, Nginx                      |

---

## Prerequisites

### For Docker setup (recommended):
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)

### For manual setup:
- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js 22+](https://nodejs.org/) (includes npm)
- [Visual Studio 2026](https://visualstudio.microsoft.com/) or VS Code

---

## Getting Started

### Option 1: Docker (Recommended)

The easiest way to run the entire stack:

```bash
# Clone the repository
git clone https://github.com/your-username/task-management-system.git
cd task-management-system

# Build and start all services
docker-compose up --build

# The app will be available at:
# Frontend:  http://localhost:3000
# API:       http://localhost:5001
# Swagger:   http://localhost:5001/swagger
```

To stop the services:
```bash
docker-compose down
```

To stop and remove the database volume:
```bash
docker-compose down -v
```

### Option 2: Manual Setup

#### Backend

```bash
# Navigate to backend directory
cd backend

# Restore NuGet packages
dotnet restore

# Run the API (creates SQLite DB automatically)
dotnet run

# API will be available at:
# http://localhost:5001
# Swagger UI: http://localhost:5001/swagger
```

#### Frontend

```bash
# Open a new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the dev server (proxies API calls to localhost:5001)
npm run dev

# Frontend will be available at:
# http://localhost:3000
```

#### Opening in Visual Studio 2026

1. Open `TaskManagement.sln` in Visual Studio 2026
2. Set `TaskManagement.Api` as the startup project
3. Press **F5** to run with debugging
4. Swagger UI opens automatically at `/swagger`

---

## API Documentation

Full Swagger documentation is available at `http://localhost:5001/swagger` when the backend is running.

### Endpoints Summary

| Method   | Endpoint                | Description                          |
|----------|------------------------|--------------------------------------|
| `GET`    | `/api/tasks`           | List all tasks (with optional filters) |
| `GET`    | `/api/tasks/{id}`      | Get a single task                    |
| `POST`   | `/api/tasks`           | Create a new task                    |
| `PUT`    | `/api/tasks/{id}`      | Update a task                        |
| `PATCH`  | `/api/tasks/{id}/toggle` | Toggle task completion             |
| `PUT`    | `/api/tasks/reorder`   | Reorder tasks (drag-and-drop)        |
| `DELETE` | `/api/tasks/{id}`      | Delete a task                        |
| `POST`   | `/api/auth/register`   | Register a new user                  |
| `POST`   | `/api/auth/login`      | Login and get JWT token              |

### Query Parameters for `GET /api/tasks`

| Parameter  | Type    | Description                              |
|-----------|---------|------------------------------------------|
| `status`  | int?    | 0=Pending, 1=InProgress, 2=Completed    |
| `priority`| int?    | 0=Low, 1=Medium, 2=High, 3=Critical     |
| `search`  | string? | Search in title and description          |
| `sortBy`  | string? | createdAt, dueDate, priority, title      |
| `sortDesc`| bool    | Sort descending (default: false)         |

### Example: Create a Task

```bash
curl -X POST http://localhost:5001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Review pull request",
    "description": "Check the new feature branch for code quality",
    "priority": 2,
    "dueDate": "2026-02-15T00:00:00Z"
  }'
```

---

## Running Tests

```bash
# From the project root
cd backend.Tests
dotnet test

# With verbose output
dotnet test --verbosity normal

# With code coverage
dotnet test --collect:"XPlat Code Coverage"
```

The test suite includes:
- CRUD operation tests (create, read, update, delete)
- Filter and search tests
- Status toggle tests
- Drag-and-drop reorder tests
- Edge case handling (404s, empty state)

---

## Project Structure

```
task-management-system/
├── backend/                          # .NET 10 Web API
│   ├── Controllers/
│   │   ├── TasksController.cs        # Task CRUD + filter + reorder endpoints
│   │   └── AuthController.cs         # Registration & login
│   ├── Models/
│   │   ├── TaskItem.cs               # Task entity with status, priority, sort order
│   │   └── User.cs                   # User entity for authentication
│   ├── DTOs/
│   │   └── TaskDtos.cs               # Request/response DTOs
│   ├── Data/
│   │   └── AppDbContext.cs           # EF Core context with seed data
│   ├── Validators/
│   │   └── Validators.cs            # FluentValidation rules
│   ├── Middleware/
│   │   └── ExceptionHandlingMiddleware.cs  # Global error handler
│   ├── Program.cs                    # App configuration & startup
│   ├── appsettings.json              # Config (DB connection, JWT)
│   ├── Dockerfile                    # Backend container
│   └── TaskManagement.Api.csproj
│
├── backend.Tests/                    # xUnit test project
│   ├── TasksControllerTests.cs       # 14 unit tests
│   └── TaskManagement.Tests.csproj
│
├── frontend/                         # React 19 + Vite
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx            # App header with auth controls
│   │   │   ├── TaskList.jsx          # Drag-and-drop task list
│   │   │   ├── TaskCard.jsx          # Individual task card
│   │   │   ├── TaskForm.jsx          # Create/edit modal form
│   │   │   ├── FilterBar.jsx         # Status tabs, search, priority filter
│   │   │   └── StatsBar.jsx          # Dashboard stats overview
│   │   ├── context/
│   │   │   ├── TaskContext.jsx        # Task state management (Context + useReducer)
│   │   │   └── AuthContext.jsx        # Auth state management
│   │   ├── services/
│   │   │   ├── api.js                # Axios API client
│   │   │   └── utils.js              # Formatting utilities
│   │   ├── App.jsx                   # Root component
│   │   ├── main.jsx                  # Entry point
│   │   └── index.css                 # Global styles + Tailwind
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── Dockerfile                    # Frontend container
│   └── nginx.conf                    # Nginx reverse proxy config
│
├── docker-compose.yml                # Full stack orchestration
├── TaskManagement.sln                # Visual Studio solution
├── .gitignore
└── README.md
```

---

## Design Decisions

1. **SQLite over SQL Server**: Zero-configuration database that works out of the box. Easy to swap to SQL Server by changing the connection string and EF Core provider.

2. **React Context + useReducer over Redux**: Sufficient for this app's complexity while avoiding additional dependencies. The reducer pattern still provides predictable state updates.

3. **FluentValidation**: Cleaner, more testable validation rules compared to data annotations. Separates validation logic from models.

4. **@dnd-kit for drag-and-drop**: Modern, accessible, and performant alternative to react-beautiful-dnd. Supports keyboard navigation out of the box.

5. **Partial updates**: The `PUT /api/tasks/{id}` endpoint supports partial updates — only fields present in the request body are modified, following practical REST conventions.

---

## License

This project is created as a trial/assessment project.
