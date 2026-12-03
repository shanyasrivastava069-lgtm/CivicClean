# CivicClean — Project Presentation, Flowcharts & Tech Stack Guide

> [!TIP]
> You can copy the **Mermaid diagrams** below directly into your project report/PPT, or open the interactive slide deck [CivicClean_Presentation.html](file:///C:/Users/HP/.gemini/antigravity/brain/76952ce0-4e26-4a57-8e55-8a38cf94de94/CivicClean_Presentation.html) to step through all 9 slides.

---

## 1. End-to-End Application Flowchart

```mermaid
flowchart TD
  Start(["Open CivicClean Web App (http://localhost:5173)"]) --> Landing["Landing Page (/): Live DB Stats & Overview"]
  Landing --> NavChoice{"User Action"}

  NavChoice -->|"Need Help / Bug"| Contact["Contact Me Page (/contact)"]
  Contact --> ContactSubmit["POST /api/contact -> Saved in SQLite + Mailto/Gmail to shanyasrivastava069@gmail.com"]

  NavChoice -->|"Sign In / Register"| Auth["Login & Register Page (/login)"]
  Auth --> RoleCheck{"Account Role?"}

  RoleCheck -->|"Citizen"| CitMenu{"Citizen Screen"}
  CitMenu -->|"Report Garbage (/report)"| Capture["1. Capture Camera / Upload Photo"]
  Capture --> GPS["2. Tag GPS (navigator.geolocation) or Click Leaflet Map Pin"]
  GPS --> Details["3. Pick Waste Type & Add Description"]
  Details --> PostReport["POST /api/reports (Multipart FormData + JWT)"]
  PostReport --> DBPending[("SQLite complaints: status = 'Pending'")]

  CitMenu -->|"My Complaints (/my-complaints)"| Track["Filter by Pending / In Progress / Resolved"]
  Track --> Compare["Open Before & After Modal (Side-by-Side or Drag Slider)"]

  RoleCheck -->|"Municipal Admin"| AdminDash["Admin Monitoring Dashboard (/admin)"]
  AdminDash --> MapView["Inspect Color-Coded Leaflet Pins (Red / Amber / Green)"]
  AdminDash --> Queue["Filter & Search Complaints Table"]
  MapView --> EditTicket["Select Ticket -> Update Status & Crew Remarks"]
  Queue --> EditTicket
  EditTicket --> ProofUpload["Upload After-Cleanup Proof Photo (PATCH /api/reports/:id)"]
  ProofUpload --> DBResolved[("SQLite complaints: status = 'Resolved' + resolved_image_url")]
```

---

## 2. System Architecture & Technology Mapping

```mermaid
flowchart LR
  subgraph FE["Frontend Tier (Port 5173)"]
    HTML["HTML5 + Google Fonts (client/index.html)"]
    CSS["Tailwind CSS v4 (client/src/index.css)"]
    React["React 18 + Vite 6 + React Router v7"]
    Maps["Leaflet + React-Leaflet + OpenStreetMap + Geolocation API"]
    HTTP["Axios + JWT Interceptor (client/src/api/client.js)"]
  end

  subgraph BE["Backend Tier (Port 5000)"]
    Express["Node.js v24 + Express 4 (server/src/index.js)"]
    AuthMW["JWT (jsonwebtoken) + bcryptjs"]
    UploadMW["Multer Multipart Image Upload"]
  end

  subgraph DATA["Persistence & Media Tier"]
    SQLite[("SQLite (node:sqlite): users, complaints, contact_messages")]
    Uploads["Local /uploads Folder (Before & After Photos)"]
  end

  FE -->|"REST JSON & FormData (/api/*)"| BE
  Express --> AuthMW
  Express --> UploadMW
  Express --> SQLite
  UploadMW --> Uploads
```

---

## 3. Section-by-Section Technology Breakdown

| Section / Module | Exact Technologies Used | Purpose & Files |
| :--- | :--- | :--- |
| **Page Structure & Camera Input** | **HTML5**, JSX, `<input capture="environment">` | [index.html](file:///d:/My%20Codes/B/Waste%20Management/client/index.html), [ReportGarbagePage.jsx](file:///d:/My%20Codes/B/Waste%20Management/client/src/pages/ReportGarbagePage.jsx) |
| **Design & Mobile Responsiveness** | **Tailwind CSS v4** (`@tailwindcss/vite`), CSS3, **Lucide React** icons | [index.css](file:///d:/My%20Codes/B/Waste%20Management/client/src/index.css), [Navbar.jsx](file:///d:/My%20Codes/B/Waste%20Management/client/src/components/Navbar.jsx), [StatusBadge.jsx](file:///d:/My%20Codes/B/Waste%20Management/client/src/components/StatusBadge.jsx) |
| **UI State, Routing & Auth Guard** | **React 18**, **Vite 6**, **React Router v7**, Context API | [App.jsx](file:///d:/My%20Codes/B/Waste%20Management/client/src/App.jsx), [AuthContext.jsx](file:///d:/My%20Codes/B/Waste%20Management/client/src/context/AuthContext.jsx), [ProtectedRoute.jsx](file:///d:/My%20Codes/B/Waste%20Management/client/src/components/ProtectedRoute.jsx) |
| **Interactive Maps & GPS** | **Leaflet**, **React-Leaflet**, **OpenStreetMap** tiles, **Browser Geolocation API**, **Nominatim** reverse geocoding | [WasteMap.jsx](file:///d:/My%20Codes/B/Waste%20Management/client/src/components/WasteMap.jsx), [ReportGarbagePage.jsx](file:///d:/My%20Codes/B/Waste%20Management/client/src/pages/ReportGarbagePage.jsx), [AdminDashboardPage.jsx](file:///d:/My%20Codes/B/Waste%20Management/client/src/pages/AdminDashboardPage.jsx) |
| **API Client & Proxy** | **Axios**, Vite Dev Proxy (`/api`, `/uploads`) | [client.js](file:///d:/My%20Codes/B/Waste%20Management/client/src/api/client.js), [vite.config.js](file:///d:/My%20Codes/B/Waste%20Management/client/vite.config.js) |
| **Backend Server & REST APIs** | **Node.js v24**, **Express.js**, **CORS**, **dotenv** | [index.js](file:///d:/My%20Codes/B/Waste%20Management/server/src/index.js), [reports.js](file:///d:/My%20Codes/B/Waste%20Management/server/src/routes/reports.js), [contact.js](file:///d:/My%20Codes/B/Waste%20Management/server/src/routes/contact.js) |
| **Authentication & Security** | **bcryptjs** (password hashing), **jsonwebtoken** (JWT Bearer auth & role checks) | [auth.js route](file:///d:/My%20Codes/B/Waste%20Management/server/src/routes/auth.js), [auth.js middleware](file:///d:/My%20Codes/B/Waste%20Management/server/src/middleware/auth.js) |
| **Database Layer** | **SQLite** (`node:sqlite` `DatabaseSync`) — *MongoDB / PostgreSQL supported as optional cloud upgrade* | [db.js](file:///d:/My%20Codes/B/Waste%20Management/server/src/db.js) |
| **Image Upload & Storage** | **Multer** disk storage (`/uploads`) — *Cloudinary keys stubbed in `.env.example` for optional cloud upgrade* | [upload.js](file:///d:/My%20Codes/B/Waste%20Management/server/src/middleware/upload.js), [.env.example](file:///d:/My%20Codes/B/Waste%20Management/server/.env.example) |

---

## 4. Database Entity-Relationship (ER) Diagram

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
    string recipient_email "shanyasrivastava069@gmail.com"
    datetime created_at
  }
```

---

## 5. Slide-by-Slide PPT Content (9 Slides)

````carousel
### Slide 1: Title & Vision
**CivicClean — Public Waste Collection Monitoring System**
- **Goal:** Enable real-time citizen waste reporting and transparent municipal cleanup verification.
- **Users:** Citizens (mobile reporters) & Municipal Sanitation Admins (dispatchers).
- **Support:** Built-in Contact Me portal (`shanyasrivastava069@gmail.com`).
<!-- slide -->
### Slide 2: Problem Statement & Solution
- **Problem:** Overflowing bins and illegal dumps often go unreported or lack location accuracy and proof of cleanup.
- **Solution:**
  1. Geotagged photo reporting in under 30 seconds.
  2. Color-coded city map for Municipal Admins.
  3. Mandatory **Before & After** photo comparison for accountability.
<!-- slide -->
### Slide 3: Tech Stack Overview
- **Frontend:** HTML5, Tailwind CSS v4, React 18, Vite 6, React Router v7, Axios, Lucide Icons.
- **Maps & GPS:** Leaflet, React-Leaflet, OpenStreetMap, Browser Geolocation API, Nominatim.
- **Backend:** Node.js v24, Express 4, Multer, JWT, bcryptjs.
- **Database & Media:** SQLite (`node:sqlite`) + local `/uploads` (with MongoDB/PostgreSQL & Cloudinary as optional cloud upgrades).
<!-- slide -->
### Slide 4: Citizen Module Functions
- **Landing (`/`) & Login (`/login`):** Live stats + role-based login/registration + demo autofill.
- **Report Garbage (`/report`):** Mobile rear camera capture, 1-click GPS auto-tag, interactive Leaflet pin picker, waste category chips, description.
- **My Complaints (`/my-complaints`):** Status filter tabs + **Before & After** photo comparison slider.
<!-- slide -->
### Slide 5: Admin Dashboard Functions (`/admin`)
- **KPI Summary Cards:** Total, Pending, In Progress, Resolved, and Resolution Rate %.
- **Interactive Map:** Red (Pending), Amber (In Progress), Green (Resolved) markers with popups.
- **Queue & Closure:** Search/filter table, update status, add crew remarks, upload **After-Cleanup Proof** photo.
<!-- slide -->
### Slide 6: Contact Me & Developer Support (`/contact`)
- **Navigation:** Placed directly in the top Navbar beside **Sign in / Register**.
- **Functions:** Issue category selection (`Bug Report`, `Map / GPS Issue`, `Feature Request`, etc.), form saved to `contact_messages` via `POST /api/contact`, plus one-click Copy Email, `mailto:`, and Gmail compose links to `shanyasrivastava069@gmail.com`.
<!-- slide -->
### Slide 7: REST API Summary
- `POST /auth/register` & `POST /auth/login` — User registration & JWT login
- `GET /auth/me` — Verify active session
- `GET /reports/stats` — Live KPI counts
- `GET /reports` — Fetch user history or all admin reports
- `POST /reports` — Submit waste report + photo (`Multer`)
- `PATCH /reports/:id` — Admin status update + cleanup proof upload
- `POST /contact` — Save issue ticket for developer
<!-- slide -->
### Slide 8: Database Architecture
- **`users`**: Stores citizen & admin credentials (`password_hash` via `bcryptjs`).
- **`complaints`**: Links `citizen_id` -> `users.id`, stores before/after `image_url` paths, GPS `latitude`/`longitude`, `address`, `status`, and `admin_notes`.
- **`contact_messages`**: Logs developer support tickets addressed to `shanyasrivastava069@gmail.com`.
<!-- slide -->
### Slide 9: Future Scope & Cloud Migration
- **Database Upgrade:** Swap SQLite in `server/src/db.js` for **MongoDB** or **PostgreSQL** for distributed cloud deployments.
- **Media CDN:** Connect **Cloudinary** credentials (`.env.example`) inside `server/src/middleware/upload.js`.
- **Analytics:** Ward-level heatmaps and automated crew SLA alerts.
````
