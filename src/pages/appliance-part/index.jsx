import { useEffect, useMemo, useState } from 'react'
import MarketplaceBanner from '../../components/marketplace-banner'
import ContactSection from '../../components/contact-section'
import ProductCard from '../../components/product-card'
import axiosInstance from '../../utils/axiosInstance'
import partsImage from '../../assets/image 15.webp'
import {
  getApiError,
  getCategoryId,
  resolveImageUrl,
  truncateText,
} from '../../utils/productUtils'

function AppliancePart() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    async function loadParts() {
      setLoading(true)
      setError('')

      try {
        const [productResponse, categoryResponse] = await Promise.all([
          axiosInstance.get('/products'),
          axiosInstance.get('/categories').catch(() => null),
        ])

        if (!active) return

        if (productResponse.data?.success === false) {
          throw new Error(productResponse.data?.message || 'Unable to load parts.')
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
        console.error('Appliance parts API error:', err)
        setError(getApiError(err, 'Parts could not be loaded. Please try again.'))
        setProducts([])
      } finally {
        if (active) setLoading(false)
      }
    }

    loadParts()

    return () => {
      active = false
    }
  }, [reloadKey])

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

      <section className="bg-white px-4 py-10 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
            <div>
              <h1 className="mb-4 text-3xl font-bold leading-tight text-gray-950 sm:text-4xl">
                Appliance Parts
              </h1>
              <p className="text-sm leading-6 text-gray-700 sm:text-base">
                At All Desert Appliance, we have an extensive inventory of
                appliance parts for all major appliances, including motors, drain
                pumps, fuses, thermostats, transmissions, and control boards.
                If we don&apos;t have what you need in stock, we can order it for
                you overnight. We also offer repair services for motherboards.
                We can handle everything at a great price!
              </p>
              <a
                href="tel:+923338185347"
                className="mt-6 inline-flex items-center gap-3 rounded bg-[#F7CF21] px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                Call Us <i aria-hidden="true" className="ri-arrow-right-line"></i>
              </a>
            </div>

            <img
              src={partsImage}
              alt="Replacement parts for household appliances"
              className="mx-auto h-auto w-full max-w-lg object-contain"
            />
          </div>

          <div className="mt-14">
            <h2 className="text-2xl font-bold text-gray-950 sm:text-3xl">
              Available Parts &amp; Products
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Live stock added by our team — search by name or filter by category.
            </p>

            <form
              className="mt-6 mb-4 flex overflow-hidden rounded-md border border-gray-400"
              onSubmit={(event) => event.preventDefault()}
              role="search"
            >
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search parts and products..."
                aria-label="Search parts and products"
                className="min-w-0 flex-1 px-3 py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400"
              />
              <button
                type="submit"
                aria-label="Search parts"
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
                      key={`parts-category-skeleton-${index}`}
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

            {loading ? (
              <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={`parts-skeleton-${index}`}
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
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {filteredProducts.map((product) => (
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
                    badge="Part"
                    buttonText="View Details"
                    detailTo={`/product/${product._id}`}
                  />
                ))}
              </div>
            ) : (
              <p className="rounded-md border border-gray-200 bg-gray-50 px-4 py-10 text-center text-sm text-gray-500">
                {products.length === 0
                  ? 'No parts or products are available right now. Please check back soon.'
                  : 'No parts match your search or selected categories.'}
              </p>
            )}
          </div>
        </div>
      </section>

      <ContactSection />
    </main>
  )
}

export default AppliancePart
