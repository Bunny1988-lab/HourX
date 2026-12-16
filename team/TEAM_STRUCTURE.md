# HourX — Four-Member Team Structure & Ownership

HourX is a single React + Vite + Redux Toolkit + JSON Server application organized into four feature-ownership modules so each student owns a clear, explainable slice of the product without duplicating shared infrastructure.

## Team Assignments

| Member | Role | Owned Folders | Git Branch (Suggested) |
| :--- | :--- | :--- | :--- |
| **Member 1 (Coordinator)** | Authentication & User Management | `src/features/auth/`, `src/features/profile/`, `src/test/context/AuthContext.test.jsx` | `member-1-auth-profile` |
| **Member 2 (Harbin)** | Skill Discovery & Booking | `src/features/discovery/`, `src/features/booking/`, `src/test/pages/SkillDetails.test.jsx` | `member-2-harbin-discovery-booking` |
| **Member 3 (Gandharv)** | Homepage, Shared UI & Integration | `src/features/home/`, `src/components/`, `src/styles/`, `src/motion/`, `src/App.jsx`, `src/main.jsx` | `member-3-gandharv-home-integration` |
| **Member 4 (Divanshu)** | Teaching & Wallet Management | `src/features/teaching/`, `src/features/wallet/`, `src/test/pages/Teach.test.jsx`, `src/test/store/walletSlice.test.js` | `member-4-divanshu-teaching-wallet` |

## Shared Core (Single Source of Truth)
- **REST API Client**: `src/services/api.js` (coordinated across all members)
- **Redux Store**: `src/store/store.js` (mounts `walletReducer` from `src/features/wallet`)
- **Database / Seed Data**: `db.json` (JSON Server on port `5000`), `src/data/`
- **Shared UI & Tokens**: `src/components/`, `src/styles/tokens.css`, `src/index.css` (maintained by Gandharv)

## Module Boundary Rule
Features import from another feature's barrel `index.js` (e.g., `import { useAuth } from '../auth'`), never reaching into internal files directly.
