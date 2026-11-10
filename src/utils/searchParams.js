/**
 * Build the next URLSearchParams from the *current* URL.
 *
 * React Router's functional setSearchParams(prev => …) receives the params captured at the
 * last render, so two quick updates (e.g. pick a category, then type a search) would make the
 * second one overwrite the first. Reading window.location avoids that.
 */
export function nextSearchParams(mutate) {
  const next = new URLSearchParams(window.location.search)
  mutate(next)
  return next
}
