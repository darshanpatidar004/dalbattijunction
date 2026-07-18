# MASTER PROMPT – RESTAURANT BILLING SYSTEM + QR MENU + WEBSITE + ADMIN PANEL

You are a Senior Full Stack Architect with 15+ years of experience.

Build a production-grade Restaurant Management System with FastAPI backend and React frontend.

The application must support:

1. Restaurant Website
2. QR Code Menu System
3. Restaurant Billing/POS System
4. Admin Dashboard
5. Customer Menu Portal
6. Order Management
7. Menu Management
8. Analytics Dashboard
9. Environment-based Database Switching

The code should be clean, scalable, modular, enterprise-grade, and follow industry best practices.

---

# TECH STACK

## Backend

* FastAPI
* SQLAlchemy
* Alembic
* Pydantic
* JWT Authentication
* SQLite (Development)
* SQLite Cloud (Production)
* Uvicorn
* Python 3.12+

## Frontend

* React
* Vite
* React Router DOM
* Axios
* React Query
* Tailwind CSS
* Shadcn UI
* React Hook Form
* Zod Validation
* Recharts

## QR Code

* Python qrcode library
* Dynamic QR generation
* QR points to online menu page

---

# PROJECT STRUCTURE

restaurant-system/

├── backend/
│
├── frontend/
│
├── docs/
│
├── .env
│
├── .gitignore
│
├── README.md
│
└── docker-compose.yml

---

# BACKEND STRUCTURE

backend/

├── app/
│
├── api/
│
├── models/
│
├── schemas/
│
├── services/
│
├── repositories/
│
├── middleware/
│
├── core/
│
├── database/
│
├── utils/
│
├── static/
│
├── uploads/
│
└── main.py

---

# DATABASE SWITCHING

Create environment based switching.

.env

APP_ENV=development

USE_PRODUCTION_DB=false

SQLITE_DB=restaurant.db

SQLITE_CLOUD_URL=sqlitecloud://username@host/database

Logic:

If USE_PRODUCTION_DB=true

Use SQLite Cloud

Else

Use Local SQLite

Implement automatically.

Example:

if settings.USE_PRODUCTION_DB:
connect sqlite cloud
else:
connect sqlite local

No code changes required.

Only .env modification.

---

# AUTHENTICATION SYSTEM

Admin Login

JWT Access Token

JWT Refresh Token

Password Hashing

Role Based Access

Roles:

1. Super Admin
2. Manager
3. Cashier

Permissions:

Super Admin

* Full Access

Manager

* Orders
* Menu
* Analytics

Cashier

* Billing Only

---

# WEBSITE PAGES

## Home Page

Modern restaurant landing page

Sections:

* Hero Banner
* Featured Dishes
* Restaurant Story
* Popular Menu
* Customer Reviews
* Gallery
* Contact Information
* Reservation CTA

Responsive Design

SEO Optimized

---

## About Page

Restaurant History

Chef Information

Mission

Vision

Gallery

Awards

---

## Menu Page

Categories

Examples:

* Starters
* Main Course
* Pizza
* Burgers
* Beverages
* Desserts

Features:

* Search
* Filter
* Category Tabs
* Price Display
* Image Display
* Veg/Non-Veg Indicators

---

## Contact Page

Address

Map

Phone

Email

Opening Hours

Contact Form

---

# QR MENU SYSTEM

Admin clicks:

Generate QR

System generates QR code

QR points to:

https://domain.com/menu

Customer scans QR

Menu opens instantly

No login required

Features:

* Dynamic Menu
* Mobile Friendly
* Fast Loading
* Category Navigation

Admin can:

* Download QR
* Regenerate QR
* Print QR

---

# BILLING SYSTEM (POS)

Create complete POS module.

Cashier Interface

Features:

Add Item

Remove Item

Increase Quantity

Decrease Quantity

Apply Discount

Apply Tax

Apply Service Charge

Generate Bill

Print Bill

Download PDF

---

Bill Contains

Restaurant Name

Logo

Invoice Number

Date

Items

Qty

Price

Tax

Discount

Grand Total

Payment Method

QR Payment Option

---

Payment Types

Cash

Card

UPI

Online

Split Payment

---

# ORDER MANAGEMENT

Features:

Create Order

Update Order

Cancel Order

Complete Order

Order Status

Statuses:

Pending

Preparing

Ready

Served

Completed

Cancelled

---

# MENU MANAGEMENT

Admin can:

Create Category

Update Category

Delete Category

Create Item

Update Item

Delete Item

Upload Image

Manage Pricing

Mark Availability

Veg / Non-Veg

Featured Item

Best Seller

---

# TABLE MANAGEMENT

Create Tables

Update Tables

Delete Tables

Assign Orders

Table Status

Available

Occupied

Reserved

Cleaning

---

# ANALYTICS DASHBOARD

Show:

Today's Revenue

Weekly Revenue

Monthly Revenue

Total Orders

Popular Dishes

Best Selling Items

Peak Hours

Top Customers

Order Trends

Revenue Charts

Sales Graphs

Use Recharts.

---

# CUSTOMER MANAGEMENT

Store:

Customer Name

Phone

Email

Order History

Total Spend

Loyalty Points

---

# INVENTORY MANAGEMENT

Manage:

Ingredients

Stock Quantity

Stock Alerts

Low Inventory Alerts

Consumption Tracking

Purchase Records

Supplier Information

---

# FILE UPLOAD SYSTEM

Upload:

Menu Images

Restaurant Images

Gallery Images

Logo

Store in uploads folder

Validate:

File Type

Size

Security Checks

---

# API MODULES

Auth API

Menu API

Category API

Billing API

Orders API

QR API

Customer API

Inventory API

Analytics API

Website API

Settings API

---

# ADMIN PANEL

Create modern admin dashboard.

Sidebar:

Dashboard

Orders

Billing

Menu

Categories

Tables

Customers

Inventory

Analytics

Website Content

QR Generator

Users

Settings

Logout

---

# WEBSITE CONTENT MANAGEMENT

Admin can edit:

Homepage Text

About Page

Contact Details

Restaurant Information

Opening Hours

Social Media Links

Gallery

SEO Metadata

Without coding.

---

# FRONTEND REQUIREMENTS

Responsive

Mobile First

Modern UI

Dark Mode

Light Mode

Loading Skeletons

Error Boundaries

Toast Notifications

Reusable Components

Type Safe

Clean Architecture

---

# SECURITY

JWT Authentication

Password Hashing

Rate Limiting

CORS

Input Validation

SQL Injection Protection

XSS Protection

CSRF Protection

Secure Headers

Role-Based Authorization

Audit Logs

---

# LOGGING

Request Logs

Error Logs

User Activity Logs

Admin Logs

Audit Trail

---

# ENV FILE

Create:

.env.example

.env.development

.env.production

Include all required variables.

---

# .GITIGNORE

Generate complete .gitignore

Must ignore:

**pycache**/

*.pyc

venv/

.env

node_modules/

dist/

build/

.idea/

.vscode/

coverage/

uploads/

logs/

---

# VENV SETUP

Provide commands:

python -m venv venv

Windows:

venv\Scripts\activate

Linux/Mac:

source venv/bin/activate

pip install -r requirements.txt

---

# DOCKER SUPPORT

Create:

Dockerfile Backend

Dockerfile Frontend

docker-compose.yml

Single command startup.

---

# TESTING

Backend:

Pytest

Frontend:

Vitest

React Testing Library

Coverage Reports

---

# DOCUMENTATION

Generate:

README.md

API Documentation

Installation Guide

Deployment Guide

Environment Guide

Database Migration Guide

Admin Guide

QR Menu Guide

Billing Guide

---

# DELIVERABLES

Generate complete production-ready source code.

Include:

1. FastAPI Backend
2. React Frontend
3. SQLite Dev Mode
4. SQLite Cloud Production Mode
5. QR Menu System
6. POS Billing System
7. Restaurant Website
8. Admin Dashboard
9. JWT Authentication
10. Docker Setup
11. API Documentation
12. Deployment Documentation
13. Database Migrations
14. Unit Tests
15. Responsive UI

Architecture must be enterprise-grade, scalable, secure, maintainable, and suitable for restaurants ranging from single outlet to multi-branch operations.




  • Super Admin:  admin@dalbatti.com  /  admin123 
  • Manager:  manager@dalbatti.com  /  manager123 
  • Cashier:  cashier@dalbatti.com  /  cashier123 


 Access Frontend:  http://localhost 
  • Access API Docs:  http://localhost:8000/docs 