# Shared Code Ownership & Maintenance Guide

HourX keeps one React application, one Redux store, one API service, and one JSON Server database. Shared resources must not be duplicated inside feature folders.

## Shared Resources

| Resource | Path | Maintainer / Coordinator | Rule |
| :--- | :--- | :--- | :--- |
| **API Client** | `src/services/api.js` | Coordinated by all (Gandharv merges) | All `fetch()` calls go through `get`, `post`, `put`, `patch`, `remove`. Never scatter raw `fetch()` in pages. |
| **Redux Store** | `src/store/store.js` | Gandharv (store setup) / Divanshu (`wallet` slice) | Only one Redux store exists. `walletReducer` is imported from `src/features/wallet`. |
| **Shared UI Kit** | `src/components/ui/*`, `Button.jsx`, `Navbar.jsx`, `CreditBalance.jsx`, `EditorialArt.jsx` | Gandharv | Keep editorial styling (warm ivory, deep plum, terracotta, sage) consistent. Coordinate prop changes before editing. |
| **Styles & Motion** | `src/styles/tokens.css`, `src/index.css`, `src/motion/variants.js` | Gandharv | Do not override global tokens locally inside feature folders. |
| **Entry & Routing** | `src/main.jsx`, `src/App.jsx` | Gandharv | Feature pages are imported only via their `src/features/<name>/index.js` barrel. |
| **Seed & DB Files** | `db.json`, `src/data/*` | Coordinated by all | Never commit test mutations or plaintext passwords to `db.json`. |
| **Test Setup & Fixtures** | `src/test/setup.js`, `src/test/fixtures/test-db.json` | Gandharv | Unit tests mock `services/api.js`; `realApi.test.js` uses an isolated temp DB on port `5099`. |
