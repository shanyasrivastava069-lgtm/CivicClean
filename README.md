# CivicClean

## Live: https://civicclean-coro.onrender.com/

## Public Waste Collection Monitoring System

A full-stack civic-tech web application connecting citizens and municipal sanitation teams to report, geotag, monitor, and verify public waste cleanup.

## Features

- **Role-Based Authentication**: Separate **Citizen** and **Municipal Admin** workflows backed by JWT authentication and `bcryptjs` password hashing.
- **Mobile Camera & GPS Reporting (Citizen)**: Rear-camera capture (`capture="environment"`), file upload, one-click Browser Geolocation (`navigator.geolocation`), interactive OpenStreetMap pin adjustment via `react-leaflet`, waste category selection, and description.
- **Complaint Tracking & Before/After Verification (Citizen)**: Real-time status tracking (`Pending`, `In Progress`, `Resolved`) with a side-by-side and interactive drag-slider **Before & After** cleanup photo modal.
- **Admin Monitoring Dashboard (Municipal Admin)**: Summary KPI cards, interactive color-coded OpenStreetMap pins (Red = Pending, Amber = In Progress, Green = Resolved), filterable/searchable complaint queue, status transitions, crew remarks, and cleanup proof photo upload.

## Tech Stack

- **Frontend**: React 18 (Vite), Tailwind CSS v4, React Router v7, Axios, React-Leaflet (OpenStreetMap), Lucide Icons
- **Backend**: Node.js, Express, Multer (multipart image uploads), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Database**: Built-in Node.js SQLite (`node:sqlite` `DatabaseSync`) with automatic schema initialization and realistic demo seed data

---

## System Architecture

```mermaid
flowchart LR
  C["Citizen Browser / Mobile"] -->|"Camera + GPS + FormData"| FE["React + Vite + Tailwind + Leaflet"]
  A["Municipal Admin Browser"] -->|"Map Pins + Status + Proof Photo"| FE
  FE -->|"Axios REST + JWT (/api/*)"| API["Express API Server (Port 5000)"]
  API -->|"SQL Queries"| DB[("SQLite DB (users, complaints)")]
  API -->|"Multer Disk Storage"| FS["/uploads Media Folder"]
```

## Entity-Relationship (ER) Diagram

```mermaid
erDiagram
  USERS ||--o{ COMPLAINTS : submits
  USERS {
    int id PK
    string name
    string email UK
    string password_hash
    string role "citizen | admin"
    datetime created_at
  }
  COMPLAINTS {
    int id PK
    int citizen_id FK
    string waste_type
    string description
    string image_url
    string resolved_image_url
    float latitude
    float longitude
    string address
    string status "Pending | In Progress | Resolved"
    string admin_notes
    datetime created_at
    datetime updated_at
    datetime resolved_at
  }
```

---

## Getting Started

### 1. Install Dependencies

From the project root:

```bash
npm install
npm run install:all
```

### 2. Run Both Backend & Frontend

```bash
npm run dev
```

- **Frontend (Vite)**: `http://localhost:5173`
- **Backend API (Express)**: `http://localhost:5000`

### Demo Citizen Account (Seeded Automatically)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Citizen** | `citizen@civicclean.org` | `Citizen@123` |

*(Municipal Admin accounts are provisioned internally; public registration creates Citizen accounts only.)*

---

## Core REST API Endpoints

Routes are exposed at both root (`/auth/...`, `/reports/...`) and `/api/*` (used by the Vite proxy):

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new Citizen account |
| `POST` | `/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/auth/me` | Bearer JWT | Fetch authenticated user profile |
| `GET` | `/reports/stats` | Public | Summary counts (total, pending, inProgress, resolved) |
| `GET` | `/reports` | Bearer JWT | Fetch citizen's own reports or all reports (Admin) |
| `POST` | `/reports` | Bearer JWT | Submit new garbage report (`multipart/form-data` with `image`) |
| `PATCH` | `/reports/:id` | Admin JWT | Update status, crew notes, and upload `resolvedImage` proof |
