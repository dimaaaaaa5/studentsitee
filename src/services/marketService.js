import { LISTINGS } from '@/data/market'
import { getInstitute } from '@/constants/university'
import { delay, respond } from './api'
import { createPersistentStore } from './createStore'

/** Listings created by the student (persisted locally), shown before the seed data. */
export const marketStore = createPersistentStore('lp-user-listings', [])

const allListings = () => [...marketStore.getSnapshot(), ...LISTINGS]

export const MARKET_SORTS = [
  { value: 'new', label: 'Нові' },
  { value: 'cheap', label: 'Дешевші' },
  { value: 'expensive', label: 'Дорожчі' },
  { value: 'popular', label: 'Популярні' },
]

export const getListings = () => respond(allListings())

export async function getListing(id) {
  const item = allListings().find((l) => l.id === id)
  if (!item) throw new Error('not-found')
  return respond(item, 250)
}

export const getSellerListings = (item, limit = 3) =>
  respond(allListings().filter((l) => l.id !== item.id && l.seller.name === item.seller.name && !l.sold).slice(0, limit), 200)

export async function createListing(input, user) {
  await delay(500)
  const listing = {
    id: `ul-${crypto.randomUUID().slice(0, 8)}`,
    title: input.title.trim(),
    category: input.category,
    price: input.free ? 0 : Number(input.price),
    priceUnit: input.category === 'services' ? input.priceUnit || undefined : undefined,
    condition: input.category === 'services' ? undefined : input.condition,
    negotiable: input.negotiable,
    description: input.description.trim(),
    seller: { name: user.fullName, info: `${getInstitute(user.institute)?.short ?? 'Студент'}, ${user.year} курс`, rating: null, deals: 0 },
    contact: input.contact.trim(),
    location: input.location.trim(),
    createdAt: new Date().toISOString(),
    views: 0,
    ownerId: user.id,
  }
  marketStore.set((list) => [listing, ...list])
  return listing
}

export const updateMyListing = (id, patch) => marketStore.set((list) => list.map((l) => (l.id === id ? { ...l, ...patch } : l)))
export const deleteMyListing = (id) => marketStore.set((list) => list.filter((l) => l.id !== id))

export function filterListings(list, { q = '', category = 'all', condition = 'all', minPrice = '', maxPrice = '', sort = 'new', scope = 'all', favoriteIds = [], userId }) {
  const query = q.trim().toLowerCase()
  const min = minPrice === '' ? 0 : Number(minPrice)
  const max = maxPrice === '' ? Infinity : Number(maxPrice)
  const result = list.filter(
    (l) =>
      (category === 'all' || l.category === category) &&
      (condition === 'all' || l.condition === condition) &&
      l.price >= min &&
      l.price <= max &&
      (scope !== 'mine' || (l.ownerId && l.ownerId === userId)) &&
      (scope !== 'favorites' || favoriteIds.includes(l.id)) &&
      (!query || [l.title, l.description, l.seller.name].some((f) => f.toLowerCase().includes(query))),
  )
  const sorters = {
    new: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    cheap: (a, b) => a.price - b.price,
    expensive: (a, b) => b.price - a.price,
    popular: (a, b) => b.views - a.views,
  }
  // Sold items sink to the bottom.
  return result.sort((a, b) => Number(Boolean(a.sold)) - Number(Boolean(b.sold)) || (sorters[sort] ?? sorters.new)(a, b))
}
