# LP Community — final frontend report

Status of the React frontend after the final review (stage 7). Everything listed as
“verified” was exercised in a real browser (Playwright + Chromium) against `npm run dev`.

## 1. Completed features

| Area | What exists |
| --- | --- |
| Design system | Dark (template) and light themes via CSS tokens, Onest font, tones, radii, shadows, motion with reduced-motion support; 20+ reusable UI components |
| Layout | Header (global search Ctrl+K, messages, notifications, theme, profile menu), collapsible sidebar with anonymous-chat widget, mobile drawer + bottom bar, per-page titles, scroll reset on navigation |
| Auth (local demo) | Login, 3-step registration with `@lpnu.ua` validation and on-screen code, password recovery, remember me, logout, cross-tab sync, password change |
| Dashboard | Greeting, quick links, announcements, communities, upcoming events, important notifications, recent projects, profile stats, topics, mini calendar, feedback form |
| Announcements | Search, 8 categories, sort, period, author/pinned filters (URL state), detail page with author, date, views, deadline, related |
| Communities | Search, categories, sort, “my communities”, join/leave, detail with posts (write, delete own, like), info, admins, events, similar |
| Projects | Search, status/skill filters, sort, “my projects”, detail with members, skills, roles, join/leave, owner status/delete, create form with live preview |
| Events | Month / week / day calendar, navigation, type filter, search, day panel, upcoming list, create/delete own events, RSVP |
| Learning | Notes, textbooks, methodicals, programming resources; search, type/subject/course filters, sort, saved; detail with reservation, outline download, external links |
| Marketplace | 5 categories, search, condition/price filters, sort, favourites, my listings, detail with seller + contact reveal, create form, mark sold, delete |
| Profiles | Avatar upload/colour, name, institute, department, year, specialty, group, bio, skills, interests, Telegram; edit form; public student profiles |
| Messaging | Conversation list with search & unread badges, chat with day separators and timestamps, group chats, details (mute, mark unread, delete), new conversation |
| Anonymous chat | Pseudonym identity card, topic matching, history, end/delete/clear, widget shares state |
| Settings | Theme, sidebar, change password, clear this account’s local data, sign out |

## 2. Issues fixed in the final review

- **Crash**: community detail page referenced an undefined variable after a refactor (found by the regression run); lint now enforces `no-undef` with a browser environment so this class of bug is caught automatically.
- **Mobile overflow**: cards inside CSS grids were stretched by truncated text (dashboard, UI kit) — `Card` now sets `min-w-0`.
- **Contrast (WCAG AA)**: subtle text, solid green/orange/pink/cyan/danger badges, chat timestamps and violet bubbles were below 4.5:1; tokens adjusted while keeping the template’s accent colours for bars, dots and gradients.
- **Keyboard / screen readers**: custom radio cards replaced by a reusable `RadioGroup` on native radios (arrow keys work); scrollable chat logs are focusable; labels on badges/icons get proper roles; calendars no longer claim ARIA grid semantics they don’t implement; dropdown separator and option states fixed.
- **Navigation**: pages now scroll to top on navigation and restore position on Back; every route sets a document title (detail pages use the item title).
- **Settings** was a placeholder linked from the profile menu — now functional.
- **Code quality**: extracted `ResultsGrid` (5 list pages) and `ToneSwatchPicker` (2 colour pickers); removed unused exports and template leftovers (`@types/react*`); runtime font moved to `dependencies`; lint config added.

## 3. Verification performed

- All 26 app routes + 3 auth routes loaded at desktop (1440), laptop (1280), tablet (834) and mobile (390), dark and light themes: **0 console errors, 0 horizontal overflow**.
- axe-core (WCAG 2 A/AA) on every route, both themes, desktop and mobile: **0 violations**.
- 81 distinct internal links: **0 broken**.
- Scripted user flows (all passing): filters/search/sort with URL state on every list page; detail pages and back-navigation; join/leave, likes, posts, RSVP, reservations, favourites; project, event and listing creation with validation, ownership controls; registration, login errors, password reset, remember-me, logout; profile editing; messaging (send, simulated reply, unread, mute, mark unread, new conversation); anonymous chat (match, send, end, new alias); settings (theme persistence, password change, data reset); keyboard (skip link, menus, Ctrl+K, modal focus trap and focus return).
- `npm run lint` (0 warnings) and `npm run build` succeed.

## 4. Remaining limitations

- **No backend.** All data is mock data or `localStorage`; nothing is shared between browsers or users.
- **Authentication is not secure.** Accounts live in the browser; hashing on the client is not protection. No e-mail is sent — codes are shown on screen.
- **Simulated people.** Message replies and anonymous chat partners are generated; new accounts get sample conversations.
- **Not implemented:** “Знайомства” (placeholder page), real file uploads/downloads (notes download a generated Markdown outline), comments on posts (count only), notifications are a fixed mock set.
- **Scroll restoration** on Back is partial for lists whose data loads asynchronously.
- **No automated test suite** in the repo; checks were run with ad-hoc browser scripts.
- Main bundle ~109 kB gzip (includes mock data used by global search).

## 5. Recommended next steps

1. Build the backend and replace `src/services/*` one module at a time (contracts below).
2. Add a test suite: Vitest + Testing Library for services/components, Playwright for the user flows listed above (they can be ported from the review scripts), run in CI with lint and build.
3. Introduce a data-fetching cache (e.g. TanStack Query) once a real API exists — it replaces `useAsync` and fixes list scroll restoration.
4. Move global search to a server endpoint so mock data leaves the main bundle.
5. Real-time messaging (WebSocket) and moderation/reporting for anonymous chat and marketplace.
6. i18n extraction (all UI strings are Ukrainian literals today), image uploads to object storage, PWA/offline if needed.

## 6. Backend integration requirements

| Domain | Endpoints the UI expects (shapes = current mock objects) |
| --- | --- |
| Auth | `POST /auth/register/start` (email → sends code), `POST /auth/verify`, `POST /auth/register/complete`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/password/reset/start|complete`, `POST /auth/password/change`, `GET /me`. Sessions via HTTP-only cookies; enforce `@lpnu.ua`, rate-limit codes. |
| Profiles | `GET/PATCH /me/profile`, `POST /me/avatar` (upload), `GET /students/:id`, `GET /students?q=` |
| Announcements | `GET /announcements?q&category&sort&period&author&pinned`, `GET /announcements/:id` (increments views server-side) |
| Communities | `GET /communities?…`, `GET /communities/:id`, `POST/DELETE /communities/:id/membership`, `GET/POST /communities/:id/posts`, `DELETE /posts/:id`, `POST/DELETE /posts/:id/like` |
| Projects | `GET /projects?…`, `GET/POST /projects`, `PATCH/DELETE /projects/:id` (owner only), `POST/DELETE /projects/:id/membership` |
| Events | `GET /events?from&to&type&q`, `POST /events`, `DELETE /events/:id` (owner), `POST/DELETE /events/:id/rsvp` |
| Learning | `GET /resources?…`, `GET /resources/:id`, `GET /resources/:id/file`, `POST/DELETE /resources/:id/reservation`, `POST/DELETE /me/saved/:id` |
| Marketplace | `GET /listings?…`, `GET/POST /listings`, `PATCH/DELETE /listings/:id` (owner), `POST/DELETE /me/favorites/:id` |
| Messaging | `GET /conversations`, `GET /conversations/:id/messages?before`, `POST /conversations/:id/messages`, `POST /conversations` (direct), `PATCH /conversations/:id` (mute, read), WebSocket for new messages/typing |
| Anonymous chat | `POST /anonymous/match {topic}`, WebSocket relay that never exposes identities, `POST /anonymous/:id/end`, report/moderation endpoints |
| Notifications & feedback | `GET /notifications`, `POST /notifications/read`, `POST /feedback` |

Ownership checks (`ownerId`) and all validation currently done in the UI must be enforced by the server.
