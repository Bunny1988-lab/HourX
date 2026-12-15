# HourX — Module Integration & Git Collaboration Guide

## Module Dependency Flow (No Circular Dependencies)
```text
src/services/api.js  <--  src/features/wallet/walletSlice.js  <--  src/store/store.js
        ^                            ^                                    ^
        |                            |                                    |
src/features/auth  <--  teaching, booking, discovery, home, profile  <--  src/App.jsx
```
- **Rule**: Import from a feature's `index.js` barrel (`../auth`, `../wallet`, `../discovery`), never from internal files.

## Cross-Module Interfaces
- **Auth (`src/features/auth`)** exports: `AuthProvider`, `useAuth`, `ProtectedRoute`, `Login`, `Signup`.
- **Wallet (`src/features/wallet`)** exports: `Wallet`, `walletReducer`, `fetchWallet`, `bookSkillSession`, `publishSkillAndEarnCredit`, `resetWallet`.
- **Discovery (`src/features/discovery`)** exports: `Discover`, `SkillCard`.
- **Booking (`src/features/booking`)** exports: `SkillDetails`.
- **Home (`src/features/home`)** exports: `Home`, `SessionCard`.
- **Teaching (`src/features/teaching`)** exports: `Teach`.
- **Profile (`src/features/profile`)** exports: `Profile`.

## Suggested Git Branch Workflow
- Keep one shared `main` branch.
- Each member works on their feature branch:
  - `member-1-auth-profile`
  - `member-2-harbin-discovery-booking`
  - `member-3-gandharv-home-integration`
  - `member-4-divanshu-teaching-wallet`
- Make small, feature-specific commits and open a PR/review before merging into `main`.
- After every merge into `main`, run:
  1. `npm test` (must pass all 7 test files / 31 tests)
  2. `npm run build` (must compile with exit code `0`)
  3. Quick smoke check with `npm run json-server` + `npm run dev`.
