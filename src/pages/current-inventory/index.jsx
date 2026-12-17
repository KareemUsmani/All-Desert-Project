import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ContactSection from '../../components/contact-section'
import MarketplaceBanner from '../../components/marketplace-banner'
import ProductCard from '../../components/product-card'
import axiosInstance from '../../utils/axiosInstance'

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

const getCategoryId = (category) => {
  if (!category) return ''
  return typeof category === 'string' ? category : String(category._id || '')
}

const truncateText = (text, limit = 90) => {
  const value = String(text || '').trim()
  if (value.length <= limit) return value
  return `${value.slice(0, limit).trimEnd()}â€¦`
}

function CurrentInventory() {
  const [search, setSearch] = useState('')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    async function loadInventory() {
      setLoading(true)
      setError('')

      try {
        const [productResponse, categoryResponse] = await Promise.all([
          axiosInstance.get('/products'),
          axiosInstance.get('/categories').catch(() => null),
        ])

        if (!active) return

        if (productResponse.data?.success === false) {
          throw new Error(productResponse.data?.message || 'Unable to load inventory.')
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
          const derived = new Map()
          activeProducts.forEach((product) => {
            if (product.category?._id) {
              derived.set(String(product.category._id), product.category.name)
            }
          })
          setCategories(Array.from(derived, ([_id, name]) => ({ _id, name })))
        }
      } catch (err) {
        if (!active) return
        console.error('Current inventory API error:', err)
        setError(
          err.response?.data?.message ||
            err.message ||
            'Unable to load inventory. Please try again.'
        )
        setProducts([])
      } finally {
        if (active) setLoading(false)
      }
    }

    loadInventory()

    return () => {
      active = false
    }
  }, [reloadKey])

  // Drop selected filters that no longer exist after a refresh.
  useEffect(() => {
    setSelectedCategories((current) => {
      const validIds = new Set(categories.map((category) => String(category._id)))
      const next = current.filter((id) => validIds.has(id))
      return next.length === current.length ? current : next
    })
  }, [categories])

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase()

    return products.filter((product) => {
      const categoryName = String(product.category?.name || '').toLowerCase()
      const matchesSearch =
        !term ||
        String(product.name || '').toLowerCase().includes(term) ||
        String(product.description || '').toLowerCase().includes(term) ||
        categoryName.includes(term)
      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(getCategoryId(product.category))

      return matchesSearch && matchesCategory
    })
  }, [products, search, selectedCategories])

  const inventorySections = useMemo(() => {
    const groups = new Map()

    filteredProducts.forEach((product) => {
      const key = getCategoryId(product.category) || 'uncategorized'
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          title: product.category?.name || 'Other',
          products: [],
        })
      }
      groups.get(key).products.push(product)
    })

    const categoryOrder = categories.map((category) => String(category._id))

    return Array.from(groups.values()).sort((a, b) => {
      const aIndex = categoryOrder.indexOf(a.key)
      const bIndex = categoryOrder.indexOf(b.key)
      return (aIndex === -1 ? Number.MAX_SAFE_INTEGER : aIndex) -
        (bIndex === -1 ? Number.MAX_SAFE_INTEGER : bIndex)
    })
  }, [filteredProducts, categories])

  const toggleCategory = (categoryId, checked) => {
    setSelectedCategories((current) => (
      checked
        ? [...current, categoryId]
        : current.filter((selected) => selected !== categoryId)
    ))
  }

  return (
    <main>
      <MarketplaceBanner />

      <section className="bg-white px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <header className="mb-12 text-center">
            <h1 className="mb-5 text-3xl font-bold text-gray-950 sm:text-4xl">
              Current Inventory
            </h1>
            <p className="mb-6 text-sm text-gray-700 sm:text-base">
              Come visit our store at{' '}
              <a
                href="https://maps.google.com/?q=67-710+Ramon+Road,+Cathedral+City,+CA"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                67-710 Ramon Road, Cathedral City, CA
              </a>
            </p>
            <p className="mx-auto mb-6 max-w-5xl text-xs leading-5 text-gray-700 sm:text-sm">
              Or check out our gallery here to see some of our quality used /
              reconditioned appliances for sale. Check back with us regularly
              to see our newest inventory. Looking for something specific? Give
              us a call and we can help!
            </p>
            <a
              href="tel:+923338185347"
              className="inline-flex items-center gap-3 rounded bg-[#F7CF21] px-5 py-2 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              Call Us <i aria-hidden="true" className="ri-arrow-right-line"></i>
            </a>
            <p className="mt-6 text-center text-[10px] font-semibold uppercase leading-5 text-gray-900">
              <Link to="/market-place" className="hover:underline">
                Click here to see our inventory of new &apos;open-box&apos;
                dishwashers, refrigerators, and stoves that we currently have
                in stock!!!
              </Link>
            </p>
          </header>

          <form
            className="mb-4 flex overflow-hidden rounded-md border border-gray-400"
            onSubmit={(event) => event.preventDefault()}
            role="search"
          >
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search inventory..."
              aria-label="Search inventory products"
              className="min-w-0 flex-1 px-3 py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400"
            />
            <button
              type="submit"
              aria-label="Search inventory"
              className="flex w-10 shrink-0 items-center justify-center bg-[#F7CF21] text-base text-gray-900 transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-black"
            >
              <i aria-hidden="true" className="ri-search-line"></i>
            </button>
          </form>

          <div className="mb-8 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
              Filter by category:
            </span>
            <button
              type="button"
              onClick={() => setSelectedCategories([])}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                selectedCategories.length === 0
                  ? 'border-[#F7CF21] bg-[#F7CF21] text-gray-950'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-[#F7CF21]'
              }`}
            >
              All
            </button>
            {loading
              ? Array.from({ length: 4 }).map((_, index) => (
                  <span
                    key={`category-skeleton-${index}`}
                    className="h-6 w-20 animate-pulse rounded-full bg-gray-100"
                  />
                ))
              : categories.map((category) => {
                  const categoryId = String(category._id)
                  const checked = selectedCategories.includes(categoryId)
                  return (
                    <label
                      key={categoryId}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${
                        checked
                          ? 'border-[#F7CF21] bg-[#F7CF21] text-gray-950'
                          : 'border-gray-300 bg-white text-gray-700 hover:border-[#F7CF21]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(event) =>
                          toggleCategory(categoryId, event.target.checked)
                        }
                        className="sr-only"
                      />
                      {category.name}
                    </label>
                  )
                })}
          </div>

          <div className="space-y-10">
            {loading ? (
              <div>
                <div className="mb-5 h-7 w-48 animate-pulse rounded bg-gray-100" />
                <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-4 sm:gap-4">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div
                      key={`inventory-skeleton-${index}`}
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
              </div>
            ) : error ? (
              <div className="rounded-md border border-red-200 bg-red-50 px-4 py-10 text-center">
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
            ) : inventorySections.length > 0 ? (
              inventorySections.map((section) => (
                <section key={section.key}>
                  <h2 className="mb-5 text-2xl font-bold text-gray-950 sm:text-3xl">
                    {section.title}
                  </h2>
                  <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-4 sm:gap-4">
                    {section.products.map((product) => (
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
                        badge="Inventory"
                        buttonText="Shop Now"
                        detailTo={`/product/${product._id}`}
                      />
                    ))}
                  </div>
                </section>
              ))
            ) : (
              <p className="py-10 text-center text-sm text-gray-500">
                {products.length === 0
                  ? 'No inventory products are available yet. Please check back soon.'
                  : 'No products match your search or selected categories.'}
              </p>
            )}
          </div>
        </div>
      </section>

      <ContactSection />
    </main>
  )
}

export default CurrentInventory
