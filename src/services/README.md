# Services layer

UI components never call Supabase directly — they call these modules (usually through a
context or hook). The client lives in `src/lib/supabase.js`; keys come from `.env.local`.

| Module | Tables |
| --- | --- |
| `authService` | Supabase Auth, `profiles`, bucket `avatars` |
| `activityService` | `community_members`, `event_attendees`, `project_members`, `post_likes`, `announcement_views`, `saved_resources`, `book_reservations` |
| `announcementsService` | `announcements` |
| `communitiesService` | `communities`, `community_posts` |
| `eventsService` | `events` |
| `projectsService` | `projects`, `project_members` |
| `resourcesService` | `resources`, bucket `resources` |
| `messagesService` | `conversations`, `conversation_members`, `messages` (+ Realtime) |
| `notificationsService` | `notifications` (+ Realtime) |
| `studentsService` | `profiles` |
| `feedbackService` | `feedback` |

`createRemoteStore` (createStore.js) keeps lists that several pages share (events, projects,
posts, conversations) in memory, so changes show at once; it is cleared on logout.

Counts (members, attendees, likes, views) are returned **without** the current student: the
pages add them themselves when they joined / liked, so the number updates instantly.
