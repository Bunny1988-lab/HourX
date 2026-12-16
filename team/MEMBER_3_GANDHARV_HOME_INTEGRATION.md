# Member 3 — Homepage, Shared UI & Integration (Gandharv)

- **Assigned To**: Gandharv
- **Suggested Git Branch**: `member-3-gandharv-home-integration`

## Owned Files & Folders
- `src/features/home/Home.jsx` — Hero, "How HourX works", Recommended Skills (`GET /skills` latest 3), sample Community Schedule (`upcomingSessions`), Community Story, CTA, and Footer.
- `src/features/home/SessionCard.jsx` — Displays sample upcoming session card.
- `src/features/home/index.js` — Public exports (`Home`, `SessionCard`).
- `src/App.jsx` — Top-level `<MotionConfig>`, `<AuthProvider>`, `<BrowserRouter>`, `<Routes>`, and `fetchWallet` / `resetWallet` synchronization.
- `src/main.jsx` — React 18 root render wrapped in Redux `<Provider store={store}>`.
- `src/components/Navbar.jsx`, `Button.jsx`, `CreditBalance.jsx`, `illustrations/EditorialArt.jsx`, `ui/*` — Shared design system components.
- `src/styles/tokens.css`, `src/index.css`, `src/motion/variants.js` — Design tokens (warm ivory, deep plum, terracotta, sage), typography, and Motion presets.
- `src/test/components/ui.test.jsx`, `src/test/services/api.test.js`, `src/test/integration/realApi.test.js` — Shared UI, API, and real-server integration tests.

## Key Components, Hooks & State
- `AppContent` (`App.jsx`): Uses `useLocation()`, `useDispatch()`, and `useAuth()` to sync Redux wallet state on login/logout.
- `Navbar`: Uses `useSelector` for `wallet.credits`, `useAuth()` for `isAuthenticated`/`logout`, and `useEffect` for Escape key & route-change drawer close.
- `Home`: Fetches `GET /skills` in `useEffect` with `isMounted` cleanup and loading/error/empty states.

## APIs Used
- `GET /skills` (in `Home.jsx`)
- Dispatches `fetchWallet(user.id)` (in `App.jsx`)

## Dependencies & Coordination
- Imports feature pages via barrels: `features/auth`, `features/home`, `features/discovery`, `features/booking`, `features/teaching`, `features/wallet`, `features/profile`.
- **Do not modify without coordination**: `src/components/ui/*`, `src/styles/tokens.css`, `src/App.jsx` (shared by all members).

## How to Run & Test
- `npm test` (runs all 7 test files including real API integration tests)
- `npm run build` (verifies full production bundle)

## Main Workflows & Likely Viva Questions
1. **How does `App.jsx` protect private routes?** Every authenticated page is wrapped in `<ProtectedRoute>`, while `/login` and `/signup` remain public.
2. **How is the design system shared without duplicating CSS?** Design tokens live in `src/styles/tokens.css` and `tailwind.config.js`, and reusable primitives live in `src/components/ui/`.
3. **Why does `Home.jsx` use `[...skills].reverse().slice(0, 3)`?** Spreading into a new array avoids mutating React state in place while showing the 3 newest skills first.
4. **How do the real API integration tests avoid touching `db.json`?** `realApi.test.js` copies `src/test/fixtures/test-db.json` to a temporary file and spawns an isolated JSON Server on port `5099`.
