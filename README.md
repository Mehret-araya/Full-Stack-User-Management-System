# Full Stack User Management System

A full-stack **CRUD (Create, Read, Update, Delete)** User Management System built with the **MERN** stack (**MongoDB, Express.js, React, and Node.js**), styled with **Bootstrap 5**, and powered by **Vite** and **Axios**.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [REST API Reference](#rest-api-reference)
- [Data Model](#data-model)
- [Available Scripts](#available-scripts)
- [Troubleshooting](#troubleshooting)

---

## Overview

The **Full Stack User Management System** provides an end-to-end solution for managing user records through a clean REST API and a responsive single-page React dashboard:

- **Backend (`backend/`)**: An Express 5 REST API connected to MongoDB via Mongoose. It handles schema validation, database persistence, and JSON responses for user CRUD operations.
- **Frontend (`frontend/`)**: A React 19 + Vite single-page application that communicates with the backend through a centralized Axios client (`src/services/api.js`), allowing users to add, view, edit, and delete records in real time.

---

## Features

- **Create Users**: Add new users with name, unique email, and age validation.
- **View All Users**: Display all stored users in a responsive Bootstrap 5 table with an empty-state fallback.
- **Update Users**: Select any user row to populate the form in edit mode, update details, or cancel editing.
- **Delete Users**: Remove user records with a confirmation prompt before deletion.
- **Schema Validation & Normalization**: Enforces required fields, trimmed strings, lowercase unique emails, minimum age (`>= 1`), and automatic `createdAt` / `updatedAt` timestamps.
- **RESTful API Architecture**: Clean separation of concerns across `config/`, `models/`, `controllers/`, and `routes/`.
- **CORS Enabled**: Preconfigured for cross-origin communication between the Vite frontend and Express backend.

---

## Tech Stack

### Frontend
| Technology | Version / Purpose |
| :--- | :--- |
| **React** | `^19.2.7` — Component-based UI library |
| **Vite** | `^8.1.1` — Fast development server and bundler |
| **Axios** | `^1.18.1` — Promise-based HTTP client for API requests |
| **Bootstrap** | `^5.3.8` — Responsive UI layout, cards, forms, and tables |
| **Bootstrap Icons** | `^1.13.2` — Icon toolkit |
| **React Hot Toast** | `^2.6.0` — Toast notification provider |
| **React Router DOM** | `^7.18.1` — Routing library |

### Backend
| Technology | Version / Purpose |
| :--- | :--- |
| **Node.js** | JavaScript runtime (ES Modules enabled via `"type": "module"`) |
| **Express** | `^5.2.1` — Web framework for REST API routing & middleware |
| **MongoDB & Mongoose** | `^9.8.0` — NoSQL database and ODM schema validation |
| **CORS** | `^2.8.6` — Cross-Origin Resource Sharing middleware |
| **dotenv** | `^17.4.2` — Environment variable loader |
| **Nodemon** | `^3.1.14` — Auto-restarting development server (dev dependency) |

---

## Project Structure

```text
Full_Stack_User_Management_System/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection setup via Mongoose
│   ├── controllers/
│   │   └── userController.js       # CRUD request handlers for users
│   ├── models/
│   │   └── User.js                 # Mongoose User schema & validation rules
│   ├── routes/
│   │   └── userRoutes.js           # Express routes mounted at /api/users
│   ├── package.json                # Backend dependencies & npm scripts
│   └── server.js                   # Express app configuration & entry point
│
├── frontend/
│   ├── public/                     # Static assets (favicon, icons)
│   ├── src/
│   │   ├── components/
│   │   │   ├── UserForm.jsx        # Create / Update user form component
│   │   │   └── UserList.jsx        # Users table with Edit & Delete actions
│   │   ├── pages/
│   │   │   └── Home.jsx            # Main dashboard coordinating form & list
│   │   ├── services/
│   │   │   └── api.js              # Axios instance pointing to /api/users
│   │   ├── App.jsx                 # Root React component
│   │   └── main.jsx                # React DOM mount, Bootstrap CSS & Toaster
│   ├── eslint.config.js            # ESLint flat configuration
│   ├── index.html                  # HTML shell & Vite script entry
│   ├── package.json                # Frontend dependencies & npm scripts
│   └── vite.config.js              # Vite configuration
│
├── .gitignore                      # Ignored files (node_modules, .env, dist)
└── README.md                       # Project documentation
```

---

## Prerequisites

Ensure the following tools are installed on your machine before running the project:

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (either a local MongoDB Community Server instance or a cloud **MongoDB Atlas** cluster)

---

## Environment Variables

Create `backend/.env` with your MongoDB connection string and private admin credentials:

```env
PORT=5000
MONGO_URI=<your-mongodb-connection-string>
ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_INVITATION_CODE=
JWT_SECRET=<a-random-secret-of-at-least-32-characters>
FRONTEND_ORIGIN=http://localhost:5173
```

`backend/.env.example` lists the variables. To create the first admin through the registration page, generate a 32-byte random value and put its 64-character hexadecimal output in `ADMIN_INVITATION_CODE`. The backend stores only its SHA-256 hash in the separate `admininvites` collection, accepts it once, and expires the bootstrap invitation after seven days. This environment code is never returned by an API. Once an admin exists, it is ignored; additional admins need a one-time invitation generated by a signed-in admin. If you omit `ADMIN_INVITATION_CODE`, the existing `ADMIN_EMAIL` and `ADMIN_PASSWORD` bootstrap flow is used instead. Passwords are stored as bcrypt hashes in the `admins` collection. Keep a randomly generated JWT secret in the environment. The JWT is held in an HttpOnly, SameSite=Strict cookie, and its MongoDB session record is revoked on sign out. Never commit `.env` files to version control.

Generate a bootstrap invitation code locally with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Installation & Setup

Clone the repository and install dependencies for both the backend and frontend:

```bash
# 1. Clone the repository
git clone <your-repository-url>
cd Full_Stack_User_Management_System

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

---

## Running the Application

Open two terminal windows/tabs to run the backend and frontend concurrently.

### 1. Start the Backend Server

```bash
cd backend
npm run dev
```

- Runs with `nodemon` on `http://localhost:5000` (or your configured `PORT`).
- You should see:
  - `Server running on port 5000`
  - `MongoDB Connected: <host>`

### 2. Start the Frontend Development Server

```bash
cd frontend
npm run dev
```

- Starts the Vite dev server (typically at `http://localhost:5173`).
- Open the URL printed in your terminal and sign in using the admin credentials configured in `backend/.env`.

> **Important:** The frontend Axios client (`frontend/src/services/api.js`) defaults to `http://localhost:5000/api/users`. If you change the backend `PORT`, update `baseURL` in `frontend/src/services/api.js` accordingly.

### Authentication Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Sign in with the configured admin email and password; sets the session cookie. |
| `POST` | `/api/auth/register` | Create an invited admin account with a one-time invitation code. |
| `POST` | `/api/auth/invitations` | Create a 24-hour, single-use admin invitation (authenticated). |
| `GET` | `/api/auth/me` | Return the current admin session. |
| `POST` | `/api/auth/logout` | Revoke the current session and clear its cookie. |

All `/api/users` CRUD and analytics endpoints require an authenticated admin session.

---

## REST API Reference

Base URL: `http://localhost:5000`

### Health Check

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Returns `"User Management API is Running..."` |

### Users Endpoints (`/api/users`)

| Method | Endpoint | Description | Request Body | Success Status |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/users` | Create a new user | `{ name, email, age }` | `201 Created` |
| `GET` | `/api/users` | Retrieve all users | — | `200 OK` |
| `GET` | `/api/users/:id` | Retrieve a single user by ID | — | `200 OK` |
| `PUT` | `/api/users/:id` | Update a user by ID | `{ name, email, age }` | `200 OK` |
| `DELETE` | `/api/users/:id` | Delete a user by ID | — | `200 OK` |

#### Example Request — Create User (`POST /api/users`)

```json
{
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "age": 28
}
```

#### Example Response (`201 Created`)

```json
{
  "_id": "674f1c2e9b1a2c0012345678",
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "age": 28,
  "createdAt": "2026-11-27T18:30:00.000Z",
  "updatedAt": "2026-11-27T18:30:00.000Z",
  "__v": 0
}
```

#### Example Error Responses

- **User Not Found (`404 Not Found`)**:
  ```json
  {
    "message": "User not found"
  }
  ```
- **Validation / Server Error (`500 Internal Server Error`)**:
  ```json
  {
    "message": "<error details>"
  }
  ```

---

## Data Model

Defined in `backend/models/User.js`:

| Field | Type | Required | Constraints / Behavior |
| :--- | :--- | :--- | :--- |
| `name` | `String` | Yes | Trimmed (`"Name is required"`) |
| `email` | `String` | Yes | Unique, trimmed, converted to lowercase (`"Email is required"`) |
| `age` | `Number` | Yes | Minimum value `1` (`"Age is required"`) |
| `createdAt` | `Date` | Auto | Managed automatically via `timestamps: true` |
| `updatedAt` | `Date` | Auto | Managed automatically via `timestamps: true` |

---

## Available Scripts

### Backend (`backend/`)
- `npm start` — Run the production server (`node server.js`)
- `npm run dev` — Run the development server with auto-reload (`nodemon server.js`)
- `npm test` — Run backend authentication and analytics tests

### Frontend (`frontend/`)
- `npm run dev` — Start the Vite development server
- `npm run build` — Build the production bundle into `frontend/dist/`
- `npm run lint` — Run ESLint across all `.js` and `.jsx` files
- `npm run preview` — Preview the production build locally

---

## Troubleshooting

- **Database Connection Error on Startup**: Verify that MongoDB is running and `MONGO_URI` in `backend/.env` is valid.
- **Duplicate Email Error (`E11000`)**: The `email` field has a unique index. Ensure each user uses a distinct email address.
- **Frontend Cannot Reach Backend**: Confirm the backend is running on port `5000` and matches `baseURL` in `frontend/src/services/api.js`.
