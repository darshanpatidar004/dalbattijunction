# 🥘 Dal Batti Junction - Restaurant Management System

Dal Batti Junction is an enterprise-grade, production-ready Restaurant Management System designed to handle single or multi-branch operations. It features a robust **FastAPI backend** and a beautiful, high-performance **React frontend** built with Tailwind CSS and Vite.

---

## 🚀 Key Features

1. **Restaurant Website**: Public home, about, and contact pages displaying custom story write-ups, operating hours, and location.
2. **QR Code Menu System**: Allows customers to scan table-specific QR codes to browse the digital menu and place orders instantly without logging in.
3. **POS Billing/Counter System**: Cashier terminal with features to add/remove quantities, apply flat discount reductions, calculate 5% GST & service charges, print receipts, and track splits.
4. **Admin Dashboard**: Analytics panel mapping daily/weekly/monthly revenues, popular dishes, peak operating hours, status ratios, and customer loyalty standings using **Recharts**.
5. **Inventory Control**: Live tracking of raw ingredients, alerting staff when quantities fall below their threshold, and logging Purchase/Consumption transactions.
6. **Website Customizer**: Dynamic CMS settings allowing managers to update landing text, address details, and SEO metadata directly from the admin panel.
7. **Environment Database Switching**: Seamless SQLite (Dev) to SQLite Cloud (Prod) database switching config.

---

## 🛠️ Tech Stack

### Backend
* **FastAPI**: Clean API endpoints, CORS protection, rate-limiting, and automatic Swagger docs.
* **SQLAlchemy**: ORM modeling for SQL database queries.
* **Native bcrypt**: Direct password hashing bypassing passlib deprecations.
* **JWT (python-jose)**: Secure Access and Refresh Token authentication.
* **qrcode [pil]**: Dynamic QR image generator for dining tables.

### Frontend
* **React & Vite**: Extremely fast HMR and optimized bundler.
* **React Router DOM**: Client-side layouts and route guards.
* **React Query (TanStack)**: Seamless caching, mutations, and auto-refetching.
* **Tailwind CSS v4**: Modern, class-driven layout and typography theme.
* **Recharts**: High-quality SVG visualizations.

---

## 📂 Project Structure

```text
restaurant-system/
├── backend/
│   ├── app/
│   │   ├── api/          # Route controllers (Auth, Menu, POS, QR, Analytics)
│   │   ├── core/         # Settings and config configurations
│   │   ├── database/     # DB connections and database seeders
│   │   ├── models/       # Database SQL models
│   │   ├── schemas/      # Pydantic request/response validation schemas
│   │   ├── utils/        # Auth hashing and QR generation helpers
│   │   └── main.py       # FastAPI application entry point
│   ├── requirements.txt  # Python packages list
│   └── Dockerfile        # Backend docker builder
├── frontend/
│   ├── src/
│   │   ├── api/          # Axios instance and interceptors
│   │   ├── components/   # Reusable UI component library (Shadcn styled)
│   │   ├── pages/        # Router pages (POS, Dashboard, MenuPortal, etc.)
│   │   ├── utils/        # Unit formatting helpers
│   │   ├── tests/        # Vitest suites
│   │   └── App.tsx       # Root layout and paths routing
│   ├── index.html        # Main HTML
│   ├── vite.config.ts    # Build config & proxy
│   ├── vitest.config.ts  # Test configuration
│   └── Dockerfile        # Nginx multi-stage docker builder
├── docker-compose.yml    # Root multi-container composer
└── .env                  # Environment secrets and db configurations
```

---

## ⚙️ Environment Configuration

Modify the `.env` file in the root directory to switch databases:

```ini
APP_ENV=development
USE_PRODUCTION_DB=false
SQLITE_DB=restaurant.db
SQLITE_CLOUD_URL=sqlitecloud://username:password@host.sqlite.cloud:8860/restaurant
SECRET_KEY=super_secret_jwt_signing_key_for_dal_batti_junction_12345
```

* **USE_PRODUCTION_DB=false**: Uses the local SQLite database (`restaurant.db`).
* **USE_PRODUCTION_DB=true**: Connects to the remote SQLite Cloud URL (`SQLITE_CLOUD_URL`).

---

## 🛠️ Installation & Startup

### Method 1: Docker Compose (Recommended)
Launch the entire stack (FastAPI Backend + React Frontend + Nginx Proxy) with a single command:

```bash
docker-compose up --build
```
* **Frontend Portal**: Open `http://localhost`
* **API Documentation**: Open `http://localhost:8000/docs`

---

### Method 2: Manual Development Setup

#### 1. Backend Setup
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python3 -m uvicorn app.main:app --reload
```
API will run on `http://localhost:8000`.

#### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend will run on `http://localhost:5173`.

---

## 🔑 Default Credentials

The database seeder automatically initializes three test accounts on startup:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@dalbatti.com` | `admin123` |
| **Manager** | `manager@dalbatti.com` | `manager123` |
| **Cashier** | `cashier@dalbatti.com` | `cashier123` |

---

## 🧪 Testing

### Running Backend Pytest Tests
```bash
cd backend
PYTHONPATH=.. .venv/bin/pytest app/tests/test_api.py
```

### Running Frontend Vitest Tests
```bash
cd frontend
npm run test
```
