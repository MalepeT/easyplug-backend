# EasyPlug Backend

## Prerequisites
- Node.js 18+ (includes npm)

## Setup
1. Install dependencies:
   npm install
2. Start development server:
   npm run dev

Server runs on http://localhost:4000.

## Available Scripts
- npm run dev: Start server with nodemon.
- npm start: Start server with node.

## Storage Approach
This backend uses SQLite (todos.sqlite) for persistent local storage.

Database initialization is automatic on startup:
- Creates todos table if it does not exist.
- Uses AUTOINCREMENT id and timestamp columns.

## API Endpoints
- GET /api/todos
- GET /api/todos/:id
- POST /api/todos
- PATCH /api/todos/:id
- DELETE /api/todos/:id

## Validation and Error Behavior
- title is required and cannot be empty/whitespace.
- PATCH requires at least one updatable field.
- Unknown fields in PATCH are rejected.
- Invalid IDs return 400.
- Missing records return 404.
- Unexpected server failures return 500 with a JSON message.

## Example Request
POST /api/todos

Request body:
{
  "title": "Finish assessment",
  "description": "Complete Part B"
}

## Assumptions
- Single-user workflow
- No authentication required for assessment scope

## Troubleshooting
- If npm is not recognized, install Node.js and reopen the terminal.
- If port 4000 is in use, stop the conflicting process or run with PORT env variable.
