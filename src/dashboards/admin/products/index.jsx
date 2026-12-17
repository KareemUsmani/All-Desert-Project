import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DashboardShell from '../../../components/dashboard-shell'
import PageBanner from '../../../components/page-banner'
import axiosInstance from '../../../utils/axiosInstance'
import './style.css'

const navItems = [
  { label: 'Overview', icon: 'ri-dashboard-3-line', to: '/admin/dashboard' },
  { label: 'Users', icon: 'ri-group-line', to: '/admin/users' },
  { label: 'Technicians', icon: 'ri-user-settings-line', to: '/admin/technicians' },
  { label: 'Products', icon: 'ri-store-3-line', to: '/admin/products' },
  { label: 'Orders', icon: 'ri-shopping-bag-3-line', to: '/admin/orders' },
  { label: 'Bookings', icon: 'ri-calendar-check-line', to: '/admin/bookings' },
  { label: 'Revenue', icon: 'ri-line-chart-line', to: '/admin/revenue' },
  { label: 'Messages', icon: 'ri-mail-line', to: '/admin/messages' },
  { label: 'Reviews', icon: 'ri-star-line', to: '/admin/reviews' },
  { label: 'Bidding', icon: 'ri-hammer-line', to: '/admin/bidding' },
]

const emptyForm = {
  name: '',
  description: '',
  price: '',
  image: '',
  category: '',
  stock: '',
}

const inputClass =
  'h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20'

const getStockStatus = (stock) => {
  const value = Number(stock) || 0
  if (value <= 0) return { label: 'Out of Stock', className: 'bg-red-50 text-red-600' }
  if (value <= 5) return { label: 'Low Stock', className: 'bg-amber-50 text-amber-600' }
  return { label: 'In Stock', className: 'bg-emerald-50 text-emerald-600' }
}

const getApiError = (error, fallback) => {
  const status = error.response?.status
  if (status === 401 || status === 403) {
    return 'Please sign in as an admin to manage products.'
  }
  return error.response?.data?.message || fallback
}

// API baseURL is like http://localhost:3000/api â€” image `/uploads/...` paths
// belong to the backend origin, while `/products/...` paths come from Vite's public folder.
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

function AdminProducts() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const [isAddingCategory, setIsAddingCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [addingCategory, setAddingCategory] = useState(false)
  const [categoryError, setCategoryError] = useState('')

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  async function fetchProducts(silent = false) {
    if (!silent) setLoading(true)
    try {
      const response = await axiosInstance.get('/products')
      if (response.data.success) {
        setProducts(response.data.products || [])
        setLoadError('')
      } else {
        setLoadError(response.data.message || 'Products load nahi ho sake.')
      }
    } catch (error) {
      console.error('Products API Error:', error)
      setLoadError('Products load nahi ho sake. Please try again.')
    } finally {
      if (!silent) setLoading(false)
    }
  }

  async function fetchCategories() {
    try {
      const response = await axiosInstance.get('/categories')
      if (response.data.success !== false) {
        setCategories(response.data.categories || [])
      }
    } catch (error) {
      console.error('Categories API Error:', error)
    }
  }

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [])

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      openAddModal()
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const isOverlayOpen = isModalOpen || Boolean(deleteTarget)

  useEffect(() => {
    if (!isOverlayOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsModalOpen(false)
        setDeleteTarget(null)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOverlayOpen])

  const filteredProducts = useMemo(() => {
    const search = query.trim().toLowerCase()
    return products.filter((product) => {
      const haystack = [product.name, product.description, product.category?.name]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      const matchesSearch = !search || haystack.includes(search)
      const matchesCategory =
        !categoryFilter || (product.category?._id || product.category) === categoryFilter
      return matchesSearch && matchesCategory
    })
  }, [products, query, categoryFilter])

  function openAddModal() {
    setEditingProduct(null)
    setForm(emptyForm)
    setFormError('')
    setIsAddingCategory(false)
    setNewCategoryName('')
    setCategoryError('')
    setIsModalOpen(true)
  }

  function openEditModal(product) {
    setEditingProduct(product)
    setForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      image: product.image || '',
      category: product.category?._id || product.category || '',
      stock: product.stock ?? '',
    })
    setFormError('')
    setIsAddingCategory(false)
    setNewCategoryName('')
    setCategoryError('')
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setSaving(false)
    setFormError('')
    setIsAddingCategory(false)
    setNewCategoryName('')
    setCategoryError('')
  }

  function updateField(field) {
    return (event) => {
      const value = event.target.value
      setForm((current) => ({ ...current, [field]: value }))
    }
  }

  async function handleAddCategory() {
    const name = newCategoryName.trim()

    if (!name) {
      setCategoryError('Category name is required.')
      return
    }

    setAddingCategory(true)
    setCategoryError('')

    try {
      const response = await axiosInstance.post('/categories', { name })
      const created = response.data.category

      if (created) {
        setCategories((current) => {
          const exists = current.some((category) => category._id === created._id)
          return exists ? current : [...current, created]
        })
        setForm((current) => ({ ...current, category: created._id }))
      }

      setNewCategoryName('')
      setIsAddingCategory(false)
    } catch (error) {
      console.error('Add category error:', error)
      setCategoryError(getApiError(error, 'Category add nahi ho saki.'))
    } finally {
      setAddingCategory(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!form.name.trim() || !form.description.trim() || form.price === '' || !form.category) {
      setFormError('Name, description, price and category are required.')
      return
    }

    if (Number(form.price) < 0 || Number(form.stock) < 0) {
      setFormError('Price and stock cannot be negative.')
      return
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      image: form.image.trim(),
      category: form.category,
      stock: Number(form.stock) || 0,
    }

    setSaving(true)
    setFormError('')

    try {
      if (editingProduct) {
        await axiosInstance.put(`/products/${editingProduct._id}`, payload)
      } else {
        await axiosInstance.post('/products', payload)
      }
      await fetchProducts(true)
      closeModal()
    } catch (error) {
      console.error('Save product error:', error)
      setFormError(getApiError(error, 'Product save nahi ho saka.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return

    setDeleting(true)
    setDeleteError('')

    try {
      await axiosInstance.delete(`/products/${deleteTarget._id}`)
      await fetchProducts(true)
      setDeleteTarget(null)
    } catch (error) {
      console.error('Delete product error:', error)
      setDeleteError(getApiError(error, 'Product delete nahi ho saka.'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <DashboardShell
      panelTitle="Admin Panel"
      roleLabel="Administrator"
      fallbackName="Admin"
      navItems={navItems}
      searchPlaceholder="Search products..."
    >
      <PageBanner title="Products" />

      <div className="mx-auto max-w-[90rem] px-4 py-8 sm:px-6 lg:px-8">
        <section aria-label="Product catalog" className="admin-products-card">
          <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950">
                All Products
                <span className="rounded-full bg-[#FBEBA0] px-2.5 py-0.5 text-xs font-semibold text-[#7a6a2e]">
                  {products.length}
                </span>
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Manage appliance listings, stock and pricing.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative">
                <span className="sr-only">Search products</span>
                <i
                  className="ri-search-line absolute left-3.5 top-1/2 -translate-y-1/2 text-base text-gray-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search products..."
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20 sm:w-56"
                />
              </label>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                aria-label="Filter by category"
                className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-4 text-sm font-semibold text-gray-950 shadow-sm transition hover:bg-[#e7c01a]"
              >
                <i className="ri-add-line text-base" aria-hidden="true" />
                Add Product
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Category</th>
                  <th scope="col">Price</th>
                  <th scope="col">Stock</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, index) => (
                    <tr key={`skeleton-${index}`}>
                      <td colSpan={6}>
                        <div className="h-10 animate-pulse rounded bg-gray-100" />
                      </td>
                    </tr>
                  ))
                ) : loadError ? (
                  <tr>
                    <td colSpan={6} className="py-14 text-center">
                      <i className="ri-error-warning-line text-3xl text-red-300" aria-hidden="true" />
                      <p className="mt-2 text-sm font-medium text-gray-700">{loadError}</p>
                      <button
                        type="button"
                        onClick={() => fetchProducts()}
                        className="mt-4 text-sm font-semibold text-orange-500 hover:underline"
                      >
                        Try again
                      </button>
                    </td>
                  </tr>
                ) : filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => {
                    const status = getStockStatus(product.stock)
                    return (
                      <tr key={product._id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-[#FBEBA0]/40">
                              <i className="ri-image-line text-lg text-[#b59b1a]" aria-hidden="true" />
                              {product.image && (
                                <img
                                  src={resolveImageUrl(product.image)}
                                  alt=""
                                  className="absolute inset-0 h-full w-full object-cover"
                                  onError={(event) => {
                                    event.currentTarget.style.display = 'none'
                                  }}
                                />
                              )}
                            </span>
                            <div className="min-w-0 max-w-[260px]">
                              <p className="truncate text-sm font-semibold text-gray-900">{product.name}</p>
                              <p className="truncate text-xs text-gray-400">{product.description}</p>
                            </div>
                          </div>
                        </td>
                        <td className="text-gray-600">{product.category?.name || 'â€”'}</td>
                        <td className="font-medium text-gray-900">
                          ${Number(product.price || 0).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td className="text-gray-600">{Number(product.stock) || 0}</td>
                        <td>
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </td>
                        <td>
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              aria-label={`Edit ${product.name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-[#F7CF21] hover:bg-[#F7CF21]/10 hover:text-gray-900"
                            >
                              <i className="ri-edit-line text-base" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError('')
                                setDeleteTarget(product)
                              }}
                              aria-label={`Delete ${product.name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <i className="ri-delete-bin-line text-base" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="py-16 text-center">
                      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBEBA0]/60 text-2xl text-[#b59b1a]">
                        <i className="ri-store-3-line" aria-hidden="true" />
                      </span>
                      <p className="mt-4 text-sm font-semibold text-gray-900">
                        {products.length === 0 ? 'No products yet' : 'No products match your filters'}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {products.length === 0
                          ? 'Add your first product to start building the catalog.'
                          : 'Try a different search or category.'}
                      </p>
                      {products.length === 0 && (
                        <button
                          type="button"
                          onClick={openAddModal}
                          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                        >
                          <i className="ri-add-line" aria-hidden="true" />
                          Add Product
                        </button>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {!loading && !loadError && products.length > 0 && (
            <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
              Showing <span className="font-semibold text-gray-700">{filteredProducts.length}</span> of{' '}
              <span className="font-semibold text-gray-700">{products.length}</span> products
            </div>
          )}
        </section>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            className="relative my-auto w-full max-w-2xl rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-4">
              <div>
                <h2 id="product-modal-title" className="text-lg font-semibold text-gray-950">
                  {editingProduct ? 'Edit Product' : 'Add Product'}
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  {editingProduct
                    ? 'Update the product details below.'
                    : 'Fill the details to create a new listing.'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close form"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                <i className="ri-close-line" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto px-6 py-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="product-name" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Product Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="product-name"
                    value={form.name}
                    onChange={updateField('name')}
                    placeholder="e.g. LG 8kg Front Load Washer"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="product-category" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="product-category"
                    value={form.category}
                    onChange={updateField('category')}
                    className={inputClass}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>

                  {isAddingCategory ? (
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        value={newCategoryName}
                        onChange={(event) => setNewCategoryName(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault()
                            handleAddCategory()
                          }
                        }}
                        placeholder="New category name"
                        aria-label="New category name"
                        className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={handleAddCategory}
                        disabled={addingCategory}
                        className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-[#F7CF21] px-3 text-xs font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {addingCategory ? 'Adding...' : 'Add'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingCategory(false)
                          setNewCategoryName('')
                          setCategoryError('')
                        }}
                        className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-gray-300 px-3 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryError('')
                        setIsAddingCategory(true)
                      }}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#8a7617] transition hover:text-gray-900"
                    >
                      <i className="ri-add-line text-sm" aria-hidden="true" />
                      Add new category
                    </button>
                  )}

                  {categoryError && (
                    <p className="mt-1 text-xs font-medium text-red-600">{categoryError}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="product-price" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Price (USD) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="product-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={updateField('price')}
                    placeholder="0.00"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="product-stock" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Stock
                  </label>
                  <input
                    id="product-stock"
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={updateField('stock')}
                    placeholder="0"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="product-image" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Image URL
                  </label>
                  <input
                    id="product-image"
                    value={form.image}
                    onChange={updateField('image')}
                    placeholder="https://..."
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="product-description" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="product-description"
                    rows={4}
                    value={form.description}
                    onChange={updateField('description')}
                    placeholder="Short description of the product"
                    className="w-full resize-none rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
                    required
                  />
                </div>
              </div>

              {formError && (
                <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  <i className="ri-error-warning-line" aria-hidden="true" />
                  {formError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {saving ? (
                    <>
                      <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="ri-check-line" aria-hidden="true" />
                      {editingProduct ? 'Save Changes' : 'Add Product'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
              <i className="ri-delete-bin-6-line" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-gray-950">Delete product?</h2>
            <p className="mt-1 text-sm text-gray-500">
              <span className="font-medium text-gray-800">{deleteTarget.name}</span> will be permanently
              removed. This action cannot be undone.
            </p>
            {deleteError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{deleteError}</p>
            )}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}

export default AdminProducts
