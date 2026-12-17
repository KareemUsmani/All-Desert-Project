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

const roleStyles = {
  admin: 'bg-violet-50 text-violet-600',
  technician: 'bg-sky-50 text-sky-600',
  user: 'bg-gray-100 text-gray-600',
}

const getApiError = (error, fallback) => {
  const status = error.response?.status
  if (status === 401 || status === 403) {
    return 'Please sign in as an admin to manage users.'
  }
  return error.response?.data?.message || fallback
}

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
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

const formatRole = (role = 'user') => {
  if (role === 'admin') return 'Admin'
  if (role === 'technician') return 'Technician'
  return 'User'
}

// Image paths: full URLs as-is, `/products/...` from Vite public,
// `/uploads/...` or bare filenames from backend origin.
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

// Token se apna account pata karte hain taake self-delete na ho.
const getCurrentUserId = () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) return null
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return payload.userId || null
  } catch {
    return null
  }
}

function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const currentUserId = useMemo(() => getCurrentUserId(), [])

  const [viewTarget, setViewTarget] = useState(null)
  const [details, setDetails] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  async function fetchUsers(silent = false) {
    if (!silent) setLoading(true)
    try {
      const response = await axiosInstance.get('/admin/users', {
        params: { role: 'user' },
      })
      if (response.data.success) {
        setUsers(response.data.users || [])
        setLoadError('')
      } else {
        setLoadError(response.data.message || 'Users load nahi ho sake.')
      }
    } catch (error) {
      console.error('Users API Error:', error)
      setLoadError(getApiError(error, 'Users load nahi ho sake. Please try again.'))
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const isOverlayOpen = Boolean(viewTarget) || Boolean(deleteTarget)

  useEffect(() => {
    if (!isOverlayOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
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

  const filteredUsers = useMemo(() => {
    const search = query.trim().toLowerCase()
    return users.filter((user) => {
      const matchesSearch =
        !search ||
        (user.username || '').toLowerCase().includes(search) ||
        (user.email || '').toLowerCase().includes(search)
      return matchesSearch
    })
  }, [users, query])

  async function openViewModal(user) {
    setViewTarget(user)
    setDetails(null)
    setDetailsError('')
    setDetailsLoading(true)

    try {
      const response = await axiosInstance.get(`/admin/users/${user._id}`)
      if (response.data.success) {
        setDetails(response.data)
      } else {
        setDetailsError(response.data.message || 'User details load nahi ho sakin.')
      }
    } catch (error) {
      console.error('User details error:', error)
      setDetailsError(getApiError(error, 'User details load nahi ho sakin.'))
    } finally {
      setDetailsLoading(false)
    }
  }

  function closeViewModal() {
    setViewTarget(null)
    setDetails(null)
    setDetailsError('')
    setDetailsLoading(false)
  }

  async function handleDelete() {
    if (!deleteTarget) return

    setDeleting(true)
    setDeleteError('')

    try {
      await axiosInstance.delete(`/admin/users/${deleteTarget._id}`)
      await fetchUsers(true)
      setDeleteTarget(null)
    } catch (error) {
      console.error('Delete user error:', error)
      setDeleteError(getApiError(error, 'User delete nahi ho saka.'))
    } finally {
      setDeleting(false)
    }
  }

  const detailUser = details?.user || viewTarget

  return (
    <DashboardShell
      panelTitle="Admin Panel"
      roleLabel="Administrator"
      fallbackName="Admin"
      navItems={navItems}
      searchPlaceholder="Search users..."
    >
      <PageBanner title="Users" />

      <div className="mx-auto max-w-[90rem] px-4 py-8 sm:px-6 lg:px-8">
        <section aria-label="Users list" className="admin-list-card">
          <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950">
                All Users
                <span className="rounded-full bg-[#FBEBA0] px-2.5 py-0.5 text-xs font-semibold text-[#7a6a2e]">
                  {users.length}
                </span>
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Manage customer accounts, roles and access.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative">
                <span className="sr-only">Search users</span>
                <i
                  className="ri-search-line absolute left-3.5 top-1/2 -translate-y-1/2 text-base text-gray-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name or email..."
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20 sm:w-64"
                />
              </label>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="admin-list-table">
              <thead>
                <tr>
                  <th scope="col">User</th>
                  <th scope="col">Email</th>
                  <th scope="col">Role</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 6 }).map((_, index) => (
                    <tr key={`skeleton-${index}`}>
                      <td colSpan={5}>
                        <div className="h-10 animate-pulse rounded bg-gray-100" />
                      </td>
                    </tr>
                  ))
                ) : loadError ? (
                  <tr>
                    <td colSpan={5} className="py-14 text-center">
                      <i className="ri-error-warning-line text-3xl text-red-300" aria-hidden="true" />
                      <p className="mt-2 text-sm font-medium text-gray-700">{loadError}</p>
                      <button
                        type="button"
                        onClick={() => fetchUsers()}
                        className="mt-4 text-sm font-semibold text-orange-500 hover:underline"
                      >
                        Try again
                      </button>
                    </td>
                  </tr>
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr key={user._id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <UserAvatar user={user} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-gray-900">
                              {user.username || 'â€”'}
                            </p>
                            <p className="text-xs text-gray-400">Joined {formatDate(user.createdAt)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-gray-600">{user.email || 'â€”'}</td>
                      <td>
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                            roleStyles[user.role] || roleStyles.user
                          }`}
                        >
                          {formatRole(user.role)}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                            user.isVerified
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-amber-50 text-amber-600'
                          }`}
                        >
                          {user.isVerified ? 'Verified' : 'Not Verified'}
                        </span>
                      </td>
                      <td>
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openViewModal(user)}
                            aria-label={`View ${user.username}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-[#F7CF21] hover:bg-[#F7CF21]/10 hover:text-gray-900"
                          >
                            <i className="ri-eye-line text-base" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('')
                              setDeleteTarget(user)
                            }}
                            disabled={user._id === currentUserId}
                            title={
                              user._id === currentUserId
                                ? 'You cannot delete your own account'
                                : undefined
                            }
                            aria-label={`Delete ${user.username}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:bg-transparent disabled:hover:text-gray-500"
                          >
                            <i className="ri-delete-bin-line text-base" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-16 text-center">
                      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBEBA0]/60 text-2xl text-[#b59b1a]">
                        <i className="ri-group-line" aria-hidden="true" />
                      </span>
                      <p className="mt-4 text-sm font-semibold text-gray-900">
                        {users.length === 0 ? 'No users yet' : 'No users match your search'}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {users.length === 0
                          ? 'Registered accounts will appear here.'
                          : 'Try a different name or email.'}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {!loading && !loadError && users.length > 0 && (
            <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
              Showing <span className="font-semibold text-gray-700">{filteredUsers.length}</span> of{' '}
              <span className="font-semibold text-gray-700">{users.length}</span> users
            </div>
          )}
        </section>
      </div>

      {viewTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-details-title"
            className="relative my-auto w-full max-w-lg rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-4">
              <div>
                <h2 id="user-details-title" className="text-lg font-semibold text-gray-950">
                  User Details
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">Complete account information.</p>
              </div>
              <button
                type="button"
                onClick={closeViewModal}
                aria-label="Close details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                <i className="ri-close-line" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto px-6 py-5">
              {detailsLoading ? (
                <div className="space-y-3">
                  <div className="h-14 animate-pulse rounded-lg bg-gray-100" />
                  <div className="h-24 animate-pulse rounded-lg bg-gray-100" />
                  <div className="h-24 animate-pulse rounded-lg bg-gray-100" />
                </div>
              ) : detailsError ? (
                <div className="py-8 text-center">
                  <p className="text-sm font-medium text-gray-700">{detailsError}</p>
                  <button
                    type="button"
                    onClick={() => openViewModal(viewTarget)}
                    className="mt-3 text-sm font-semibold text-orange-500 hover:underline"
                  >
                    Try again
                  </button>
                </div>
              ) : detailUser ? (
                <>
                  <div className="flex items-center gap-3">
                    <UserAvatar user={detailUser} sizeClass="h-12 w-12 text-base" />
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold text-gray-950">
                        {detailUser.username || 'â€”'}
                      </p>
                      <p className="truncate text-sm text-gray-500">{detailUser.email || 'â€”'}</p>
                    </div>
                  </div>

                  <dl className="mt-5 divide-y divide-gray-100 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                      <dt className="text-sm text-gray-500">Role</dt>
                      <dd>
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                            roleStyles[detailUser.role] || roleStyles.user
                          }`}
                        >
                          {formatRole(detailUser.role)}
                        </span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                      <dt className="text-sm text-gray-500">Account status</dt>
                      <dd>
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                            detailUser.isVerified
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-amber-50 text-amber-600'
                          }`}
                        >
                          {detailUser.isVerified ? 'Verified' : 'Not Verified'}
                        </span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                      <dt className="text-sm text-gray-500">Registered on</dt>
                      <dd className="text-sm font-medium text-gray-900">
                        {formatDate(detailUser.createdAt)}
                      </dd>
                    </div>
                    {details?.stats && (
                      <div className="flex items-center justify-between gap-4 px-4 py-3">
                        <dt className="text-sm text-gray-500">Bookings / Orders</dt>
                        <dd className="text-sm font-medium text-gray-900">
                          {details.stats.bookings} / {details.stats.orders}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {details?.technicianProfile && (
                    <div className="mt-4 rounded-lg bg-gray-50 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Technician profile
                      </p>
                      <p className="mt-1 text-sm text-gray-700">
                        {details.technicianProfile.phone || 'No phone'} Â·{' '}
                        {Number(details.technicianProfile.experience) || 0} yrs experience Â·{' '}
                        {details.technicianProfile.isApproved ? 'Approved' : 'Pending approval'}
                      </p>
                    </div>
                  )}
                </>
              ) : null}
            </div>

            <div className="flex justify-end border-t border-gray-100 px-6 py-4">
              <button
                type="button"
                onClick={closeViewModal}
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
            <h2 className="mt-4 text-lg font-semibold text-gray-950">Delete User?</h2>
            <p className="mt-1 text-sm text-gray-500">
              Are you sure you want to delete{' '}
              <span className="font-medium text-gray-800">{deleteTarget.username}</span>? This action
              cannot be undone.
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

export default AdminUsers
