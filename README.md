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

## Code0 Development Activities

### Activity 1 – Task Validation

- **Problem:** Task requests needed stronger validation and correct handling of unassigned tasks.
- **Code0 assistance:** Helped identify validation gaps and improve request handling.
- **Independent verification:** Reviewed the validation rules and tested valid and invalid task requests.
- **Outcome:** Task validation improved and all seven initial validation tests passed.

### Activity 2 – Authentication and Authorization

- **Problem:** Users must not access or modify tasks without appropriate permissions.
- **Code0 assistance:** Helped develop authentication and authorization regression tests.
- **Independent verification:** Checked JWT authentication, expired tokens, owner permissions and assignee restrictions.
- **Outcome:** The backend test suite expanded to 16 passing tests.

### Activity 3 – Backend Security

- **Problem:** The API needed additional security protections.
- **Code0 assistance:** Helped implement security headers, request rate limiting and error handling.
- **Independent verification:** Reviewed security behavior and ran automated tests for malformed requests and rate limits.
- **Outcome:** The backend test suite expanded to 19 passing tests.

### Activity 4 – Frontend UI and Accessibility

- **Problem:** The Kanban board and task forms needed better usability and accessibility.
- **Code0 assistance:** Helped improve visual hierarchy, priority badges, form guidance and keyboard interaction.
- **Independent verification:** Ran frontend lint and production build checks. Browser-based accessibility interaction tests remain pending.
- **Outcome:** Frontend lint and production build passed. API contracts and task permissions remained unchanged.

## Known Limitations

- The Kanban board requires horizontal scrolling on narrow screens.
- Automated frontend UI and accessibility interaction tests are not yet implemented.
- Automated backend testing currently covers 19 test cases.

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
