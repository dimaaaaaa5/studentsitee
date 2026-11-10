// Simulated network latency for the mock API layer.
export const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms))

/** Resolve mock data after a short delay, returning a copy to avoid shared mutation. */
export async function respond(data, ms) {
  await delay(ms)
  return structuredClone(data)
}
