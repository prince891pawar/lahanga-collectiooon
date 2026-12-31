export function matchesSize(productSize, chosenSize) {
  if (!chosenSize) return true
  return productSize.replace(/[–—]/g, '-').split(/\s*[-·]\s*/).includes(chosenSize)
}

export function filterProducts(products, filters, categoryNames = {}) {
  const { query = '', category = '', color = '', maxPrice = '', size = '', availability = 'all', sort = 'featured' } = filters
  const normalized = query.trim().toLocaleLowerCase()
  const filtered = products.filter((product) => {
    const searchable = [product.name, product.category, categoryNames[product.category], product.color, product.fabric].join(' ').toLocaleLowerCase()
    return (!normalized || searchable.includes(normalized))
      && (!category || product.category === category)
      && (!color || product.color.toLocaleLowerCase() === color.toLocaleLowerCase())
      && (!maxPrice || product.rentalPrice <= Number(maxPrice))
      && matchesSize(product.size, size)
      && (availability === 'all' || product.isAvailable === (availability === 'available'))
  })
  if (sort === 'low') return filtered.sort((a, b) => a.rentalPrice - b.rentalPrice)
  if (sort === 'high') return filtered.sort((a, b) => b.rentalPrice - a.rentalPrice)
  return filtered.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.id.localeCompare(b.id))
}
