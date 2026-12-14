# Service & Incident Task Tracker

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application for small engineering teams to log, prioritize, filter, and resolve operational incidents and tasks.

---

## 1. Project Overview

The **Service & Incident Task Tracker** provides a focused operational dashboard where engineers can:
- Log incidents/tasks with strict validation (`title`, `description`, `serviceName`, `priority`, `status`, and optional `assignee`).
- View real-time summary counts (**Total**, **Open**, **In Progress**, **Resolved**, **Critical**) alongside a scannable task list.
- Filter by `status` and `priority` and search by `title` or `serviceName` without distorting overall summary counts.
- Perform quick status updates directly in the task list or edit full task details.
- Delete tasks safely with an explicit confirmation dialog.

---

## 2. Tech Stack & Architecture

- **Backend (`server/`)**: Node.js, Express.js, MongoDB + Mongoose, `express-validator`, `cors`, `dotenv`
- **Frontend (`client/`)**: React.js, Vite, Axios, modern CSS
- **Testing**:
  - Backend: Jest + Supertest + `mongodb-memory-server`
  - Frontend: Vitest + React Testing Library

### Folder Structure

```text
├── .gitignore
├── README.md
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/taskController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── validateTask.js
│   │   ├── models/Task.js
│   │   ├── routes/taskRoutes.js
│   │   ├── app.js
│   │   └── server.js
│   └── tests/taskApi.test.js
└── client/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── components/
        │   ├── ConfirmDialog.jsx
        │   ├── FilterBar.jsx
        │   ├── SummaryCards.jsx
        │   ├── TaskFormModal.jsx
        │   └── TaskList.jsx
        ├── pages/Dashboard.jsx
        ├── services/taskApi.js
        ├── tests/Dashboard.test.jsx
        ├── App.jsx
        ├── index.css
        └── main.jsx
```

---

## 3. Environment & Setup Instructions

### Prerequisites
- Node.js v18+ and npm
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### Environment Variables

1. Backend (`server/.env`, copied from `server/.env.example`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/frigga_incident_tracker
   ```
2. Frontend (`client/.env`, copied from `client/.env.example`):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

### Install & Run

```powershell
# Backend
cd server
npm install
npm run dev

# Frontend (in a second terminal)
cd client
npm install
npm run dev
```

---

## 4. API Endpoints & Validation

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check (`{ status: "ok", service: "service-incident-tracker-api" }`) |
| `GET` | `/api/tasks` | List tasks (supports `?status=&priority=&search=`) + overall `summary` counts |
| `POST` | `/api/tasks` | Create a new task (`201` on success, `400` with field-level `errors` on invalid input) |
| `PUT` | `/api/tasks/:id` | Update task status or full details (`400` invalid ID/input, `404` missing ID) |
| `DELETE` | `/api/tasks/:id` | Delete a task (`200` on success, `400` invalid ID, `404` missing ID) |

---

## 5. Automated Testing

### Backend API Integration Tests
Runs against an in-memory MongoDB instance (`mongodb-memory-server`), requiring no external database:
```powershell
cd server
npm test
```

### Frontend UI Workflow Tests
Runs with Vitest and React Testing Library:
```powershell
cd client
npm test
```

---

## 6. Development Workflow & Quality Practices

- **Structured Architecture**: Separated backend (`server/` with routes, controllers, models, middleware) and frontend (`client/` with components, pages, services) for maintainability.
- **Validation & Error Handling**: Enforced request validation at the API boundary with `express-validator` and Mongoose schema constraints, routed through centralized Express error middleware.
- **Testing & Verification**: Verified all core CRUD, filtering, and error-handling workflows with automated Jest/Supertest and Vitest tests alongside manual browser testing.

---

## 7. AI Development Experience & Code0 Activities Log

During development, I used the **Code0 (CodeZero) VS Code Extension** (`frigga.code0`) inside VS Code to understand, review, and validate the codebase.

### Specific Code0 Activities

1. **Activity 1 — Full-Stack Request/Response & Error-Handling Trace**
   - **How Code0 helped:** Traced the end-to-end data flow from `client/src/pages/Dashboard.jsx` and `client/src/services/taskApi.js` through `server/src/routes/taskRoutes.js`, `server/src/controllers/taskController.js`, `server/src/models/Task.js`, and `server/src/middleware/errorHandler.js`.
   - **Independent verification:** Read each cited file to confirm how Mongoose `CastError`/`ValidationError` and `AppError` map to HTTP `400`/`404`/`500` JSON responses.
   - **Outcome:** Clear understanding of every layer before testing and debugging.

2. **Activity 2 — Client & Server Validation Review**
   - **How Code0 helped:** Reviewed how client-side form rules in `client/src/components/TaskFormModal.jsx` align with `express-validator` rules in `server/src/middleware/validateTask.js` (e.g., `title` 3–120 chars, required `description`/`serviceName`, allowed `priority`/`status` enums).
   - **Independent verification:** Tested empty/invalid submissions in the running React app and verified `400` field-level error handling.
   - **Outcome:** Confirmed consistent validation feedback between UI and API.

3. **Activity 3 — Automated API Test Coverage Review**
   - **How Code0 helped:** Reviewed `server/tests/taskApi.test.js` and summarized how health checks, CRUD operations, query filtering (`status`, `priority`, `search`), invalid ObjectIds (`400`), and missing IDs (`404`) are tested.
   - **Independent verification:** Ran `cd server && npm test` (13/13 Jest + Supertest integration tests passed) and `cd client && npm test` (6/6 Vitest + React Testing Library tests passed).
   - **Outcome:** Verified all core backend and frontend workflows pass reliably.

---

## 8. Screenshots

- **Dashboard (Initial Empty State)**
  ![Empty Dashboard View](./docs/screenshots/dashboard-empty.png)
- **Dashboard (Summary Counts & Filter Bar)**
  ![Dashboard Summary & Filter View](./docs/screenshots/dashboard-filtered.png)

---

## 9. Known Limitations, Key Takeaways & Future Improvements

- **Known Limitations**:
  - Single-workspace view without user authentication or role-based access control.
  - No server-side pagination yet if the task list grows very large.
- **Key Takeaways**: Separating `server/` and `client/` with centralized Express error handling, strict boundary validation, and in-memory MongoDB integration tests makes every workflow deterministic and easy to verify.
- **Future Improvements**:
  - Add user authentication and role-based assignment.
  - Add pagination/sorting controls for large incident histories.
  - Add audit trail / activity comments per incident.
