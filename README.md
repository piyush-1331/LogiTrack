# LogiTrack — Logistics Digital Twin & Command Center

[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express.js](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas_/_Mongoose-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**LogiTrack** is an advanced, end-to-end logistics digital twin and supply chain optimization platform. Designed for modern multi-tenant freight operations, fleet management, and supply chain resiliency, LogiTrack empowers system administrators, logistics partners, and client users to monitor live vehicle telemetry, optimize shipping corridors, simulate supply chain disruptions, verify Proof of Delivery (POD) documents with OCR extraction, and query live operations via an integrated Gemini Copilot.

---

## 👥 Multi-Role Portals & Operational Workflows

LogiTrack implements a role-based access control (RBAC) model split across three specialized portals. Each role has access to customized dashboard views, maps, tables, and system actions.

```mermaid
graph TD
    A[Unauthenticated User] -->|Register / Login| B{Determine Role}
    B -->|admin| C[System Admin Portal]
    B -->|logistic| D[Logistics Partner Portal]
    B -->|user| E[Client User Portal]

    C --> C1[Approved Logistics Registry]
    C --> C2[Detention & Demurrage Monitor]
    C --> C3[Analytics Control Center]

    D --> D1[Operations Action Center]
    D --> D2[Fleet Tracking & Live Maps]
    D --> D3[Route & Cargo Optimizer]
    D --> D4[What-If Logistics Simulator]
    D --> D5[Smart Transporter Match]
    D --> D6[POD verification & Auto-Reconcile]

    E --> E1[Milestones Shipment Tracker]
    E --> E2[My Logistic Partner scorecard]
    E --> E3[POD Upload Interface]
    E --> E4[Invoice Reconciliation ledger]
```

### 1. System Admin Portal (`admin`)
*   **Overview Dashboard**: Monitoring global statistics: Active Vehicles, Active Shipments, Delayed Shipments, Empty return trips, and Accrued Net Cost Savings.
*   **Approved Logistics Registry**: An administrative screen to approve or deny pending Logistics Partner registrations.
*   **Detention & Demurrage Monitor**: Tracking dock delays and accrued demurrage costs at distribution centers.
*   **Carrier Scorecards**: Reviewing performance metrics of carriers.
*   **Analytics Control**: Inspecting financial graphs, capacity utilization, and bottleneck delay regions.

### 2. Logistics Partner Portal (`logistic`)
*   **Operations Action Center**: An exception-handling dashboard for dispatchers:
    *   *Demurrage Warning*: Dispatch gate alerts to speed up loading.
    *   *Compliance Failure*: Renew expired vehicle RTO permits (RC, PUC, Insurance, Fitness).
    *   *POD Discrepancy*: Trigger driver WhatsApp notifications requesting document re-uploads.
    *   *Payment Dispute*: Forward billing anomalies to the reconciliation ledger.
*   **Fleet Telemetry & Live Maps**: Real-time vehicle plotting, load percentages, and driver assignments using interactive Leaflet maps.
*   **Shipment Management**: Create, assign, and dispatch cargo consignments with live countdown clocks and priority tags.
*   **Smart Transporter Match**: Query corridors (e.g. `Ahmedabad → Mumbai`) and match carriers based on bid price and service tier.
*   **Route & Cargo Optimizer**: Visual cost/ETA comparison showcasing recommended route bypasses and empty mile consolidation opportunities.
*   **What-If Logistics Simulator**: Stress-testing supply chain corridors against vehicle breakdowns, weather events, or road blockages to generate reallocation strategies.
*   **POD Center**: Check driver-submitted challans against OCR extracted weights and invoice numbers to verify or reject deliveries.
*   **Invoice Reconciliation Ledger**: Compare invoice billing values against ERP expectations and flag discrepancies.

### 3. Client User Portal (`user`)
*   **Milestones Shipment Tracker**: Clear timeline monitor of shipments assigned to their account.
*   **My Logistic Partner**: Visual scorecard summarizing their Logistics Partner's on-time rate, bid matches, and contact channels.
*   **POD Upload & Status**: Submit delivery challan documents and monitor the verification status.
*   **Reconciliation & Self-Compliance**: Track payment approvals and vehicle compliance documents associated with their logistics contracts.

### 🔑 Tenant Registration & Approval Workflow
To mirror enterprise hierarchy, LogiTrack supports a multi-step user onboarding flow:
1.  **Logistics Partner Registration**: A logistics firm registers. Their status starts as `pending`. They must contact a **System Admin** to approve their account from the Admin Dashboard before they can access their portal.
2.  **Client User Registration**: A client user registers and is required to associate their account with an approved **Logistics Partner** from a select list. Their account starts as `pending`. They must be approved by their chosen **Logistics Partner** from their dashboard before gaining access.

---

## 🛠️ Technology Stack

### **Frontend**
*   **Core**: React 19 + Vite 8
*   **Styling**: Tailwind CSS v4 (Featuring custom design tokens, neon accents, and dark mode variables)
*   **Interactive Maps**: Leaflet (`react-leaflet` integration for vehicle telemetry plotting)
*   **Data Visualization**: Recharts 3 (Monthly cost trends, capacity utilization pie charts, regional heatmaps)
*   **Icons**: Lucide React
*   **Routing**: React Router v7

### **Backend**
*   **Runtime**: Node.js + Express.js
*   **Database**: MongoDB (via Mongoose 8 ORM)
*   **Copilot Integration**: Google Generative AI SDK (Gemini API for context-aware chat assistant)
*   **Security & Utils**: `bcryptjs` (Password hashing), `cors`, `dotenv`
*   **Linter**: Oxlint (High-speed JavaScript/React linter)

---

## 📂 Project Architecture

```
LogiTrack/
├── backend/                             # Express.js REST API & MongoDB Service
│   ├── config/
│   │   └── db.js                       # Mongoose connection manager & retry logic
│   ├── models/                         # Mongoose Database Schemas
│   │   ├── Analytics.js                # CostTrend, Utilization, and DelayRegion schemas
│   │   ├── Alert.js                    # Live notification alerts schema
│   │   ├── Compliance.js               # Vehicle RTO document expiry schema
│   │   ├── Customer.js                 # Customer logistics profile schema
│   │   ├── Detention.js                # Warehouse demurrage telemetry schema
│   │   ├── Shipment.js                 # Consignment records, OCR weight, and payment status schema
│   │   ├── Stats.js                    # High-level system KPI metrics schema
│   │   ├── Transporter.js              # Carrier scorecard and corridor bidding schema
│   │   └── User.js                     # Multi-role authentication & approval schema
│   ├── routes/
│   │   └── api.js                      # REST API Endpoint handlers & Gemini prompt assembly
│   ├── seed.js                         # Database seeder script populating collections
│   └── server.js                       # Express server entrypoint (running on Port 5000)
│
├── src/                                 # React 19 Frontend Application
│   ├── api/
│   │   └── client.js                   # API Client Layer (Axios/Fetch with MongoDB fallbacks)
│   ├── components/                     # Reusable Layout & Widget Components
│   │   ├── AnalogTimePicker.jsx        # Dispatch deadline clock widget
│   │   ├── Badge.jsx                   # Status & priority badges
│   │   ├── Card.jsx                    # Framed panel containers
│   │   ├── Chatbot.jsx                 # Assistant drawer widget
│   │   ├── CommandPalette.jsx          # Ctrl+K Universal Quick Search
│   │   ├── LiveMap.jsx                 # Leaflet Map renderer
│   │   ├── MovingTruckFooter.jsx       # Animated highway truck animation
│   │   ├── Navbar.jsx                  # Header with LED alert ticker & light/dark theme switch
│   │   ├── Sidebar.jsx                 # Role-based navigation sidebar
│   │   └── StatCard.jsx                # Key Performance Indicator display card
│   ├── data/
│   │   └── dummyData.js                # Local offline fallback mock datasets
│   ├── lib/
│   │   └── assistant.js                # Offline fallback chat response logic
│   ├── pages/                          # Role-specific application views
│   │   ├── ActionCenter.jsx            # Exception triage control panel (Logistics only)
│   │   ├── AdminDashboard.jsx          # System Admin control dashboard
│   │   ├── AdminLogisticsList.jsx      # Logistic providers approval dashboard (Admin only)
│   │   ├── Analytics.jsx               # Visual Recharts reports page (Admin only)
│   │   ├── Compliance.jsx              # RTO Permits expiry tracker & renewals
│   │   ├── Copilot.jsx                 # Fullscreen Copilot interface
│   │   ├── Customers.jsx               # Client logistics profile registry
│   │   ├── Dashboard.jsx               # General legacy telemetry layout
│   │   ├── Detention.jsx               # Accrued warehouse demurrage monitor
│   │   ├── Login.jsx                   # Multi-role portal login form
│   │   ├── LogisticDashboard.jsx       # Logistics Partner dashboard
│   │   ├── MyLogisticPartner.jsx       # Partner scorecard viewer (Client User only)
│   │   ├── Optimizer.jsx               # Route segment optimizer (Logistics only)
│   │   ├── PodCenter.jsx               # Proof of Delivery audit log & OCR checks
│   │   ├── Reconciliation.jsx          # Invoice discrepancy auditing ledger
│   │   ├── Register.jsx                # Interactive registration page with partner dropdown
│   │   ├── Shipments.jsx               # Active shipments directory & dispatch form
│   │   ├── Simulator.jsx               # "What-If" logistics stress simulator (Logistics only)
│   │   ├── TransporterMatch.jsx        # Smart carrier corridor matching console (Logistics only)
│   │   ├── Transporters.jsx            # Carrier scorecards grid
│   │   ├── UserDashboard.jsx           # Client user delivery summary board
│   │   └── Vehicles.jsx                # Live fleet telemetry status table
│   ├── App.jsx                         # React routing config, theme manager, and auth guards
│   ├── index.css                       # Global styles, variables, and animations
│   └── main.jsx                        # React DOM mounting entrypoint
│
├── .env                                # Local environment variables setup
├── package.json                        # Root npm script dependencies configurations
└── vite.config.js                      # Vite development and proxy configuration
```

---

## 🎨 Design System: "Night Depot"

LogiTrack is styled with a nocturnally optimized theme engineered for high operational clarity under low-light control rooms:

*   **Asphalt Color Palette**: Warm asphalt background (`#15181a`), elevated panels (`#1e2224`), and hairline steel borders (`#2c3134`).
*   **Highway Signal Accents**:
    *   🟡 **Sodium-Vapor Amber (`#ffb020`)**: Primary brand accent, alert notification highlights, and interactive states.
    *   🟢 **Safety Vest Chartreuse (`#c6f135`)**: Active/moving status, cost savings indicators, and operational successes.
    *   🟠 **Safety-Cone Orange (`#ff7a1a`)**: Medium severity exceptions, delays, and warnings.
    *   🔴 **Hazard Red (`#ff4757`)**: Critical bottlenecks, expired permits, and breakdown incidents.
*   **Industrial Typography**:
    *   *Headings & Numerical KPIs*: **Big Shoulders Display** (Ultra-condensed road signage style typography).
    *   *Main Body Copy*: **IBM Plex Sans** (Engineered for digital legibility).
    *   *Permits, Ledger values & IDs*: **IBM Plex Mono** (Monospace formatting for tables and ledgers).

---

## 🔌 API Endpoints Reference

The Express backend ([backend/server.js](file:///c:/Users/Piyush/Downloads/LogiTrack/backend/server.js)) exposes RESTful API endpoints at `http://localhost:5000/api`:

| Method | Endpoint | Description | Key Payload / Response fields |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/status` | System health check & MongoDB connection info | `{ status: "online", database: "connected", host, compassUri }` |
| **GET** | `/api/stats` | High-level system KPIs | `{ activeVehicles, activeShipments, delayedShipments, emptyTrips, costSavings }` |
| **GET** | `/api/vehicles` | List active fleet telemetry | Array of `{ id, driver, status, route, eta, load, lat, lng }` |
| **PUT** | `/api/vehicles/:id` | Update vehicle telemetry / route | Updates vehicle status or coordinates in DB |
| **GET** | `/api/shipments` | List active and historic shipments | Array of `{ id, source, destination, weight, priority, vehicle, status, podStatus, reconStatus }` |
| **POST** | `/api/shipments` | Create and dispatch a new shipment | Form payload: `{ source, destination, weight, priority, deadline }` |
| **GET** | `/api/alerts` | Fetch live system warnings and alerts | Array of `{ id, level, text }` |
| **GET** | `/api/analytics` | Fetch datasets for charting dashboards | `{ costTrend, utilization, delaysByRegion }` |
| **POST** | `/api/optimize` | Run route & segment optimizations | `{ vehicle, route, consolidation, cost: { before, after }, eta: { before, after } }` |
| **POST** | `/api/simulate` | Run disruption scenarios | Payload: `{ disruption, truck }` → returns reallocation details |
| **GET** | `/api/compliance` | List RTO document status for vehicles | Array of `{ vehicleId, driverName, rcExpiry, pucExpiry, insuranceExpiry, fitnessExpiry, status }` |
| **POST** | `/api/compliance/renew/:id` | Mock renew RC/PUC/insurance status | `{ success: true, compliance }` (sets expiry dates 1 year forward) |
| **POST** | `/api/compliance/warn/:id` | Dispatch warning to driver via WhatsApp | `{ success: true, message: "WhatsApp compliance warning dispatched" }` |
| **GET** | `/api/detention` | Retrieve warehouse demurrage analytics | Array of `{ warehouse, avgDockTime, accruedCost, status, capacity, lat, lng }` |
| **POST** | `/api/detention/alert` | Send gate alert to accelerate loading | Payload: `{ warehouse }` → `{ success: true, message }` |
| **POST** | `/api/detention/debit-note` | Generate demurrage debit note in ERP | Payload: `{ warehouse, amount }` → `{ success: true, message }` |
| **GET** | `/api/customers` | Get customer logistics profiles | Array of `{ customerName, bodyTypePreference, loadingSlot, activeShipments, lifetimeSpend }` |
| **GET** | `/api/transporters` | Get transporter list & bid corridors | Array of `{ name, onTimeDelivery, podCompliance, bids: [{ corridor, rate, eta }] }` |
| **GET** | `/api/transporters/match` | Query bids matching a specific route | Query: `?source=x&destination=y` → Sorted by price & tier |
| **PUT** | `/api/shipments/pod/:id` | Verify/reject Proof of Delivery sheets | Updates `podStatus`, triggers matching `reconStatus` change |
| **GET** | `/api/reconciliation` | Fetch invoicing reconciliation ledger | Returns assigned shipments matching ERP vs transporter bills |
| **GET** | `/api/auth/approved-logistics` | Retrieve approved logistics providers | Select list for user registration page |
| **POST** | `/api/auth/register` | Register a new user account | Payload: `{ name, email, password, role, logisticProvider, phone }` |
| **POST** | `/api/auth/login` | Authenticate users and check approval status | Payload: `{ email, password }` |
| **GET** | `/api/admin/logistics` | List all logistics providers (Admin only) | Returns all user registrations with role `logistic` |
| **POST** | `/api/admin/approve-logistic/:id`| Approve a logistics provider (Admin only) | Sets status to `"approved"` |
| **GET** | `/api/logistic/users` | List users under a logistics provider | Query: `?logisticProvider=id` |
| **POST** | `/api/logistic/approve-user/:id` | Approve a client user (Logistics only) | Sets status to `"approved"` |
| **POST** | `/api/chat` | Main interactive Gemini Copilot assistant | Payload: `{ messages: [] }` → `{ reply }` |

---

## 🤖 Integrated Copilot Assistant

LogiTrack features a context-aware **Copilot Assistant** available through the chatbot drawer on any view or the dedicated fullscreen screen ([src/pages/Copilot.jsx](file:///c:/Users/Piyush/Downloads/LogiTrack/src/pages/Copilot.jsx)). 

### Dynamic Telemetry Feeds
When a prompt is dispatched:
1.  The Express server fetches the latest status of vehicles, shipments, active corridor alerts, and RTO compliances directly from the MongoDB database.
2.  This live operational context is dynamically injected into the system prompt.
3.  The request is processed using Google's Gemini LLM.

### Key Capabilities
*   **Multi-lingual Command Processing**: Naturally interprets English and Hinglish (e.g. *"Show delayed shipments"*, *"Konsi gaddi expired PUC pe chal rahi hai?"*, *"T-102 ke route optimize karo"*).
*   **Contextual Operational Knowledge**: Provides specific details on fuel levels, driver names, warehouse delay backlogs, and invoice discrepancies.
*   **System Action Interactivity**: Suggests workflow steps like waiving POD discrepancies, dispatching alerts, or reassigning shipments during simulated breakdowns.

---

## 🚀 Getting Started & Local Setup

### **Prerequisites**
*   **Node.js**: v18.0.0 or higher
*   **npm**: v9.0.0 or higher
*   **MongoDB**: Local MongoDB instance (`mongodb://localhost:27017`) or a MongoDB Atlas Cloud connection string.

---

### **1. Clone the Codebase & Install Dependencies**
Navigate to your project directory and install the required root packages:
```bash
git clone https://github.com/your-org/logitrack.git
cd logitrack
npm install
```

---

### **2. Setup Environment Variables**
Create a `.env` file in the root directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/logitrack_db
GEMINI_API_KEY=your_gemini_api_key_here
```

> [!IMPORTANT]
> To enable the Copilot Assistant, you must paste a valid **Gemini API Key** in `GEMINI_API_KEY`. If this key is missing or invalid, the chatbot will fall back to local rule-based responses.

---

### **3. Seed the Database**
Populate MongoDB with default datasets including vehicles, compliance records, transporters, stats, and initial demo users:
```bash
npm run seed
```

---

### **4. Start the Application**
Start both the Backend API server and the Frontend Vite development server:

*   **To run the Backend server** (Port `5000`):
    ```bash
    npm run server
    ```
*   **To run the Frontend development server** (Port `5173`):
    ```bash
    npm run dev
    ```

Once running, navigate to `http://localhost:5173` to interact with the dashboard command center.

---

## 🔑 Pre-Configured Demo Credentials

To test the role-specific dashboards immediately, you can log in with these pre-seeded database accounts:

| Role | Email | Password | Access Capabilities |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@logitrack.com` | `admin123` | Approves Logistics Partners, views global analytics, and monitors demurrage costs. |
| **Logistics Partner** | `logistic@logitrack.com` | `logistic123` | Full access to Action Center triage, simulators, maps, shipment dispatches, and matching bids. |
| **Client User** | `user@logitrack.com` | `user123` | Uploads delivery POD files, tracks assigned shipments, and audits invoice approvals. |

---

## 📜 Available NPM Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite React frontend development server. |
| `npm run server` | Starts the Node/Express backend API server. |
| `npm run seed` | Deletes existing entries and seeds MongoDB with default telemetry, accounts, and ledger collections. |
| `npm run build` | Builds the optimized frontend production assets. |
| `npm run preview` | Runs the local production preview of the build. |
| `npm run lint` | Inspects the codebase for style issues and syntax errors using Oxlint. |

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.
