# DocVault – Document Management System

A full-featured Document Management System built with React + Vite.  
Designed as per the SRS prepared at **Jaypee University of Information Technology**.

## Features

- 🔐 User Authentication & Role-Based Access Control
- 📁 Local File Management (browse, rename, delete, preview)
- ☁️ Google Drive Integration (OAuth 2.0)
- 🟦 OneDrive Integration (Microsoft OAuth)
- 🔄 Cloud-to-Cloud File Transfer with progress tracking
- 🔍 Unified Search & Filtering across all platforms
- 👁 File Preview (PDF, images, text)
- 🛡 Admin Panel (user management, activity logs, reports)

## Tech Stack

- **Frontend:** React 18, Vite
- **Styling:** CSS-in-JS (inline styles with design tokens)
- **Auth:** JWT simulation (connect real backend for production)
- **APIs:** Google Drive API, Microsoft Graph API (OAuth 2.0)

## Getting Started

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm run build
```

## Demo Credentials

| Role  | Email                  | Password |
|-------|------------------------|----------|
| Admin | nishit@juit.ac.in      | any      |
| User  | nidhi@juit.ac.in       | any      |
| User  | nishant@juit.ac.in     | any      |

## Deployment (Vercel)

1. Push this repo to GitHub
2. Import the repo in [vercel.com](https://vercel.com)
3. Framework preset: **Vite**
4. Build command: `npm run build`
5. Output directory: `dist`
6. Click **Deploy** ✅

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── Icon.jsx
│   ├── FileRow.jsx
│   ├── PreviewModal.jsx
│   ├── TransferModal.jsx
│   ├── Navbar.jsx
│   └── Sidebar.jsx
├── pages/            # Page-level components
│   ├── AuthScreen.jsx
│   ├── Dashboard.jsx
│   ├── FileExplorer.jsx
│   ├── SearchPage.jsx
│   ├── AdminPanel.jsx
│   └── SettingsPage.jsx
├── data/             # Seed data & constants
│   └── seedData.js
├── styles/           # Shared style tokens
│   └── styles.js
├── App.jsx           # Root component + routing
└── main.jsx          # Entry point
```

## Authors

- Nishit Aggarwal
- Nidhi Chawla  
- Nishant Dhiman

*Jaypee University of Information Technology – February 2026*
