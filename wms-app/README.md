# Warehouse Management System

A full-stack WMS web application with React frontend and Node.js/Express backend using in-memory synthetic data.

## Quick Start

```bash
# 1. Install all dependencies (root + server + client)
cd wms-app
npm install

# 2. Start both servers
npm start
```

The app opens at **http://localhost:3000**

| Service | URL |
|---------|-----|
| Frontend (React/Vite) | http://localhost:3000 |
| Backend API (Express) | http://localhost:5000 |

## Login Credentials

| Username   | Password   | Role               |
|------------|------------|--------------------|
| `admin`    | `admin123` | Warehouse Manager  |
| `operator` | `op123`    | Warehouse Operator |

## Features

- **Dashboard** — inventory metrics, low-stock alerts, recent orders, order status summary
- **Inventory** — searchable/filterable table with add, edit, delete; stock status indicators
- **Orders** — inbound (purchase) and outbound (sales) orders with status workflow (pending → processing → fulfilled / cancelled); fulfilling an order automatically updates stock quantities

## Project Structure

```
wms-app/
├── package.json          # root runner (concurrently)
├── server/
│   ├── index.js          # Express entry point (port 5000)
│   ├── data/mockData.js  # 25 items + 20 orders, in-memory
│   ├── middleware/auth.js
│   └── routes/
│       ├── auth.js
│       ├── dashboard.js
│       ├── inventory.js
│       └── orders.js
└── client/
    ├── vite.config.js    # dev server + /api proxy
    └── src/
        ├── App.jsx       # routes + auth guard
        ├── index.css     # all styles
        ├── api/client.js
        ├── context/AuthContext.jsx
        ├── components/   Layout, Modal
        └── pages/        Login, Dashboard, Inventory, Orders
```

## API Endpoints

All endpoints except `/api/auth/login` require `Authorization: Bearer wms-demo-token-2025`.

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Authenticate |
| GET | `/api/dashboard` | Metrics + low stock + recent orders |
| GET | `/api/inventory` | List items (search, category, zone, sort filters) |
| POST | `/api/inventory` | Add item |
| PUT | `/api/inventory/:id` | Update item |
| DELETE | `/api/inventory/:id` | Delete item |
| GET | `/api/orders` | List orders (type, status filters) |
| POST | `/api/orders` | Create order |
| PUT | `/api/orders/:id` | Update order status |

## Sample Data

- **25 inventory items** across 5 categories: Electronics, Tools, Packaging, Raw Materials, Safety Equipment
- **20 orders** — a mix of inbound (purchase) and outbound (sales) at various statuses
- **4 low-stock items** pre-configured to demonstrate alerts
- Warehouse zones A–D with shelf locations (e.g., `A1-01`)

Data is reset on server restart (in-memory only).
