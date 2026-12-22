/**
 * Everything the shop charges, in one place. Prices are in rupees and include taxes.
 * Change a number here and the home page, checkout and FAQ all follow.
 */

export type PackId = 'single' | 'triple'

export const PACKS: Record<PackId, { name: string; bottles: number; price: number }> = {
  single: { name: '1 bottle', bottles: 1, price: 599 },
  triple: { name: '3 bottles', bottles: 3, price: 1699 },
}

/** saving on the 3-pack against three single bottles */
export const TRIPLE_SAVING = PACKS.single.price * 3 - PACKS.triple.price

/**
 * Subscription: the same packs, delivered on repeat, for less.
 * PLACEHOLDER: 10% off is a suggestion. Set the real discount here.
 */
export const SUBSCRIBE_DISCOUNT = 0.1
export const subPrice = (id: PackId) => Math.round(PACKS[id].price * (1 - SUBSCRIBE_DISCOUNT))

export type Plan = 'once' | 'monthly'
export const FREQUENCIES = [
  { id: '2w', label: 'Every 2 weeks', short: 'every 2 weeks' },
  { id: '1m', label: 'Every month', short: 'every month' },
  { id: '2m', label: 'Every 2 months', short: 'every 2 months' },
] as const
export type FrequencyId = (typeof FREQUENCIES)[number]['id']

/** an extra jigger, added to any order (first orders already get one in the box) */
export const JIGGER_PRICE = 149

/**
 * Shipping is charged by where the order goes.
 * PLACEHOLDER RATES: replace them with your courier's rates per order, or swap
 * shippingFor() for a live rate lookup from the courier (Shiprocket, Delhivery…).
 */
export type Zone = 'local' | 'south' | 'rest' | 'remote'

export const SHIPPING_RATES: Record<Zone, { label: string; price: number }> = {
  local: { label: 'Karnataka', price: 60 },
  south: { label: 'South India', price: 80 },
  rest: { label: 'Rest of India', price: 100 },
  remote: { label: 'North-East, J&K, Ladakh, islands', price: 150 },
}

const SOUTH = ['Andhra Pradesh', 'Kerala', 'Puducherry', 'Tamil Nadu', 'Telangana', 'Goa']
const REMOTE = [
  'Arunachal Pradesh', 'Assam', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Sikkim', 'Tripura',
  'Jammu and Kashmir', 'Ladakh', 'Andaman and Nicobar Islands', 'Lakshadweep',
]

/** shipping for an order going to this state, or null until a state is chosen */
export function shippingFor(state: string) {
  if (!state) return null
  const zone: Zone = state === 'Karnataka' ? 'local' : SOUTH.includes(state) ? 'south' : REMOTE.includes(state) ? 'remote' : 'rest'
  return SHIPPING_RATES[zone]
}

export const BOTTLE_ML = 300
export const DRINKS_PER_BOTTLE = '25–30'
/** the fewest drinks a bottle makes, used for the honest "under ₹X a drink" line */
const MIN_DRINKS = 25

/** whole rupees a drink can't exceed, for a pack: 599 / 25 = 23.96, so "under ₹24" */
export const perDrinkCeiling = (id: PackId) => Math.ceil(PACKS[id].price / PACKS[id].bottles / MIN_DRINKS)
export const perBottle = (id: PackId) => Math.round(PACKS[id].price / PACKS[id].bottles)
export const JIGGER_SIDES_ML = [10, 20] as const
export const SHELF_LIFE = { sealed: '6 months', opened: '30 days' }

/** for the café receipt on the home page: an assumed café price, shown on the receipt itself */
export const CAFE_CUP = 280
export const WORKDAYS = 22
/** what one drink of PRESSO costs, at the fewest drinks a bottle makes */
export const perDrink = (id: PackId) => PACKS[id].price / PACKS[id].bottles / 25

/** PLACEHOLDER: the real inbox. The contact page shows it highlighted until it's set. */
export const EMAIL = 'hello@presso.in'

export const INSTAGRAM = { handle: '@presso.in', url: 'https://www.instagram.com/presso.in/' }

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
export const rupees = (n: number) => inr.format(n)
