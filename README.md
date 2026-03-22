# Support Ticket Management API

A production-style REST API for managing support tickets, users, comments, and reporting. This project was built to match the backend intern assignment requirements using Node.js, Express.js, MongoDB, Mongoose, JWT authentication, Joi validation, and a modular folder structure.

## Features

- User registration and login with hashed passwords
- Admin registration with setup key protection
- JWT-based authentication with protected routes
- Role-based authorization for `user` and `admin`
- Ticket CRUD with business rules
- Admin-only ticket assignment
- Ticket comments with ownership checks
- Filtering, search, pagination, and sorting
- Admin overview reporting endpoint
- Authenticated user stats endpoint
- Centralized error handling and consistent API responses
- Seed script for admin user and sample data
- Postman collection for API testing

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- Joi
- JWT
- bcryptjs
- dotenv
- helmet
- cors
- morgan
- express-rate-limit

## Project Structure

```text
support-ticket-management-api/
├── docs/
├── scripts/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── validations/
│   ├── app.js
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Setup

1. Clone the repository or copy the project folder.
2. Install dependencies:

```bash
npm install
```

3. Create a local environment file:

```bash
cp .env.example .env
```

4. Update `.env` with your MongoDB connection string and JWT secret.
5. Start the development server:

```bash
npm run dev
```

## Environment Variables

| Variable | Description |
| --- | --- |
| `NODE_ENV` | App environment |
| `PORT` | Server port |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWT tokens |
| `JWT_EXPIRES_IN` | Token expiry duration |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in milliseconds |
| `RATE_LIMIT_MAX` | Max requests per rate limit window |
| `ADMIN_NAME` | Seeded admin name |
| `ADMIN_EMAIL` | Seeded admin email |
| `ADMIN_PASSWORD` | Seeded admin password |
| `ADMIN_SETUP_KEY` | Setup key required by the admin registration endpoint |

## Available Scripts

- `npm run dev` starts the API with nodemon
- `npm start` starts the API in normal mode
- `npm run seed` creates an admin user and sample data
- `npm run check` runs syntax checks on the entry files

## Default Business Rules

- Roles supported: `user`, `admin`
- Ticket statuses: `Open`, `In Progress`, `Resolved`, `Closed`
- Ticket priorities: `Low`, `Medium`, `High`, `Urgent`
- Ticket categories: `Technical`, `Billing`, `Account`, `General`, `Feature Request`, `Bug`
- Default ticket status: `Open`
- Default ticket priority: `Medium`
- Normal users can only access their own tickets
- Only admins can assign tickets
- Closed tickets can only be edited by admins
- When status changes to `Resolved` or `Closed`, timestamps are stored

## API Base URL

```text
http://localhost:5050/api
```

## Endpoints

### Auth

| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/auth/register` | Public |
| `POST` | `/auth/register-admin` | Public with `x-admin-setup-key` header |
| `POST` | `/auth/login` | Public |
| `GET` | `/auth/profile` | Authenticated |

### Tickets

| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/tickets` | Authenticated |
| `GET` | `/tickets` | Authenticated |
| `GET` | `/tickets/:id` | Owner or admin |
| `PUT` | `/tickets/:id` | Owner or admin |
| `DELETE` | `/tickets/:id` | Owner or admin |
| `PATCH` | `/tickets/:id/assign` | Admin only |

### Comments

| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/tickets/:id/comments` | Owner or admin |
| `GET` | `/tickets/:id/comments` | Owner or admin |

### Reports

| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/reports/overview` | Admin only |
| `GET` | `/reports/my-stats` | Authenticated |

## Ticket Listing Query Parameters

| Parameter | Description |
| --- | --- |
| `status` | Filter by ticket status |
| `priority` | Filter by priority |
| `category` | Filter by category |
| `search` | Search title or description |
| `page` | Page number |
| `limit` | Page size |
| `sortBy` | `createdAt`, `updatedAt`, `priority`, `status`, `category`, `title` |
| `order` | `asc` or `desc` |

Example:

```text
GET /api/tickets?status=Open&priority=High&page=1&limit=10&sortBy=createdAt&order=desc
```

## Sample Requests

### Register

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Password@123"
}
```

### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "jane@example.com",
  "password": "Password@123"
}
```

### Register Admin

```http
POST /api/auth/register-admin
Content-Type: application/json
x-admin-setup-key: change-this-admin-setup-key

{
  "name": "System Admin",
  "email": "admin@example.com",
  "password": "Admin@12345"
}
```

### Create Ticket

```http
POST /api/tickets
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Unable to access dashboard",
  "description": "I receive a 403 error after signing in to the dashboard.",
  "priority": "High",
  "category": "Technical"
}
```

### Success Response Example

```json
{
  "success": true,
  "message": "Ticket created successfully",
  "data": {
    "_id": "67f0113cf73933d0c6213b56",
    "title": "Unable to access dashboard",
    "description": "I receive a 403 error after signing in to the dashboard.",
    "priority": "High",
    "status": "Open",
    "category": "Technical"
  }
}
```

### Error Response Example

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Title is required.",
    "Priority must be one of Low, Medium, High, Urgent."
  ]
}
```

## Seed Data

Run the seed script after configuring `.env`:

```bash
npm run seed
```

This will:

- Create an admin user if it does not already exist
- Create two sample users if they do not already exist
- Create sample tickets and comments when the ticket collection is empty

## API Documentation Asset

A ready-to-import Postman collection is included at:

```text
docs/support-ticket-management-api.postman_collection.json
```

## Assumptions

- Public `POST /api/auth/register` creates normal users only.
- Admin registration is available through `POST /api/auth/register-admin` and requires the `x-admin-setup-key` header.
- Ticket categories were defined as a fixed enum because the assignment required enum validation for ticket fields.
- `my-stats` reports tickets created by the user, tickets assigned to the user, and the number of comments written by the user.

## Future Improvements

- Refresh token support
- Soft delete for tickets
- File attachment metadata support
- Email notification mocks
- Unit and integration tests
- Swagger documentation
- Docker support
- Audit logs for ticket status changes
