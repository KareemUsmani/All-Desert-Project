import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import CommonButton from '../button'
import axiosInstance from '../../utils/axiosInstance'
import { useCart } from '../../context/CartContext'
import './style.css'

// API baseURL is like http://localhost:3000/api â€” image `/uploads/...` paths
// belong to the backend origin, while full URLs are used as they are.
const API_ORIGIN = (import.meta.env.VITE_API_URL || 'https://all-desert-appliance-production-c8b594d4.up.railway.app/api').replace(/\/api\/?$/i, '')

const resolveImageUrl = (image) => {
  const value = (image || '').trim()
  if (!value) return ''
  if (/^(https?:|data:|blob:)/i.test(value)) return value
  if (value.startsWith('/uploads/') || value.startsWith('uploads/')) {
    return `${API_ORIGIN}/${value.replace(/^\/+/, '')}`
  }
  if (value.startsWith('/')) return value
  return `${API_ORIGIN}/uploads/${value.replace(/^\/+/, '')}`
}

const formatPrice = (value) => {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return 'â€”'
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

const getCategoryId = (category) => {
  if (!category) return ''
  return typeof category === 'string' ? category : String(category._id || '')
}

function MarketplaceProductImage({ src, alt }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  if (!src || failed) {
    return (
      <div
        className="marketplace-product-placeholder"
        role="img"
        aria-label={`${alt || 'Product'} image unavailable`}
      >
        <i className="ri-image-line text-2xl" aria-hidden="true" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className="marketplace-product-image"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}

function MarketplaceProductCard({ product }) {
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const categoryName = product.category?.name || 'Uncategorized'
  const compareAtPrice = Number(product.compareAtPrice)
  const price = Number(product.price)
  const stock = Number(product.stock)
  const hasStockLimit = Number.isFinite(stock)
  const available = !hasStockLimit || stock > 0

  function handleAddToCart() {
    if (!available) return

    const result = addItem(
      {
        id: product._id,
        name: product.name,
        price,
        image: product.image,
        stock: hasStockLimit ? stock : null,
      },
      1
    )

    if (result.ok) {
      setAdded(true)
      window.setTimeout(() => setAdded(false), 2000)
    }
  }

  return (
    <article className="overflow-hidden border border-gray-200 bg-white p-1.5 shadow-sm transition-shadow hover:shadow-md">
      <MarketplaceProductImage
        src={resolveImageUrl(product.image)}
        alt={product.name}
      />
      <div className="px-2 pb-2 pt-2">
        <h3 className="truncate text-center text-xs font-semibold text-gray-900">
          {product.name}
        </h3>
        <p className="mt-1 truncate text-center text-[9px] uppercase tracking-wide text-gray-400">
          {categoryName}
        </p>
        <div className="mt-2 flex items-center justify-center gap-2">
          <span className="text-xs font-semibold text-gray-900">
            ${formatPrice(price)}
          </span>
          {Number.isFinite(compareAtPrice) && compareAtPrice > price && (
            <del className="text-[9px] text-red-600">
              ${formatPrice(compareAtPrice)}
            </del>
          )}
        </div>
        <div className="mt-2 flex items-center justify-center gap-2">
          <CommonButton
            type="button"
            onClick={() => navigate(`/product/${product._id}`)}
            className="inline-flex items-center gap-1 rounded bg-[#F7CF21] px-3 py-1 text-[10px] font-medium text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            Shop Now <i aria-hidden="true" className="ri-arrow-right-line"></i>
          </CommonButton>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!available}
            aria-label={`Add ${product.name} to cart`}
            title={available ? 'Add to cart' : 'Out of stock'}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-full border text-[11px] transition-colors ${
              added
                ? 'border-emerald-500 bg-emerald-500 text-white'
                : 'border-gray-200 bg-white text-gray-900 hover:border-[#F7CF21] hover:bg-[#F7CF21]'
            } disabled:cursor-not-allowed disabled:opacity-40`}
          >
            <i
              aria-hidden="true"
              className={added ? 'ri-check-line' : 'ri-shopping-cart-2-line'}
            ></i>
          </button>
        </div>
      </div>
    </article>
  )
}

function MarketplaceSection() {
  const [searchParams] = useSearchParams()
  const appliedQueryRef = useRef(false)
  const [search, setSearch] = useState('')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    async function loadMarketplace() {
      setLoading(true)
      setError('')

      try {
        const [productResponse, categoryResponse] = await Promise.all([
          axiosInstance.get('/products'),
          axiosInstance.get('/categories').catch(() => null),
        ])

        if (!active) return

        if (productResponse.data?.success === false) {
          throw new Error(productResponse.data?.message || 'Unable to load products.')
        }

        const activeProducts = (productResponse.data?.products || []).filter(
          (product) => product.isActive !== false
        )
        setProducts(activeProducts)

        const apiCategories =
          categoryResponse?.data?.success === false
            ? []
            : categoryResponse?.data?.categories || []

        if (apiCategories.length > 0) {
          setCategories(
            apiCategories.filter((category) => category.isActive !== false)
          )
        } else {
          // Products still work if the categories request fails: derive the
          // filter list from the populated product categories instead.
          const derived = new Map()
          activeProducts.forEach((product) => {
            if (product.category?._id) {
              derived.set(String(product.category._id), product.category.name)
            }
          })
          setCategories(
            Array.from(derived, ([_id, name]) => ({ _id, name }))
          )
        }
      } catch (err) {
        if (!active) return
        console.error('Marketplace API error:', err)
        setError(
          err.response?.data?.message ||
            err.message ||
            'Unable to load products. Please try again.'
        )
        setProducts([])
      } finally {
        if (active) setLoading(false)
      }
    }

    loadMarketplace()

    return () => {
      active = false
    }
  }, [reloadKey])

  // Drop selected filters that no longer exist after products/categories refresh.
  useEffect(() => {
    setSelectedCategories((current) => {
      const validIds = new Set(categories.map((category) => String(category._id)))
      const next = current.filter((id) => validIds.has(id))
      return next.length === current.length ? current : next
    })
  }, [categories])

  // Apply deep links such as /market-place?category=<id>&search=term once the
  // catalog has loaded (category links from the home page and header search).
  useEffect(() => {
    if (appliedQueryRef.current || loading || categories.length === 0) return

    const categoryParam = searchParams.get('category')
    const searchParam = searchParams.get('search')

    if (
      categoryParam &&
      categories.some((category) => String(category._id) === categoryParam)
    ) {
      setSelectedCategories([categoryParam])
    }

    if (searchParam) {
      setSearch(searchParam)
    }

    appliedQueryRef.current = true
  }, [categories, loading, searchParams])

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase()

    return products.filter((product) => {
      const matchesSearch =
        !term || String(product.name || '').toLowerCase().includes(term)
      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(getCategoryId(product.category))

      return matchesSearch && matchesCategory
    })
  }, [products, search, selectedCategories])

  const toggleCategory = (categoryId, checked) => {
    setSelectedCategories((current) => (
      checked
        ? [...current, categoryId]
        : current.filter((selected) => selected !== categoryId)
    ))
  }

  return (
    <section className="bg-white px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-5 text-center text-2xl font-extrabold tracking-wide text-gray-900 sm:text-3xl">
          MARKETPLACE
        </h1>

        <form
          className="mb-6 flex overflow-hidden rounded-md border border-gray-400"
          onSubmit={(event) => event.preventDefault()}
          role="search"
        >
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search..."
            aria-label="Search marketplace products"
            className="min-w-0 flex-1 px-3 py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400"
          />
          <CommonButton
            type="submit"
            aria-label="Search products"
            className="flex w-10 shrink-0 items-center justify-center bg-[#F7CF21] text-base text-gray-900 transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-black"
          >
            <i aria-hidden="true" className="ri-search-line"></i>
          </CommonButton>
        </form>

        <div className="grid gap-5 md:grid-cols-[minmax(150px,0.8fr)_3fr]">
          <aside>
            <h2 className="mb-2 text-base font-bold text-gray-900">Categories</h2>
            <div className="space-y-2 rounded-md border border-gray-300 p-3">
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={`category-skeleton-${index}`}
                    className="h-4 w-3/4 animate-pulse rounded bg-gray-100"
                  />
                ))
              ) : categories.length > 0 ? (
                categories.map((category) => {
                  const categoryId = String(category._id)
                  return (
                    <label
                      key={categoryId}
                      className="flex cursor-pointer items-center gap-2 text-xs text-gray-800"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(categoryId)}
                        onChange={(event) =>
                          toggleCategory(categoryId, event.target.checked)
                        }
                        className="h-4 w-4 accent-[#F7CF21]"
                      />
                      {category.name}
                    </label>
                  )
                })
              ) : (
                <p className="text-xs text-gray-500">No categories available.</p>
              )}
            </div>
          </aside>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={`product-skeleton-${index}`}
                  className="overflow-hidden border border-gray-200 bg-white p-1.5 shadow-sm"
                >
                  <div className="marketplace-product-image animate-pulse bg-gray-100" />
                  <div className="space-y-2 px-2 pb-2 pt-3">
                    <div className="mx-auto h-3 w-3/4 animate-pulse rounded bg-gray-100" />
                    <div className="mx-auto h-3 w-1/2 animate-pulse rounded bg-gray-100" />
                    <div className="mx-auto mt-3 h-5 w-24 animate-pulse rounded bg-gray-100" />
                  </div>
                </div>
              ))
            ) : error ? (
              <div className="col-span-full rounded-md border border-red-200 bg-red-50 px-4 py-10 text-center">
                <i
                  className="ri-error-warning-line text-3xl text-red-300"
                  aria-hidden="true"
                />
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
            ) : filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <MarketplaceProductCard key={product._id} product={product} />
              ))
            ) : (
              <p className="col-span-full py-8 text-center text-sm text-gray-500">
                {products.length === 0
                  ? 'No products are available yet. Please check back soon.'
                  : 'No products match your search or selected categories.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default MarketplaceSection
