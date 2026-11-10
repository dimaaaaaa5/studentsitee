// Detail-page URLs per content type. Types without a page (events, for now) open in the preview dialog.
const DETAIL_ROUTES = {
  announcement: (id) => `/announcements/${id}`,
  community: (id) => `/communities/${id}`,
  project: (id) => `/projects/${id}`,
  resource: (id) => `/study/${id}`,
  listing: (id) => `/market/${id}`,
}

export const itemHref = (type, id) => DETAIL_ROUTES[type]?.(id) ?? null
