import { useState } from 'react'
import CommonButton from '../button'
import { productCatalog, productCategories } from '../../data/products'
import './style.css'

function MarketplaceProductCard({ product }) {
  return (
    <article className="overflow-hidden border border-gray-200 bg-white p-1.5 shadow-sm transition-shadow hover:shadow-md">
      <img
        src={product.image}
        alt={product.name}
        className="marketplace-product-image"
        loading="lazy"
      />
      <div className="px-2 pb-2 pt-2">
        <h3 className="truncate text-center text-xs font-semibold text-gray-900">
          {product.name}
        </h3>
        <div className="mt-2 flex items-center justify-center gap-2">
          <span className="text-xs font-semibold text-gray-900">
            ${product.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
          <del className="text-[9px] text-red-600">
            ${product.compareAtPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </del>
        </div>
        <div className="mt-2 flex justify-center">
          <CommonButton
            className="inline-flex items-center gap-1 rounded bg-[#F7CF21] px-3 py-1 text-[10px] font-medium text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            Shop Now <i aria-hidden="true" className="ri-arrow-right-line"></i>
          </CommonButton>
        </div>
      </div>
    </article>
  )
}

function MarketplaceSection() {
  const [search, setSearch] = useState('')
  const [selectedCategories, setSelectedCategories] = useState([])

  const filteredProducts = productCatalog.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.trim().toLowerCase())
    const matchesCategory =
      selectedCategories.length === 0 || selectedCategories.includes(product.category)

    return matchesSearch && matchesCategory
  })

  const toggleCategory = (category, checked) => {
    setSelectedCategories((current) => (
      checked
        ? [...current, category]
        : current.filter((selected) => selected !== category)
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
              {productCategories.map((category) => (
                <label key={category} className="flex cursor-pointer items-center gap-2 text-xs text-gray-800">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category)}
                    onChange={(event) => toggleCategory(category, event.target.checked)}
                    className="h-4 w-4 accent-[#F7CF21]"
                  />
                  {category}
                </label>
              ))}
            </div>
          </aside>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <MarketplaceProductCard key={product.id} product={product} />
            ))}
            {filteredProducts.length === 0 && (
              <p className="col-span-full py-8 text-center text-sm text-gray-500">
                No products found.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default MarketplaceSection
