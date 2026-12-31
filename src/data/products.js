// All entries here are demonstration products, prices, and availability.
// Keep this shape close to the future Supabase product records.
import { productCategories } from './categories.js'
const makeImages = (name, colors) => [
  { id: 'front', alt: `${name} — front view demonstration placeholder`, colors },
  { id: 'detail', alt: `${name} — embroidery detail demonstration placeholder`, colors: [colors[1], colors[0]] },
  { id: 'styled', alt: `${name} — styled view demonstration placeholder`, colors: [colors[0], '#d4af37'] },
]

const entries = [
  ['LC-DEMO-001', 'gulabi-noor', 'Gulabi Noor', 'Bridal Lehenga', 2500, 'M · adjustable', 'Rose pink', 'Velvet blend', ['#a8304e', '#d88180'], true, true, 'A rose-toned bridal look with a softly festive finish.', 'गुलाबी रंग का ब्राइडल लुक, उत्सवी अंदाज़ के साथ।'],
  ['LC-DEMO-002', 'mehfil-gold', 'Mehfil Gold', 'Engagement Lehenga', 1800, 'S–M', 'Antique gold', 'Silk blend', ['#c49a43', '#efcf85'], true, true, 'A warm gold look for an intimate celebration.', 'छोटे और खास समारोह के लिए सुनहरा अंदाज़।'],
  ['LC-DEMO-003', 'shaam-e-maroon', 'Shaam-e-Maroon', 'Reception Lehenga', 2200, 'M–L', 'Deep maroon', 'Georgette blend', ['#701e33', '#b65a57'], false, true, 'A deep maroon evening look with traditional character.', 'पारंपरिक अंदाज़ वाला गहरा मरून रंग।'],
  ['LC-DEMO-004', 'chandni-rose', 'Chandni Rose', 'Party Wear Lehenga', 1200, 'S · adjustable', 'Dusty rose', 'Net blend', ['#b84c63', '#f0b3ad'], true, true, 'A light rose-toned choice for a joyful evening.', 'खुशियों भरी शाम के लिए हल्का गुलाबी अंदाज़।'],
  ['LC-DEMO-005', 'sunehri-kiran', 'Sunehri Kiran', 'Bridal Lehenga', 2800, 'L', 'Saffron gold', 'Silk blend', ['#a97a28', '#e5c274'], true, true, 'A luminous gold bridal-inspired demonstration style.', 'सुनहरे रंग का ब्राइडल-प्रेरित डेमो अंदाज़।'],
  ['LC-DEMO-006', 'gulmohar-evening', 'Gulmohar Evening', 'Reception Lehenga', 2000, 'M', 'Gulmohar red', 'Satin blend', ['#8e2940', '#e09677'], true, true, 'A rich red look suited to a reception celebration.', 'रिसेप्शन के जश्न के लिए गहरा लाल अंदाज़।'],
  ['LC-DEMO-007', 'ivory-utsav', 'Ivory Utsav', 'Engagement Lehenga', 1700, 'S–M', 'Ivory and gold', 'Organza blend', ['#a87f49', '#f3dfb7'], true, false, 'An ivory and gold combination for a graceful occasion look.', 'सादगी भरे खास मौके के लिए आइवरी और गोल्ड।'],
  ['LC-DEMO-008', 'neelam-raat', 'Neelam Raat', 'Party Wear Lehenga', 1400, 'M–L', 'Midnight blue', 'Velvet blend', ['#263b68', '#8192bb'], false, false, 'A jewel-toned blue evening style, shown as a demo.', 'गहरे नीले रंग का शाम के लिए डेमो अंदाज़।'],
  ['LC-DEMO-009', 'mehndi-bahar', 'Mehndi Bahar', 'Bridal Lehenga', 2600, 'M', 'Mehndi green', 'Silk blend', ['#48694b', '#adbd75'], true, false, 'A garden-inspired green bridal demonstration look.', 'हरियाली से प्रेरित हरे रंग का ब्राइडल डेमो लुक।'],
  ['LC-DEMO-010', 'gulabi-dhoop', 'Gulabi Dhoop', 'Engagement Lehenga', 1900, 'L', 'Peach pink', 'Georgette blend', ['#bd6d68', '#efbd9b'], true, false, 'A soft peach-pink look for a daytime celebration.', 'दिन के समारोह के लिए हल्का पीच-पिंक अंदाज़।'],
  ['LC-DEMO-011', 'sitara-sandhya', 'Sitara Sandhya', 'Reception Lehenga', 2300, 'S–M', 'Wine and gold', 'Velvet blend', ['#702c49', '#d2a052'], false, false, 'A wine-toned evening style with a hint of gold.', 'गोल्ड की झलक वाला वाइन रंग का शाम का अंदाज़।'],
  ['LC-DEMO-012', 'rangrez', 'Rangrez', 'Party Wear Lehenga', 1100, 'S–M', 'Coral pink', 'Net blend', ['#b65056', '#eda482'], true, false, 'A bright coral demonstration style for festive gatherings.', 'उत्सवी मिलन के लिए चमकीला कोरल डेमो अंदाज़।'],
]

export const demoCategories = productCategories

export const demoProducts = entries.map(([id, slug, name, category, rentalPrice, size, color, fabric, colors, isAvailable, isFeatured, enDescription, hiDescription]) => ({
  id,
  slug,
  name,
  category,
  rentalPrice,
  size,
  color,
  fabric,
  description: { en: enDescription, hi: hiDescription },
  images: makeImages(name, colors),
  isAvailable,
  isFeatured,
  isDemo: true,
}))

// UI components read through these helpers so Phase 3 can replace this module's
// data source without changing the collection and product interfaces.
export function getProducts() {
  return demoProducts
}

export function getProductBySlug(slug) {
  return demoProducts.find((product) => product.slug === slug) ?? null
}

export function getRelatedProducts(product, limit = 4) {
  return demoProducts.filter((item) => item.category === product.category && item.id !== product.id).slice(0, limit)
}
