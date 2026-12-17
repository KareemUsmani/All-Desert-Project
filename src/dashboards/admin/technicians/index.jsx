import { useEffect, useMemo, useState } from 'react'
import DashboardShell from '../../../components/dashboard-shell'
import PageBanner from '../../../components/page-banner'
import axiosInstance from '../../../utils/axiosInstance'
import '../admin-list.css'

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
  username: '',
  email: '',
  password: '',
  phone: '',
  address: '',
  experience: '',
  skills: [],
}

const inputClass =
  'h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20'

const getApiError = (error, fallback) => {
  const status = error.response?.status
  if (status === 401 || status === 403) {
    return 'Please sign in as an admin to manage technicians.'
  }
  return error.response?.data?.message || fallback
}

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'T'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

const formatDate = (value) => {
  if (!value) return 'â€”'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'â€”'
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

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

function UserAvatar({ user, sizeClass = 'h-10 w-10 text-sm' }) {
  const src = resolveImageUrl(user?.image)

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FBEBA0]/70 font-bold text-[#7a6a2e] ${sizeClass}`}
    >
      {getInitials(user?.username)}
      {src && (
        <img
          src={src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
        />
      )}
    </span>
  )
}

function AdminTechnicians() {
  const [technicians, setTechnicians] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [categories, setCategories] = useState([])

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const [viewTarget, setViewTarget] = useState(null)

  const [approvingId, setApprovingId] = useState(null)
  const [actionError, setActionError] = useState('')

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  async function fetchTechnicians(silent = false) {
    if (!silent) setLoading(true)
    try {
      const response = await axiosInstance.get('/admin/technicians')
      if (response.data.success) {
        setTechnicians(response.data.technicians || [])
        setLoadError('')
      } else {
        setLoadError(response.data.message || 'Technicians load nahi ho sake.')
      }
    } catch (error) {
      console.error('Technicians API Error:', error)
      setLoadError(getApiError(error, 'Technicians load nahi ho sake. Please try again.'))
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
    fetchTechnicians()
    fetchCategories()
  }, [])

  const isOverlayOpen = isAddOpen || Boolean(viewTarget) || Boolean(deleteTarget)

  useEffect(() => {
    if (!isOverlayOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsAddOpen(false)
        setViewTarget(null)
        setDeleteTarget(null)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOverlayOpen])

  const filteredTechnicians = useMemo(() => {
    const search = query.trim().toLowerCase()

    return technicians.filter((technician) => {
      const skills = (technician.skills || []).map((skill) => skill?.name || '').join(' ')
      const haystack = [
        technician.user?.username,
        technician.user?.email,
        technician.phone,
        skills,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const matchesSearch = !search || haystack.includes(search)
      const matchesStatus =
        !statusFilter ||
        (statusFilter === 'approved' && technician.isApproved) ||
        (statusFilter === 'pending' && !technician.isApproved)

      return matchesSearch && matchesStatus
    })
  }, [technicians, query, statusFilter])

  function openAddModal() {
    setForm(emptyForm)
    setFormError('')
    setIsAddOpen(true)
  }

  function closeAddModal() {
    setIsAddOpen(false)
    setSaving(false)
    setFormError('')
  }

  function updateField(field) {
    return (event) => {
      const value = event.target.value
      setForm((current) => ({ ...current, [field]: value }))
    }
  }

  function toggleSkill(id) {
    setForm((current) => {
      const exists = current.skills.includes(id)
      return {
        ...current,
        skills: exists
          ? current.skills.filter((skillId) => skillId !== id)
          : [...current.skills, id],
      }
    })
  }

  async function handleAddTechnician(event) {
    event.preventDefault()

    if (
      !form.username.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.phone.trim()
    ) {
      setFormError('Username, email, password and phone are required.')
      return
    }

    setSaving(true)
    setFormError('')

    try {
      await axiosInstance.post('/admin/technicians', {
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        address: form.address.trim(),
        experience: Number(form.experience) || 0,
        skills: form.skills,
      })

      await fetchTechnicians(true)
      closeAddModal()
    } catch (error) {
      console.error('Add technician error:', error)
      setFormError(getApiError(error, 'Technician add nahi ho saka.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleApprove(technician) {
    setApprovingId(technician._id)
    setActionError('')

    try {
      await axiosInstance.put(`/admin/approve-technician/${technician._id}`)
      await fetchTechnicians(true)
    } catch (error) {
      console.error('Approve technician error:', error)
      setActionError(getApiError(error, 'Technician approve nahi ho saka.'))
    } finally {
      setApprovingId(null)
    }
  }

  async function handleDelete() {
    if (!deleteTarget?.user?._id) return

    setDeleting(true)
    setDeleteError('')

    try {
      await axiosInstance.delete(`/admin/users/${deleteTarget.user._id}`)
      await fetchTechnicians(true)
      setDeleteTarget(null)
    } catch (error) {
      console.error('Delete technician error:', error)
      setDeleteError(getApiError(error, 'Technician delete nahi ho saka.'))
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
      searchPlaceholder="Search technicians..."
    >
      <PageBanner title="Technicians" />

      <div className="mx-auto max-w-[90rem] px-4 py-8 sm:px-6 lg:px-8">
        <section aria-label="Technicians list" className="admin-list-card">
          <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950">
                All Technicians
                <span className="rounded-full bg-[#FBEBA0] px-2.5 py-0.5 text-xs font-semibold text-[#7a6a2e]">
                  {technicians.length}
                </span>
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Manage technician profiles, specialties and availability.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative">
                <span className="sr-only">Search technicians</span>
                <i
                  className="ri-search-line absolute left-3.5 top-1/2 -translate-y-1/2 text-base text-gray-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name, phone, skill..."
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20 sm:w-64"
                />
              </label>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter by status"
                className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
              >
                <option value="">All Status</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
              </select>

              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-4 text-sm font-semibold text-gray-950 shadow-sm transition hover:bg-[#e7c01a]"
              >
                <i className="ri-add-line text-base" aria-hidden="true" />
                Add Technician
              </button>
            </div>
          </div>

          {actionError && (
            <div className="flex items-start gap-2 border-b border-red-100 bg-red-50 px-5 py-3 text-sm text-red-600">
              <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
              <span>{actionError}</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="admin-list-table">
              <thead>
                <tr>
                  <th scope="col">Technician</th>
                  <th scope="col">Specialty</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Jobs</th>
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
                        onClick={() => fetchTechnicians()}
                        className="mt-4 text-sm font-semibold text-orange-500 hover:underline"
                      >
                        Try again
                      </button>
                    </td>
                  </tr>
                ) : filteredTechnicians.length > 0 ? (
                  filteredTechnicians.map((technician) => {
                    const skills = technician.skills || []
                    const visibleSkills = skills.slice(0, 2)
                    const extraSkills = skills.length - visibleSkills.length

                    return (
                      <tr key={technician._id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <UserAvatar user={technician.user} />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-gray-900">
                                {technician.user?.username || 'â€”'}
                              </p>
                              <p className="truncate text-xs text-gray-400">
                                {technician.user?.email || 'â€”'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="text-gray-600">
                          {skills.length === 0 ? (
                            'â€”'
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {visibleSkills.map((skill) => (
                                <span
                                  key={skill?._id || skill?.name}
                                  className="inline-flex whitespace-nowrap rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600"
                                >
                                  {skill?.name || 'â€”'}
                                </span>
                              ))}
                              {extraSkills > 0 && (
                                <span className="inline-flex whitespace-nowrap rounded-full bg-[#FBEBA0]/60 px-2.5 py-0.5 text-xs font-medium text-[#7a6a2e]">
                                  +{extraSkills}
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="whitespace-nowrap text-gray-600">
                          {technician.phone || 'â€”'}
                        </td>
                        <td className="text-gray-600">{technician.jobs || 0}</td>
                        <td>
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                              technician.isApproved
                                ? 'bg-emerald-50 text-emerald-600'
                                : 'bg-amber-50 text-amber-600'
                            }`}
                          >
                            {technician.isApproved ? 'Approved' : 'Pending'}
                          </span>
                        </td>
                        <td>
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewTarget(technician)}
                              aria-label={`View ${technician.user?.username || 'technician'}`}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-[#F7CF21] hover:bg-[#F7CF21]/10 hover:text-gray-900"
                            >
                              <i className="ri-eye-line text-base" aria-hidden="true" />
                            </button>
                            {!technician.isApproved && (
                              <button
                                type="button"
                                onClick={() => handleApprove(technician)}
                                disabled={approvingId === technician._id}
                                aria-label={`Approve ${technician.user?.username || 'technician'}`}
                                title="Approve technician"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 text-emerald-600 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {approvingId === technician._id ? (
                                  <i className="ri-loader-4-line animate-spin text-base" aria-hidden="true" />
                                ) : (
                                  <i className="ri-check-line text-base" aria-hidden="true" />
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError('')
                                setDeleteTarget(technician)
                              }}
                              aria-label={`Delete ${technician.user?.username || 'technician'}`}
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
                        <i className="ri-user-settings-line" aria-hidden="true" />
                      </span>
                      <p className="mt-4 text-sm font-semibold text-gray-900">
                        {technicians.length === 0
                          ? 'No technicians yet'
                          : 'No technicians match your filters'}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {technicians.length === 0
                          ? 'Add your first technician to get started.'
                          : 'Try a different search or status.'}
                      </p>
                      {technicians.length === 0 && (
                        <button
                          type="button"
                          onClick={openAddModal}
                          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                        >
                          <i className="ri-add-line" aria-hidden="true" />
                          Add Technician
                        </button>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {!loading && !loadError && technicians.length > 0 && (
            <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
              Showing{' '}
              <span className="font-semibold text-gray-700">{filteredTechnicians.length}</span> of{' '}
              <span className="font-semibold text-gray-700">{technicians.length}</span> technicians
            </div>
          )}
        </section>
      </div>

      {isAddOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="technician-modal-title"
            className="relative my-auto w-full max-w-2xl rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-4">
              <div>
                <h2 id="technician-modal-title" className="text-lg font-semibold text-gray-950">
                  Add Technician
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Account banate hi technician approved ho jata hai.
                </p>
              </div>
              <button
                type="button"
                onClick={closeAddModal}
                aria-label="Close form"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                <i className="ri-close-line" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleAddTechnician}
              className="max-h-[70vh] space-y-4 overflow-y-auto px-6 py-5"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="tech-username" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Username <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="tech-username"
                    value={form.username}
                    onChange={updateField('username')}
                    placeholder="e.g. ali.tech"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="tech-email" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="tech-email"
                    type="email"
                    value={form.email}
                    onChange={updateField('email')}
                    placeholder="technician@example.com"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="tech-password" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="tech-password"
                    type="password"
                    value={form.password}
                    onChange={updateField('password')}
                    placeholder="Minimum 8 characters"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="tech-phone" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="tech-phone"
                    value={form.phone}
                    onChange={updateField('phone')}
                    placeholder="03xx xxxxxxx"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="tech-experience" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Experience (years)
                  </label>
                  <input
                    id="tech-experience"
                    type="number"
                    min="0"
                    step="1"
                    value={form.experience}
                    onChange={updateField('experience')}
                    placeholder="0"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="tech-address" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Address
                  </label>
                  <input
                    id="tech-address"
                    value={form.address}
                    onChange={updateField('address')}
                    placeholder="City, area"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <p className="mb-1.5 block text-sm font-medium text-gray-700">Specialties</p>
                {categories.length === 0 ? (
                  <p className="text-xs text-gray-500">No categories available.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => {
                      const active = form.skills.includes(category._id)
                      return (
                        <button
                          key={category._id}
                          type="button"
                          onClick={() => toggleSkill(category._id)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                            active
                              ? 'border-[#F7CF21] bg-[#F7CF21]/20 text-gray-900'
                              : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          <i
                            className={active ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-line'}
                            aria-hidden="true"
                          />
                          {category.name}
                        </button>
                      )
                    })}
                  </div>
                )}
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
                  onClick={closeAddModal}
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
                      Adding...
                    </>
                  ) : (
                    <>
                      <i className="ri-add-line" aria-hidden="true" />
                      Add Technician
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="technician-details-title"
            className="relative my-auto w-full max-w-lg rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-4">
              <div>
                <h2 id="technician-details-title" className="text-lg font-semibold text-gray-950">
                  Technician Details
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">Profile and account information.</p>
              </div>
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                aria-label="Close details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                <i className="ri-close-line" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto px-6 py-5">
              <div className="flex items-center gap-3">
                <UserAvatar user={viewTarget.user} sizeClass="h-12 w-12 text-base" />
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold text-gray-950">
                    {viewTarget.user?.username || 'â€”'}
                  </p>
                  <p className="truncate text-sm text-gray-500">{viewTarget.user?.email || 'â€”'}</p>
                </div>
              </div>

              <dl className="mt-5 divide-y divide-gray-100 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <dt className="text-sm text-gray-500">Status</dt>
                  <dd>
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        viewTarget.isApproved
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-amber-50 text-amber-600'
                      }`}
                    >
                      {viewTarget.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <dt className="text-sm text-gray-500">Phone</dt>
                  <dd className="text-sm font-medium text-gray-900">{viewTarget.phone || 'â€”'}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <dt className="text-sm text-gray-500">Address</dt>
                  <dd className="max-w-[60%] text-right text-sm font-medium text-gray-900">
                    {viewTarget.address || 'â€”'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <dt className="text-sm text-gray-500">Experience</dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {Number(viewTarget.experience) || 0} yrs
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <dt className="text-sm text-gray-500">Jobs assigned</dt>
                  <dd className="text-sm font-medium text-gray-900">{viewTarget.jobs || 0}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <dt className="text-sm text-gray-500">Joined</dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {formatDate(viewTarget.user?.createdAt)}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 rounded-lg bg-gray-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Specialties
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(viewTarget.skills || []).length === 0 ? (
                    <span className="text-sm text-gray-500">No specialties added.</span>
                  ) : (
                    viewTarget.skills.map((skill) => (
                      <span
                        key={skill?._id || skill?.name}
                        className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-medium text-gray-600 ring-1 ring-gray-200"
                      >
                        {skill?.name || 'â€”'}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
              <i className="ri-delete-bin-6-line" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-gray-950">Delete Technician?</h2>
            <p className="mt-1 text-sm text-gray-500">
              Are you sure you want to delete{' '}
              <span className="font-medium text-gray-800">
                {deleteTarget.user?.username || 'this technician'}
              </span>
              ? This action cannot be undone.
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

export default AdminTechnicians
