# Member 1 — Authentication & User Management (Project Coordinator)

- **Assigned To**: Member 1 (Project Coordinator)
- **Suggested Git Branch**: `member-1-auth-profile`

## Owned Files & Folders
- `src/features/auth/AuthContext.jsx` — Global authentication Context (`AuthProvider`, `useAuth`), `login`, `signup`, `logout`, cross-tab `storage` listener, and `db.json` user/wallet sync.
- `src/features/auth/ProtectedRoute.jsx` — Route guard redirecting unauthenticated users to `/login`.
- `src/features/auth/Login.jsx` — Controlled login form with validation and password visibility toggle.
- `src/features/auth/Signup.jsx` — Controlled signup form with email format, password length, confirmation, and API duplicate-email handling.
- `src/features/auth/index.js` — Public module exports (`AuthProvider`, `useAuth`, `ProtectedRoute`, `Login`, `Signup`).
- `src/features/profile/Profile.jsx` — User profile overview, read-only account details, Redux credit summary, user's published skills (`teacherId`), and booked sessions (`studentId`).
- `src/features/profile/index.js` — Public export (`Profile`).
- `src/test/context/AuthContext.test.jsx` — Unit/integration tests for signup, duplicate email, login, password exclusion, and logout.

## Key Functions, Hooks & State
- `useAuth()` — Returns `{ user, isAuthenticated, login, logout, signup }` and throws if used outside `AuthProvider`.
- `toPublicUser()` — Strips `password` before storing user data in React state.
- `findDatabaseUserByEmail()` — Case-insensitive lookup against `GET /users`.
- `Profile` uses `useState`, `useEffect`, `useSelector` (Redux `wallet.credits`), `useAuth()`, and `useNavigate()`.

## APIs Used
- `GET /users`, `GET /users/:id`, `POST /users`, `DELETE /users/:id` (signup rollback)
- `POST /wallets` (initializes `4.5` credits on new signup)
- `GET /skills`, `GET /sessions?studentId=:id` (in `Profile.jsx`)

## Dependencies & Coordination
- Imports `get`, `post`, `remove` from `src/services/api.js`.
- Imports `SkillCard` from `src/features/discovery`.
- Imports UI primitives from `src/components/ui`.
- **Do not modify without coordination**: `src/services/api.js`, `src/App.jsx`, `db.json` schema.

## How to Run & Test
- `npm run json-server` (port `5000`) + `npm run dev`
- `npx vitest run src/test/context/AuthContext.test.jsx`

## Main Workflows & Likely Viva Questions
1. **Why does `AuthContext` pass `null` to `createContext(null)`?** So `useAuth()` detects missing `AuthProvider` and throws a clear error.
2. **How does `signup` prevent duplicate accounts?** It queries `/users` and compares normalized (`trim().toLowerCase()`) emails against `db.json` before creating a user or wallet.
3. **Why is `password` excluded from `db.json` and React `user` state?** `db.json` is plaintext on disk; `toPublicUser()` strips `password` from React state, and demo login limitations are documented.
4. **How does `ProtectedRoute` work?** Checks `isAuthenticated` from `useAuth()` and returns `<Navigate to="/login" replace />` if false.
