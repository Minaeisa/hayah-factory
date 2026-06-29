# Hayah Factory — Factory Management Desktop App

A full-featured **Electron desktop application** built for a food-packaging factory. Manages inventory, sales, purchases, employees, and finances — all in Arabic with a modern dark UI.

![Electron](https://img.shields.io/badge/Electron-40.x-47848F?style=flat&logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?style=flat&logo=sqlite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/Language-JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

---

## Features

### 📦 Inventory Management
- Track stock levels for all products with visual progress bars
- Low-stock alerts with a configurable threshold
- Product image showcase for packaged goods

### 💰 Financial Management (Admin)
- Three separate balance pockets: **Cash Safe**, **Bank Account**, **E-Wallet**
- Deposit from external sources or transfer between pockets
- Real-time balance validation before any transaction

### 🛒 Sales & Purchases
- Create invoices with multiple line items
- Support for **full payment**, **credit (آجل)**, and **partial payment**
- Sales and purchase archive with print-ready invoices

### 🧾 Invoice Printing
- Printable invoice layout with company header, item breakdown, and balance summary

### 👥 Customers & Suppliers
- Full customer/supplier ledger with running balance
- One-click account statement per person
- Cash payment recording per contact

### 🏭 Manufacturing & Packaging
- Convert raw materials into packaged products
- Automatically calculates and logs production waste

### 👷 Employee Management
- Add employees and track their salary entitlements
- Issue monthly salary credits and cash advances
- All payouts deducted from the selected balance pocket

### 📊 Reports & Daily Log (Admin only)
- Daily transaction log with full details
- Financial reports with charts (recharts)
- Excel export support

### 🔐 Authentication
- Admin and Employee roles
- SHA-256 password hashing via Web Crypto API
- Admin-only access to sensitive tabs (reports, employees, daily log)

### 💾 Data Persistence
- **SQLite** via `better-sqlite3` for reliable local storage
- JSON backup & restore
- Full data wipe option for fresh start

---

## Tech Stack

| Layer | Technology |
|---|---|
| Desktop shell | Electron 40 |
| Frontend | React 19 + Vite 7 |
| Styling | Tailwind CSS v4 |
| Database | better-sqlite3 (SQLite) |
| Charts | Recharts |
| Icons | Lucide React |
| Excel export | SheetJS (xlsx) |
| IPC | Electron contextBridge + preload |

---

## Getting Started

### Prerequisites
- Node.js 18+
- Windows (primary target — packaged as `.exe`)

### Install & Run

```bash
# Install dependencies
npm install

# Rebuild native modules for Electron
npm run rebuild-native

# Start in development mode
npm run electron:dev
```

### Build

```bash
npm run electron:build
```

Output: `dist/win-unpacked/` — portable Windows executable, no installer needed.

---

## Project Structure

```
├── electron/
│   ├── main.cjs        # Electron main process + SQLite setup
│   └── preload.cjs     # Context bridge (exposes electronAPI)
├── src/
│   ├── components/     # All UI components (Dashboard, Inventory, People, etc.)
│   ├── data/           # Initial seed data
│   ├── assets/         # Product images
│   ├── App.jsx         # Root component + all state management
│   └── main.jsx        # React entry point
└── package.json
```

---

## License

Built as a client project. Source code shared for portfolio purposes.
