# Smart Expense Tracker API

A REST API for personal expense management built with Node.js, Express, and TypeScript. Supports creating, viewing, filtering, searching, and deleting expenses with in-memory storage.

## What I Built

A production-quality expense tracking API that handles all CRUD operations with proper validation, error handling, and a consistent response format. The API manages expenses with fields for title, amount, category, and date, with additional features like search and category-based aggregation.

### Features
- Add new expenses with automatic UUID generation
- View all expenses sorted by date (newest first)
- Filter expenses by category (case-insensitive)
- Calculate total spending (overall and per category)
- Search expenses by title or category
- Delete expenses with proper 404 handling
- Input validation with detailed error messages
- Consistent JSON response format
- Health check endpoint for monitoring

### Tech Stack
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4
- **Language**: TypeScript 5
- **Testing**: Jest + Supertest
- **Data Storage**: In-memory Map (no external database)

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

## Installation

```bash
npm install
```

## Build

```bash
npm run build
```

## How to Run the Server

Development mode (with automatic reload on file changes):

```bash
npm run dev
```

Production mode:

```bash
npm run build
npm start
```

The server starts on `http://localhost:3000` by default. To use a different port:

```bash
PORT=8080 npm start
```

Verify it's running:

```bash
curl http://localhost:3000/health
```

## How to Run Tests

Run the complete test suite:

```bash
npm test
```

Run tests in watch mode (for development):

```bash
npm run test:watch
```

Run tests with coverage report:

```bash
npm run test:coverage
```

## API Endpoints

### Health Check

```
GET /health
```

Response:

```json
{
  "status": "ok",
  "timestamp": "2024-01-20T10:30:00.000Z",
  "uptime": 123.45
}
```

### Add an Expense

```
POST /api/expenses
Content-Type: application/json

{
  "title": "Groceries at Walmart",
  "amount": 50.25,
  "category": "Food",
  "date": "2024-01-15T10:00:00.000Z"
}
```

Response: `201 Created`

```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "title": "Groceries at Walmart",
    "amount": 50.25,
    "category": "Food",
    "date": "2024-01-15T10:00:00.000Z"
  }
}
```

### View All Expenses

```
GET /api/expenses
```

Response: `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "a1b2c3d4-...",
      "title": "Groceries at Walmart",
      "amount": 50.25,
      "category": "Food",
      "date": "2024-01-15T10:00:00.000Z"
    }
  ],
  "count": 1
}
```

### Filter by Category

```
GET /api/expenses/category?category=Food
```

Response: `200 OK`

```json
{
  "success": true,
  "data": [...],
  "count": 2
}
```

### Calculate Total Expenses

```
GET /api/expenses/total
```

Response: `200 OK`

```json
{
  "success": true,
  "data": {
    "total": 126.25,
    "byCategory": {
      "Food": 75.25,
      "Travel": 51.00
    }
  }
}
```

Get total for a specific category:

```
GET /api/expenses/total?category=Food
```

Response: `200 OK`

```json
{
  "success": true,
  "data": {
    "category": "Food",
    "total": 75.25
  }
}
```

### Search Expenses (Bonus)

```
GET /api/expenses/search?q=groceries
```

Searches in both title and category fields. Response: `200 OK`

### Delete an Expense

```
DELETE /api/expenses/:id
```

Response: `200 OK`

```json
{
  "success": true,
  "data": {
    "message": "Expense deleted successfully",
    "deletedExpense": { ... }
  }
}
```

## Error Responses

All errors follow a consistent format:

**400 Bad Request** - Validation errors:

```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    "Title is required and must be a non-empty string",
    "Amount must be greater than 0"
  ]
}
```

**404 Not Found** - Resource doesn't exist:

```json
{
  "success": false,
  "error": "Expense not found"
}
```

**500 Internal Server Error** - Unexpected errors:

```json
{
  "success": false,
  "error": "Internal server error"
}
```

## Validation Rules

| Field | Rules |
|---|---|
| title | Required, non-empty string, max 100 characters |
| amount | Required, positive finite number, rounded to 2 decimals |
| category | Required, non-empty string, max 50 characters |
| date | Required, valid ISO 8601 date string |

## Project Structure

```
src/
├── index.ts              # Server entry point
├── app.ts                # Express app factory
├── types/
│   └── expense.ts        # TypeScript interfaces
├── models/
│   └── expenseStore.ts   # In-memory data store
├── controllers/
│   └── expenseController.ts  # Request handlers
├── routes/
│   └── expenseRoutes.ts  # Route definitions
├── middleware/
│   ├── errorHandler.ts   # Global error handler
│   └── validation.ts     # Input validation
└── utils/
    └── idGenerator.ts    # UUID generator

tests/
├── expenseStore.test.ts  # Unit tests for data store
└── api.test.ts           # Integration tests for API endpoints
```

## Design Decisions

- **In-memory Map storage**: O(1) operations, no external dependencies, easy to swap with a database later by implementing the same interface
- **Function-based architecture**: Controllers and routes use factory functions with dependency injection for better testability
- **UUID for IDs**: Prevents ID collisions and works well in distributed systems
- **ISO 8601 dates as strings**: Avoids Date object serialization issues and timezone ambiguity
- **Centralized error handling**: Consistent error responses and cleaner controller code
- **Input sanitization**: Amount rounding and string trimming prevent data quality issues