# TaskFlow – MERN Task Management System

## 1. Project Overview

TaskFlow is a full-stack task management application developed
using the MERN stack. It allows users to register, log in,
create tasks, assign tasks to team members, and track task
progress through an interactive Kanban board.

The application focuses on secure authentication, role-based
task permissions, request validation, responsive design,
accessibility, and backend testing.

This project was developed as part of the Frigga Cloud Labs
MERN Stack Technical Assessment.

---

## 2. Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- React Router DOM
- Axios
- Lucide React

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- RESTful APIs

### Authentication and Security

- JWT Authentication
- bcryptjs Password Hashing
- Helmet Security Headers
- Express Rate Limiting
- CORS Configuration
- Request Validation
- Owner and Assignee Authorization

### Testing and Development

- Node.js Test Runner
- ESLint
- npm Audit
- Git
- GitHub
- Code0

---

## 3. Key Features

### User Authentication

- User registration
- User login
- JWT-based authentication
- Secure password hashing
- Protected API routes
- Invalid and expired token handling
- Automatic session expiration handling

### Task Management

- Create new tasks
- View existing tasks
- Edit task details
- Delete tasks
- Assign tasks to registered users
- Manage task priority
- Manage task status
- Track task progress

### Kanban Dashboard

- Interactive Kanban board
- Tasks organized by status
- Priority badges
- Clear assignee information
- Responsive task cards
- Improved visual hierarchy
- Loading states
- Empty states
- Error states with retry support
- No-results state

### Accessibility

- Keyboard-accessible task modal
- Keyboard focus trapping
- Escape key support
- Focus restoration after closing the modal
- Improved form guidance
- Character count indicators

### Authorization

- Owner-based task permissions
- Assignee-based task permissions
- Protected task operations
- Server-side permission validation

---

## 4. System Architecture

The application follows a client-server architecture.

```text
              User
                |
                v
        React.js Frontend
                |
                v
          RESTful API
                |
                v
       Node.js / Express.js
                |
       -------------------
       |                 |
 Authentication     Task Management
       |                 |
       -------------------
                |
                v
             Mongoose
                |
                v
             MongoDB
```

### Architecture Flow

1. The user interacts with the React frontend.
2. The frontend sends HTTP requests to the backend.
3. Express handles incoming API requests.
4. Authentication middleware validates protected requests.
5. Authorization checks enforce task permissions.
6. Mongoose communicates with MongoDB.
7. The backend returns JSON responses.
8. The frontend displays the updated information.

---

## 5. Project Structure

```text
TaskFlow-MERN/
|
|-- backend/
|   |-- routes/
|   |-- tests/
|   |-- server.js
|   |-- package.json
|
|-- frontend/
|   |-- src/
|   |-- package.json
|
|-- screenshots/
|
|-- code0-evidence/
|
|-- .gitignore
|-- README.md
```

---

## 6. Prerequisites

Install the following software before running the project:

- Node.js
- npm
- MongoDB Community Server or MongoDB Atlas
- Git
- Visual Studio Code (optional)

Verify the installations:

```bash
node --version
npm --version
git --version
```

---

## 7. Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/mrmanishgit/TaskFlow-MERN.git
```

```bash
cd TaskFlow-MERN
```

### Step 2: Backend Setup

Open a terminal and navigate to the backend folder.

```bash
cd backend
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the `backend` directory.

Add the following variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace_with_a_secure_random_secret
CLIENT_URL=http://localhost:5173
```

### Environment Variable Description

| Variable | Description |
|----------|-------------|
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret key for JWT authentication |
| CLIENT_URL | Allowed frontend origin |

For MongoDB Atlas, replace `MONGO_URI` with your
MongoDB Atlas connection string.

Use a strong, private JWT secret.

**Important:** Never commit the `.env` file or
sensitive credentials to GitHub.

### Step 4: Start the Backend

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

Expected terminal output:

```text
MongoDB connected successfully
Server running on port 5000
```

### Step 5: Frontend Setup

Open a new terminal from the project root.

```bash
cd frontend
npm install
```

### Step 6: Start the Frontend

```bash
npm run dev
```

Open the frontend URL displayed in the terminal.

Default development URL:

```text
http://localhost:5173
```

---

## 8. API Modules

### Authentication API

Base route:

```text
/api/auth
```

Responsibilities:

- User registration
- User login
- Authentication token generation
- User identity verification

### Task API

Base route:

```text
/api/tasks
```

Responsibilities:

- Create tasks
- Retrieve tasks
- Update tasks
- Delete tasks
- Assign tasks
- Validate task permissions

### API Health Check

```http
GET /
```

Example response:

```json
{
  "message": "TaskFlow API"
}
```

---

## 9. Security Implementation

The application includes the following security measures:

- Password hashing using bcryptjs
- JWT-based authentication
- Protected API routes
- Helmet security headers
- Request rate limiting
- CORS configuration
- Request body size limitation
- Input validation
- Owner and assignee permission checks
- Invalid token handling
- Expired token handling
- Centralized error handling

---

## 10. Testing and Verification

### Backend Automated Testing

Navigate to the backend directory:

```bash
cd backend
npm test
```

### Test Results

| Metric | Result |
|--------|--------|
| Total Tests | 19 |
| Passed | 19 |
| Failed | 0 |
| Status | Passed |

### Backend Security Audit

```bash
cd backend
npm audit
```

Audit result at the time of verification:

```text
0 vulnerabilities
```

### Frontend Lint Verification

```bash
cd frontend
npm run lint
```

Result: Passed

### Frontend Production Build

```bash
npm run build
```

Result: Passed

---

## 11. Code0 Activities

### Activity 1: Task Validation

**Objective:**

Improve task request validation and prevent
invalid task data from being processed.

**Work Completed:**

- Improved task request validation.
- Fixed task assignment handling.
- Added validation tests.

**Verification:**

Executed backend automated tests to verify
valid and invalid task requests.

**Outcome:**

Improved task data validation and reliability.

### Activity 2: Authentication and Authorization

**Objective:**

Verify authentication and task-level permissions.

**Work Completed:**

- Added authentication regression tests.
- Verified owner and assignee permissions.
- Verified invalid token handling.
- Verified expired token handling.

**Verification:**

Executed automated backend tests covering
authentication and authorization scenarios.

**Outcome:**

Improved confidence in protected routes and
task permission enforcement.

### Activity 3: Backend Security

**Objective:**

Improve backend security and request handling.

**Work Completed:**

- Added Helmet security headers.
- Implemented request rate limiting.
- Improved malformed request handling.
- Reviewed dependency security.

**Verification:**

Executed backend tests and npm audit.

**Outcome:**

Backend tests passed and the audit reported
zero vulnerabilities at the time of verification.

### Activity 4: Frontend UI and Accessibility

**Objective:**

Improve usability, accessibility, and the
overall Kanban dashboard experience.

**Work Completed:**

- Improved Kanban board layout.
- Added priority badges.
- Improved assignee details.
- Improved task form guidance.
- Added character count indicators.
- Added loading, empty, and error states.
- Added keyboard focus management.
- Added Escape key modal dismissal.
- Improved expired session handling.

**Verification:**

Executed frontend lint and production build.

**Outcome:**

Improved task visibility, usability,
accessibility, and frontend reliability.

### Code0 Evidence

Supporting evidence is available in the
[code0-evidence](./code0-evidence/) directory.

---

## 12. Screenshots

Application screenshots are available in the
[screenshots](./screenshots/) directory.

The screenshots demonstrate:

- User Login
- User Registration
- Kanban Dashboard
- Create Task
- Task Assignment

---

## 13. Known Limitations

- Automated browser-based accessibility tests
  are not currently included.
- The Kanban board may require horizontal
  scrolling on smaller mobile screens.
- Production deployment is not included
  in the current assessment scope.

---

## 14. Future Improvements

- Real-time task updates
- Email notifications
- Advanced task filtering
- Drag-and-drop task management
- Role-based administration
- Automated end-to-end testing
- Cloud deployment
- CI/CD pipeline
- Task activity history

---

## 15. Git Workflow

The project follows a branch-based
development approach.

Recommended workflow:

1. Create a feature branch.
2. Implement and test changes.
3. Commit changes with meaningful messages.
4. Push the feature branch.
5. Create a pull request.
6. Review and merge changes into main.

---

## 16. Project Repository

GitHub Repository:

https://github.com/mrmanishgit/TaskFlow-MERN

---

## 17. Author

**Manish Maharana**

Project: TaskFlow – MERN Stack Task Management System

Assessment: Frigga Cloud Labs Technical Assessment