import { useCallback, useEffect, useState } from 'react'
import { fetchPublicProducts } from '../lib/productRepository.js'

export function useCatalog() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const reload = useCallback(() => setRefreshKey((key) => key + 1), [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    fetchPublicProducts().then((rows) => {
      if (active) setProducts(rows)
    }).catch((reason) => {
      if (active) { setProducts([]); setError(reason) }
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [refreshKey])

  return { products, loading, error, reload }
}
