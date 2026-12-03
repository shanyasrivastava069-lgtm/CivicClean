# CivicClean

## Live: https://civicclean-coro.onrender.com/

## Public Waste Collection Monitoring System

A full-stack civic-tech web application connecting citizens and municipal sanitation teams to report, geotag, monitor, verify, and manage public waste cleanups—built to run locally or deploy as a single full-stack service on Render.

---

## Features

- **Role-Based Authentication & Citizen-Only Registration**:
  - Separate **Citizen** and **Municipal Admin** (`Shanya`) sign-in flows backed by JWT (`jsonwebtoken`) and `bcryptjs`.
  - Public registration is restricted to **Citizen** accounts on both the UI and backend (`POST /auth/register` rejects `role !== 'citizen'` with `403`).
  - Selecting **Municipal Admin** on the login page auto-fills `admin@civicclean.org` and focuses the password field without exposing default admin credentials in the frontend.
- **Mobile Camera, HEIC Conversion & GPS Reporting (Citizen)**:
  - Rear-camera capture (`capture="environment"`) and image upload supporting `JPG`, `PNG`, `WEBP`, `GIF`, and automatic client-side `.heic`/`.heif` → `.jpg` conversion via `heic2any` so previews and photos render across all browsers.
  - One-click Browser Geolocation (`navigator.geolocation`) with Nominatim reverse-geocoding and interactive OpenStreetMap pin placement (`react-leaflet`).
- **Complaint Tracking & Before/After Verification (Citizen)**:
  - Color-coded status filter tabs (`All`, `Pending`, `In Progress`, `Resolved`), waste category filters, and `Grid` / `List` layout tabs.
  - Side-by-side and interactive drag-slider **Before & After** cleanup verification modal.
- **Admin Monitoring Dashboard (Municipal Admin)**:
  - Workspace view tabs (`Split View`, `Map Focus`, `Queue Focus`), clickable KPI summary cards, and interactive color-coded OpenStreetMap pins (Rose = Pending, Amber = In Progress, Emerald = Resolved).
  - Filterable/searchable complaint queue, color-coded status transitions, crew remarks, and **Open Camera** + **Upload Image** cleanup proof capture (including `.heic`/`.heif` conversion).
  - **Delete Fake Complaints**: Admin-only `DELETE /reports/:id` with confirmation modal and cleanup of unused non-seed files from `server/uploads/`.
  - **Backup & Restore**: One-click **Download Backup** (`civicclean-backup-YYYY-MM-DD.json` containing `users`, `complaints`, `contactMessages`, and uploaded images) and **Restore Backup** for preserving data across Render restarts or redeploys.
- **Developer Support / Contact Page (`/contact`)**:
  - Issue-category tabs (`Bug Report`, `Map / GPS Issue`, `Feature Request`, `Account / Login Help`, `General Feedback`), persisted contact tickets in SQLite, plus pre-filled Mail App and Gmail links.
- **Responsive UI & Micro-Interactions**:
  - Smooth hover transitions, color-changing active tabs, subtle card/pin lift effects, and `prefers-reduced-motion` support.

---

## Tech Stack

- **Frontend**: React 18 (Vite 6), Tailwind CSS v4, React Router v7, Axios, React-Leaflet (OpenStreetMap), Lucide Icons, `heic2any`
- **Backend**: Node.js (`>=22.5.0`), Express 4, Multer (multipart image uploads up to 8 MB), `jsonwebtoken`, `bcryptjs`
- **Database**: Built-in Node.js SQLite (`node:sqlite` `DatabaseSync`) with automatic schema creation and demo seed data

---

## System Architecture

```mermaid
flowchart LR
  C["Citizen Browser / Mobile"] -->|"Camera / HEIC->JPG + GPS + FormData"| FE["React + Vite + Tailwind + Leaflet"]
  A["Municipal Admin Browser"] -->|"Map Pins + Status + Proof Camera + Backup"| FE
  FE -->|"Axios REST + JWT (/api/*)"| API["Express API Server (Port 5000)"]
  API -->|"Production Static + SPA"| FE
  API -->|"SQL Queries"| DB[("SQLite DB (users, complaints, contact_messages)")]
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
  CONTACT_MESSAGES {
    int id PK
    string sender_name
    string sender_email
    string issue_type
    string subject
    string description
    string recipient_email
    datetime created_at
  }
```

---

## Getting Started (Local Development)

### Prerequisites
- **Node.js `>=22.5.0`** (required for built-in `node:sqlite`)

### 1. Install Dependencies
From the project root:

```bash
npm install
npm run install:all
```

### 2. Run Backend & Frontend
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

## REST API Endpoints

Routes are mounted at both root (`/auth/...`, `/reports/...`, `/contact`, `/backup/...`) and `/api/*`:

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Service health check |
| `POST` | `/auth/register` | Public | Register a new Citizen account (`admin` role rejected with `403`) |
| `POST` | `/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/auth/me` | Bearer JWT | Fetch authenticated user profile |
| `GET` | `/reports/stats` | Public | Summary counts (`total`, `pending`, `inProgress`, `resolved`) |
| `GET` | `/reports` | Bearer JWT | Fetch citizen's own reports or all reports (Admin) |
| `POST` | `/reports` | Bearer JWT | Submit new garbage report (`multipart/form-data` with `image`) |
| `PATCH` | `/reports/:id` | Admin JWT | Update status, crew notes, and upload `resolvedImage` proof |
| `DELETE` | `/reports/:id` | Admin JWT | Delete a fake/invalid complaint and remove unused uploads |
| `POST` | `/contact` | Public | Submit an issue or feedback ticket |
| `GET` | `/contact` | Admin JWT | List submitted contact messages |
| `GET` | `/backup` | Admin JWT | Download JSON backup of DB tables and non-seed uploads |
| `POST` | `/backup/restore` | Admin JWT | Restore DB tables and uploaded photos from a JSON backup |

---

## Deploying on Render (Single Free Web Service)

Express automatically serves the built `client/dist/` bundle and handles React SPA routing when `client/dist/index.html` exists, so the entire app runs on one Render service with zero CORS setup required:

1. Push the repository to GitHub (keeping `node_modules/`, `client/dist/`, `.env`, and `server/*.db*` ignored via `.gitignore`).
2. On [render.com](https://render.com/), create **New + → Web Service** from your GitHub repo:
   - **Root Directory**: *(leave blank / repo root)*
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build` *(installs root, server, and client deps including devDependencies, then builds `client/dist/`)*
   - **Start Command**: `npm start`
   - **Health Check Path**: `/health`
   - **Instance Type**: `Free`
3. Add **Environment Variable**:
   - `JWT_SECRET` = a strong random secret string
4. **Before/after redeploying on Render Free**: Since Render's free tier uses an ephemeral filesystem (and sleeps after 15 minutes of inactivity), use **Download Backup** in the Admin Dashboard before redeploying and **Restore Backup** afterward to keep live citizen accounts, complaints, and photos.
