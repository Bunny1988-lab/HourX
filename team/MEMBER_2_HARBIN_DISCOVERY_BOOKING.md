# Member 2 — Skill Discovery & Booking (Harbin)

- **Assigned To**: Harbin
- **Suggested Git Branch**: `member-2-harbin-discovery-booking`

## Owned Files & Folders
- `src/features/discovery/Discover.jsx` — Fetches `GET /skills` once on mount, filters in-memory by search text and category, displays result count and empty/loading/error states.
- `src/features/discovery/SkillCard.jsx` — Reusable skill card displaying category, level, title, description, teacher, rating, credit cost, and link to `/skill/:id`.
- `src/features/discovery/index.js` — Public exports (`Discover`, `SkillCard`).
- `src/features/booking/SkillDetails.jsx` — Fetches `GET /skills/:id` and related category skills, enforces self-booking, invalid-cost, and insufficient-credit checks, prevents rapid double-clicks (`isBookingRef`), and dispatches `bookSkillSession` + `fetchWallet`.
- `src/features/booking/index.js` — Public export (`SkillDetails`).
- `src/test/pages/SkillDetails.test.jsx` — Workflow tests for valid booking and self-booking prevention.

## Key Components, Hooks & State
- `Discover`: `skills`, `loading`, `error`, `searchTerm`, `selectedCategory` (`useState`, `useEffect`).
- `SkillDetails`: `skill`, `relatedSkills`, `loading`, `notFound`, `error`, `isBooking`, `isBooked`, `bookingError`, `isBookingRef` (`useRef`), `useParams()`, `useDispatch()`, `useSelector()`.

## APIs Used
- `GET /skills`
- `GET /skills/:id`
- `GET /skills?category=:category`
- Indirectly via Redux `bookSkillSession`: `GET /wallets?userId=...`, `POST /sessions`, `PATCH /wallets/:id`, `DELETE /sessions/:id` (rollback).

## Dependencies & Coordination
- Imports `useAuth` from `src/features/auth`.
- Imports `bookSkillSession`, `fetchWallet` from `src/features/wallet`.
- Imports `get` from `src/services/api.js` and UI primitives from `src/components/ui`.
- **Do not modify without coordination**: `src/features/wallet/walletSlice.js` (owned by Divanshu) or `SkillCard` props (used by Gandharv's `Home` and Member 1's `Profile`).

## How to Run & Test
- `npm run json-server` + `npm run dev`
- `npx vitest run src/test/pages/SkillDetails.test.jsx`

## Main Workflows & Likely Viva Questions
1. **Why does `Discover.jsx` fetch `/skills` once instead of on every keystroke?** Fetching once on mount and filtering in memory keeps typing instant and avoids flooding the server.
2. **How does `SkillDetails.jsx` prevent duplicate bookings on rapid clicks?** It combines `isBooking` state (disabling the button) with a synchronous `isBookingRef.current` lock.
3. **How is self-booking blocked?** `isOwnSkill` compares `String(skill.teacherId) === String(activeUserId)` in both UI and `bookSkillSession`.
4. **What happens if `/skills/:id` returns `404`?** `SkillDetails` sets `notFound = true` and renders the `EmptyState` with a link back to `/discover`.
