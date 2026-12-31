import test from 'node:test'
import assert from 'node:assert/strict'
import { filterProducts, matchesSize } from '../src/lib/productFilters.js'
import { buildHomepageCatalog } from '../src/lib/homeCatalog.js'
import { paginateItems } from '../src/lib/pagination.js'
import { formatRentalPrice } from '../src/lib/productMessages.js'
import { buildWhatsAppUrl } from '../src/lib/whatsapp.js'
import { pendingRentalAmount } from '../src/lib/bookingMath.js'

const products = [
  { id: 'a', name: 'Red Bridal', category: 'Bridal Lehenga', color: 'Red', fabric: 'Silk', rentalPrice: 2000, size: 'S - M', isAvailable: true, isFeatured: false, isActive: true, isDemo: false, createdAt: '2026-06-01T00:00:00Z', images: [{ src: '/a.webp' }] },
  { id: 'b', name: 'Blue Party', category: 'Party Wear Lehenga', color: 'Blue', fabric: 'Net', rentalPrice: 1500, size: 'M - L', isAvailable: false, isFeatured: true, isActive: true, isDemo: false, createdAt: '2026-07-01T00:00:00Z', images: [{ src: '/b.webp' }] },
  { id: 'c', name: 'Demo', category: 'Bridal Lehenga', color: 'Red', fabric: 'Silk', rentalPrice: 1000, size: 'S - M', isAvailable: true, isFeatured: true, isActive: true, isDemo: true, createdAt: '2026-08-01T00:00:00Z', images: [{ src: '/c.webp' }] },
]

test('collection filtering combines text, category, color, price, size and availability', () => {
  assert.deepEqual(filterProducts(products, { query: 'bridal', category: 'Bridal Lehenga', color: 'red', maxPrice: 2000, size: 'S', availability: 'available' }).map((item) => item.id), ['c', 'a'])
  assert.equal(matchesSize('M - L', 'L'), true)
  assert.equal(matchesSize('S - M', 'L'), false)
})

test('collection sorting and homepage catalog exclude demos and prioritize newest available items', () => {
  assert.deepEqual(filterProducts(products, { sort: 'low' }).map((item) => item.id), ['c', 'b', 'a'])
  const result = buildHomepageCatalog(products)
  assert.deepEqual(result.discoverProducts.map((item) => item.id), ['a'])
  assert.deepEqual(result.featuredProducts.map((item) => item.id), ['b'])
})

test('pagination clamps invalid pages and slices without changing source array', () => {
  const items = Array.from({ length: 50 }, (_, index) => index)
  assert.deepEqual(paginateItems(items, 2, 24), { page: 2, pageCount: 3, items: items.slice(24, 48) })
  assert.equal(paginateItems(items, 99, 24).page, 3)
  assert.equal(paginateItems([], 0).pageCount, 1)
})

test('price formatting and WhatsApp URL encode user-facing content', () => {
  assert.match(formatRentalPrice(1500), /1,500/)
  const url = buildWhatsAppUrl('+91 98765 43210', 'Interested in red lehenga & dates')
  assert.match(url, /^https:\/\/wa\.me\/919876543210\?text=/)
  assert.match(url, /%26/)
  assert.equal(buildWhatsAppUrl('', 'hello'), null)
})

test('pending rental amount never displays a negative balance', () => {
  assert.equal(pendingRentalAmount({ rental_amount: 5000, amount_paid: 1200 }), 3800)
  assert.equal(pendingRentalAmount({ rental_amount: 5000, amount_paid: 6000 }), 0)
})
