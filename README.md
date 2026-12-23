# TaskFlow – MERN Task Management System

## Project Overview

TaskFlow is a full-stack task management application developed using
the MERN stack. It allows users to create, manage, assign and track
tasks through an interactive Kanban board.

## Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- HTML and CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose

### Security

- JWT Authentication
- bcryptjs Password Hashing
- Helmet Security Headers
- Rate Limiting
- Request Validation

## Key Features

- User Registration and Login
- JWT-based Authentication
- Task Creation, Editing and Deletion
- Task Assignment
- Kanban Board
- Task Priority and Status Management
- Owner and Assignee Permissions
- Responsive User Interface
- Loading and Error States
- Session Expiration Handling

## Project Structure

TaskFlow/
├── backend/
│ ├── tests/
│ ├── server.js
│ └── package.json
├── frontend/
│ └── package.json
├── .gitignore
└── README.md

## Installation

### Prerequisites

- Node.js
- npm
- MongoDB or MongoDB Atlas
- Git

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

Backend runs on port 5000.

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Environment Variables

Create a `.env` file inside the backend folder.

Configure your MongoDB connection string and JWT secret
using the environment variable names required by the backend.

Never commit `.env` files to GitHub.

## Testing

Run backend tests:

```bash
cd backend
npm test
```

### Test Results

- Total Tests: 19
- Passed: 19
- Failed: 0

### Security Audit

```bash
npm audit
```

Backend audit result: 0 vulnerabilities.

### Frontend Verification

- Lint: Passed
- Production Build: Passed

## Code0 Activities

### Activity 1: Task Validation

- Improved task request validation.
- Fixed task assignment handling.
- Added validation tests.

### Activity 2: Authentication and Authorization

- Added authentication regression tests.
- Verified owner and assignee permissions.
- Verified invalid and expired token handling.

### Activity 3: Backend Security

- Added Helmet security headers.
- Implemented request rate limiting.
- Improved malformed request handling.

### Activity 4: Frontend Improvements

- Improved Kanban board layout.
- Added priority badges and assignee details.
- Improved form validation and accessibility.
- Added loading, empty and error states.
- Improved expired session handling.

## Screenshots

### Login

![Login](screenshots/login.png)

### Registration

![Registration](screenshots/reg.png)

### Kanban Dashboard

![Dashboard](screenshots/dashboard.png)

### Create Task

![Create Task](screenshots/taskcretaed.png)

### Task Assignment

![Task Assignment](screenshots/taskcretaed.png)

## Author

TaskFlow – MERN Stack Technical Assessment
