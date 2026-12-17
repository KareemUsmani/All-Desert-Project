import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../product-card'
import axiosInstance from '../../utils/axiosInstance'
import {
  formatPrice,
  getApiError,
  resolveImageUrl,
  truncateText,
} from '../../utils/productUtils'

const FEATURED_LIMIT = 4

function FeaturedItems() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    async function loadFeatured() {
      setLoading(true)
      setError('')

      try {
        const response = await axiosInstance.get('/products')
        if (!active) return

        if (response.data?.success === false) {
          throw new Error(response.data?.message || 'Unable to load featured items.')
        }

        const activeProducts = (response.data?.products || []).filter(
          (product) => product.isActive !== false
        )
        // Show the newest products first so items added from the admin panel
        // appear on the home page immediately.
        const newestFirst = [...activeProducts].sort((a, b) => {
          const aTime = new Date(a.createdAt || 0).getTime()
          const bTime = new Date(b.createdAt || 0).getTime()
          return bTime - aTime
        })
        setProducts(newestFirst.slice(0, FEATURED_LIMIT))
      } catch (err) {
        if (!active) return
        console.error('Featured products API error:', err)
        setError(getApiError(err, 'Featured items could not be loaded.'))
        setProducts([])
      } finally {
        if (active) setLoading(false)
      }
    }

    loadFeatured()

    return () => {
      active = false
    }
  }, [reloadKey])

  return (
    <section className="w-full bg-gray-50 px-4 py-12 sm:px-6 md:px-8 lg:px-16">
      <div className="mx-auto w-full max-w-7xl">
        <h2 className="text-center text-2xl font-extrabold text-black sm:text-3xl">
          Featured Items
        </h2>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: FEATURED_LIMIT }).map((_, index) => (
              <div
                key={`featured-skeleton-${index}`}
                className="rounded-[22px] border border-gray-100 bg-white p-2.5 shadow-sm"
              >
                <div className="aspect-square w-full animate-pulse rounded-[16px] bg-gray-100" />
                <div className="space-y-2 px-1.5 pb-1.5 pt-3">
                  <div className="h-3 w-4/5 animate-pulse rounded bg-gray-100" />
                  <div className="h-3 w-3/5 animate-pulse rounded bg-gray-100" />
                  <div className="h-7 w-full animate-pulse rounded-full bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-md border border-red-200 bg-red-50 px-4 py-10 text-center">
            <i className="ri-error-warning-line text-3xl text-red-300" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-gray-700">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-4 inline-flex items-center gap-2 rounded bg-[#F7CF21] px-4 py-2 text-sm font-semibold text-gray-900 transition-colors hover:bg-yellow-400"
            >
              <i className="ri-refresh-line" aria-hidden="true" />
              Try Again
            </button>
          </div>
        ) : products.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                id={product._id}
                name={product.name}
                image={resolveImageUrl(product.image)}
                imageAlt={product.name}
                description={truncateText(product.description)}
                price={Number(product.price) || 0}
                compareAtPrice={product.compareAtPrice}
                stock={product.stock}
                badge="Featured"
                buttonText="View Details"
                detailTo={`/product/${product._id}`}
              />
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-md border border-gray-200 bg-white px-4 py-10 text-center text-sm text-gray-500">
            No featured products are available yet. Please check back soon.
          </p>
        )}

        {!loading && !error && products.length > 0 && (
          <p className="mt-8 text-center text-xs text-gray-500">
            Prices start from ${formatPrice(Math.min(...products.map((p) => Number(p.price) || 0)))}.
            {' '}
            <Link to="/market-place" className="font-semibold text-gray-900 underline underline-offset-2">
              Browse the full marketplace
            </Link>
          </p>
        )}
      </div>
    </section>
  )
}

export default FeaturedItems
