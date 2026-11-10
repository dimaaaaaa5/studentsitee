# LP Community

Студентська платформа спільноти НУ «Львівська політехніка».

**Stack:** React 19 · Vite · JavaScript · Tailwind CSS v4 · React Router · Lucide React

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run lint
```

Sign in with the demo account **dmytro.andrushkov@lpnu.ua / demo12345** (or the "Увійти як демо-студент"
button), or register any `…@lpnu.ua` address. The design system showcase is at `/ui-kit`.

## ⚠️ Authentication is a local demo

There is no backend. Accounts, sessions, messages and everything you create are stored in
**this browser's localStorage**. Passwords are kept as salted SHA-256 hashes only to avoid plain
text — this is *not* security. No e-mail is sent: verification and password-reset codes are shown
on screen. Message partners and anonymous chat partners are simulated. Do not use real passwords.

See `src/services/README.md` for what each service would become with a real API.

## Structure

```
src/
  components/ui/        Design-system primitives: Button, IconButton, Input, PasswordInput, Textarea,
                        Select/Dropdown, Checkbox, RadioGroup, TagInput, OtpInput, Stepper, Card,
                        Badge, Chip, Avatar, Modal, ConfirmDialog, Skeleton/Spinner, EmptyState
  components/layout/    Header, Sidebar (+ drawer), BottomNav, GlobalSearch, menus, PageHeader,
                        ContentWithAside, BackLink, RouteTitle, NavigationProgress
  components/widgets/   Reusable composites (SectionCard, ResultsGrid, SearchField, MiniCalendar,
                        CoverArt, AnonymousChatWidget, DemoNotice, ToneSwatchPicker, …)
  components/features/  Feature components per domain (announcements, communities, projects,
                        events, study, market, messages, anonymous, chat, profile, auth, dashboard)
  pages/                One folder per route (lazy-loaded)
  layouts/ router/      App/Auth shells, route table with titles, protected/guest routes
  context/ hooks/       Auth, Theme, UI, Notifications, Activity providers and hooks
  services/             All data access (mock API + localStorage) — see services/README.md
  data/ constants/      Mock data, categories, university directory, tones
  utils/ styles/        Formatting, dates, class merging; design tokens (index.css)
```

## Quality checks

```bash
npm run lint    # oxlint with browser env, no-undef, React hooks and jsx-a11y rules (.oxlintrc.json)
npm run build
```

There is no automated test suite in the repository yet; the final review was done with
browser-driven checks (see `docs/FINAL_REPORT.md`).

Theme tokens live in `src/styles/index.css` as `--lp-*` variables for `data-theme="dark"`
(default) and `"light"`, exposed to Tailwind as `bg-surface`, `text-muted`, `border-line`,
`rounded-card`, `shadow-card`, `w-sidebar`, `h-header`, etc.
