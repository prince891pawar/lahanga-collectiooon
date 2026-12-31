function hasCatalogPhoto(product) {
  return Boolean(product.images?.[0]?.src)
}

export function buildHomepageCatalog(products, maxProducts = 8) {
  const discoverProducts = [...products]
    .filter((product) => !product.isDemo && product.isActive && product.isAvailable && hasCatalogPhoto(product))
    .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0))
    .slice(0, maxProducts)
  const discoverIds = new Set(discoverProducts.map((product) => product.id))
  const featuredProducts = [...products]
    .filter((product) => !product.isDemo && product.isFeatured && product.isActive !== false && hasCatalogPhoto(product) && !discoverIds.has(product.id))
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, maxProducts)
  return { discoverProducts, featuredProducts }
}
