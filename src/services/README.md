# Services layer

UI components never touch storage directly — they call these modules (usually through a
context or hook). Every function that would be a network call is `async`, so replacing the
local demo with a real API means rewriting these files, not the pages.

| Module | Demo implementation | Future backend |
| --- | --- | --- |
| `authService` | Accounts in `localStorage` (salted SHA-256, **not secure**), codes shown on screen | Auth API with real e-mail, server sessions / HTTP-only cookies |
| `messagesService` | Per-account store, simulated replies | REST + WebSocket |
| `anonymousService` | Per-account store, simulated partners | Server-side matching & relay without identity |
| `contentService`, `announcementsService`, `communitiesService`, `projectsService`, `eventsService`, `resourcesService`, `marketService` | Mock data + `localStorage` for user-created items | REST endpoints |

`createStore.js` (`createPersistentStore`) is the only place that persists user-created data;
`storage.js` wraps Web Storage for the auth/session keys.
