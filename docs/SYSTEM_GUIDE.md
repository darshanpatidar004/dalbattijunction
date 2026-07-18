# 📚 Dal Batti Junction - Complete System Guide

This document contains comprehensive documentation for the Restaurant Management System, serving as the:
1. Installation Guide
2. Environment Guide
3. Database Migration & Switching Guide
4. API Documentation
5. Cashier Billing (POS) Guide
6. QR Menu Guide
7. Admin Dashboard Guide
8. Production Deployment Guide

---

## 1. Installation Guide

### Prerequisites
* Python 3.12+ (tested on Python 3.12.3)
* Node.js v24.16.0+ and npm 11.13.0+
* Docker & Docker Compose (optional, for containerized run)

### Local Manual Installation

#### Backend
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Initialize virtual environment:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```
3. Install required Python packages:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload
   ```

#### Frontend
1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Launch Vite development server:
   ```bash
   npm run dev
   ```
4. Access the web interface at `http://localhost:5173`.

---

## 2. Environment & Database Switching Guide

The system supports environment-based configuration via the `.env` file at the project root.

### Environment Variables

| Variable Name | Default Value | Description |
| :--- | :--- | :--- |
| `APP_ENV` | `development` | Environment mode (`development`, `production`, `testing`). |
| `USE_PRODUCTION_DB` | `false` | If `true`, connects to SQLite Cloud database. If `false`, local SQLite. |
| `SQLITE_DB` | `restaurant.db` | Filename of local SQLite database. |
| `SQLITE_CLOUD_URL` | `sqlitecloud://...` | Connection URI for SQLite Cloud. |
| `SECRET_KEY` | `super_secret...` | JWT signature key. |

### How switching works
No code changes are required. The backend automatically imports variables. If `USE_PRODUCTION_DB` is set to `true`, SQLAlchemy will create a database engine using the SQLite Cloud driver. If set to `false`, it connects to `sqlite:///restaurant.db` in the backend root.

---

## 3. Database Seeding & Migrations

### Seeding on Startup
On server startup, the application runs a lifespan database hook that automatically runs `Base.metadata.create_all` to build tables.
If the `users` table is empty, it seeds three default accounts (Super Admin, Manager, Cashier) along with default categories, tables, and website CMS configurations.

---

## 4. API Documentation

The FastAPI backend automatically serves interactive Swagger documentation at:
* **Swagger UI**: `http://localhost:8000/docs`
* **ReDoc**: `http://localhost:8000/redoc`

### Key Endpoints

#### Authentication (`/api/auth`)
* `POST /api/auth/login`: Authenticate and get JWT token (returns Access and Refresh tokens).
* `POST /api/auth/login-json`: JSON-based login for web clients.
* `POST /api/auth/refresh`: Refresh JWT tokens.
* `GET /api/auth/me`: Get current authenticated user details.
* `GET /api/auth/users`: List all users (Super Admin only).

#### Menu & Categories (`/api/menu`, `/api/categories`)
* `GET /api/categories`: List all menu categories.
* `POST /api/categories`: Create category (Manager/Super Admin).
* `GET /api/menu`: List menu items (allows filters like `category_id`, `is_featured`, and search query).
* `POST /api/menu`: Create menu item (Manager/Super Admin).
* `POST /api/menu/upload-image`: Upload image securely (returns filepath, limits size to 5MB, verifies formats).

#### Dining Tables (`/api/tables`)
* `GET /api/tables`: List all tables and occupancy status.
* `POST /api/tables`: Create table (Manager/Super Admin).
* `PUT /api/tables/{id}`: Edit table details or update status (Available, Occupied, Reserved, Cleaning).

#### Order & Billing POS (`/api/orders`)
* `GET /api/orders`: List restaurant orders.
* `POST /api/orders`: Create order (supports guest ordering). Calculations:
  * Subtotal = Sum of items
  * GST Tax = 5% of subtotal
  * Service Charge = 5% of subtotal
  * Grand Total = Subtotal + Tax + Service Charge - Discount
* `PUT /api/orders/{id}`: Update order state (Preparing, Ready, Served, Completed, Cancelled) or payment.

#### QR Code generator (`/api/qr`)
* `GET /api/qr/table/{id}`: Generates a table-specific QR code image that points to the customer-facing menu portal.

---

## 5. Cashier Billing (POS) Guide

The POS panel (`/pos`) is designed specifically for Cashiers and Counter Staff:
1. **Selecting Items**: Click any card in the Menu grid to add the dish to the invoice.
2. **Adjusting Quantities**: Use the `+` and `-` controls on the sidebar, or click the Trash icon to remove items.
3. **Discount and Tables**: Select the dining table and input a flat discount amount (in ₹) if applicable.
4. **Customer Loyalty**: Input the customer's phone number and name. The system will track their spend and award 1 Loyalty Point for every ₹100 spent.
5. **Checkout**: Select the payment mode (Cash, Card, UPI, Online, Split) and click "Generate Bill".
6. **Print Receipt**: A styled receipt window will open. Click "Print Receipt" to print it via thermal printer or save as PDF.

---

## 6. QR Menu Guide

1. **Generation**: Go to the "QR Generator" page in the Admin Dashboard.
2. **Visual Preview**: Click "Generate QR" next to any table. The system generates a high-quality QR code.
3. **Distribution**: Click "Download" to save the PNG, or "Print Flyer" to print a flyer to place on the physical table.
4. **Customer Experience**:
   * Customer scans the QR code using their phone.
   * The digital menu opens on their mobile browser (`/menu?table_id={id}`).
   * The table number is pre-selected and locked.
   * Customers select dishes, review their cart, fill in their phone/name, and checkout.
   * The order appears instantly on the Cashier's order screen.

---

## 7. Admin Dashboard Guide

Managers and Super Admins can access the dashboard (`/admin/dashboard`):
* **Overview Cards**: Show today's orders, revenue, weekly metrics, and monthly rolling averages.
* **Charts**: Recharts-driven graphs showing:
  * 7-Day Sales Trends
  * Popular Dishes (by volume)
  * Peak Operating Hours (hourly order counts)
* **Website Customizer**: Tabbed form allowing text customizations, opening hours, phone numbers, and SEO tags.
* **Inventory**: Stock tracker. Click "Log Stock Action" to record Purchases (increases stock) or Consumptions (decreases stock).
* **System Users**: Super Admins can register new staff members and configure roles.

---

## 8. Production Deployment Guide

### Deployment via Docker (Nginx Reverse Proxy)
In production, it is best to run the stack using our pre-configured Nginx multi-stage build:
1. Ensure your `.env` contains production variables and security keys:
   ```ini
   APP_ENV=production
   USE_PRODUCTION_DB=true
   SQLITE_CLOUD_URL=sqlitecloud://admin:prod_password@prod-host.sqlite.cloud:8860/restaurant_prod
   SECRET_KEY=long_random_production_secret_key
   ```
2. Build and start:
   ```bash
   docker-compose up -d --build
   ```
3. Nginx serves the frontend on port `80` and acts as a reverse proxy, routing `/api`, `/static`, and `/uploads` directly to the FastAPI container running on port `8000`. Database, uploads, and QR files are persisted via volume mounts.
