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

const LATEST_LIMIT = 4
const POPULAR_LIMIT = 4

function PopularProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    async function loadPopular() {
      setLoading(true)
      setError('')

      try {
        const response = await axiosInstance.get('/products')
        if (!active) return

        if (response.data?.success === false) {
          throw new Error(response.data?.message || 'Unable to load popular products.')
        }

        const activeProducts = (response.data?.products || []).filter(
          (product) => product.isActive !== false
        )

        // The home page already shows the 4 newest products in Featured Items.
        // Popular Products highlights the next items, prioritising well-stocked stock.
        const byNewest = [...activeProducts].sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        )
        const featuredIds = new Set(
          byNewest.slice(0, LATEST_LIMIT).map((product) => String(product._id))
        )
        const popular = activeProducts
          .filter((product) => !featuredIds.has(String(product._id)))
          .sort((a, b) => (Number(b.stock) || 0) - (Number(a.stock) || 0))
          .slice(0, POPULAR_LIMIT)

        setProducts(popular)
      } catch (err) {
        if (!active) return
        console.error('Popular products API error:', err)
        setError(getApiError(err, 'Popular products could not be loaded.'))
        setProducts([])
      } finally {
        if (active) setLoading(false)
      }
    }

    loadPopular()

    return () => {
      active = false
    }
  }, [reloadKey])

  return (
    <section className="w-full bg-white px-4 py-12 sm:px-6 md:px-8 lg:px-16">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-9 text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
            Most Popular
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            In-demand appliances and parts from our live catalog.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: POPULAR_LIMIT }).map((_, index) => (
              <div
                key={`popular-skeleton-${index}`}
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
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-10 text-center">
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
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                badge="Popular"
                buttonText="View Details"
                detailTo={`/product/${product._id}`}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-md border border-gray-200 bg-gray-50 px-4 py-10 text-center text-sm text-gray-500">
            More products are on the way. Explore the full marketplace to see everything
            available right now.
          </p>
        )}

        {!loading && !error && (
          <div className="mt-8 text-center">
            <Link
              to="/market-place"
              className="inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-5 py-2.5 text-sm font-semibold text-gray-950 transition-colors hover:bg-[#e7c01a]"
            >
              <i className="ri-store-3-line" aria-hidden="true" />
              Browse the Full Marketplace
            </Link>
            {products.length > 0 && (
              <p className="mt-2 text-xs text-gray-500">
                Starting from ${formatPrice(Math.min(...products.map((p) => Number(p.price) || 0)))}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default PopularProducts
