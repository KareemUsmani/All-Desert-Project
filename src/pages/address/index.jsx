import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageBanner from '../../components/page-banner'
import AccountSidebar from '../../components/account-sidebar'
import EmptyState from '../../components/empty-state'
import AddressForm from '../../components/address-form'
import axiosInstance from '../../utils/axiosInstance'
import { getApiError } from '../../utils/productUtils'

const readTokenPayload = () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) return null
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64))
  } catch {
    return null
  }
}

function Address() {
  const payload = readTokenPayload()
  const isExpired = Boolean(payload?.exp) && payload.exp * 1000 < Date.now()
  const isCustomer = Boolean(payload) && !isExpired && payload.role === 'user'

  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyId, setBusyId] = useState('')

  async function loadAddresses() {
    if (!isCustomer) {
      setLoading(false)
      return
    }

    setLoading(true)
    setLoadError('')

    try {
      const response = await axiosInstance.get('/addresses')
      setAddresses(response.data?.addresses || [])
    } catch (error) {
      console.error('Addresses API error:', error)
      setLoadError(getApiError(error, 'Addresses could not be loaded. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAddresses()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCustomer])

  async function handleSave(values) {
    setSaving(true)
    setFormError('')

    try {
      if (editingAddress) {
        const response = await axiosInstance.put(`/addresses/${editingAddress._id}`, values)
        const updated = response.data?.address
        if (updated) {
          setAddresses((current) =>
            current
              .map((address) =>
                address._id === updated._id
                  ? updated
                  : values.isDefault
                    ? { ...address, isDefault: false }
                    : address
              )
              .sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
          )
        }
        setNotice('Address updated successfully.')
      } else {
        const response = await axiosInstance.post('/addresses', values)
        const created = response.data?.address
        if (created) {
          setAddresses((current) => [
            created,
            ...current.map((address) =>
              created.isDefault ? { ...address, isDefault: false } : address
            ),
          ])
        }
        setNotice('Address added successfully.')
      }

      setFormOpen(false)
      setEditingAddress(null)
    } catch (error) {
      console.error('Save address error:', error)
      setFormError(getApiError(error, 'Address could not be saved. Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleSetDefault(address) {
    setBusyId(address._id)
    setNotice('')

    try {
      await axiosInstance.put(`/addresses/${address._id}/default`)
      setAddresses((current) =>
        current.map((item) => ({ ...item, isDefault: item._id === address._id }))
      )
      setNotice('Default address updated.')
    } catch (error) {
      console.error('Set default address error:', error)
      setNotice(getApiError(error, 'Default address could not be updated.'))
    } finally {
      setBusyId('')
    }
  }

  async function handleDelete(address) {
    if (!window.confirm('Delete this address permanently?')) return

    setBusyId(address._id)
    setNotice('')

    try {
      await axiosInstance.delete(`/addresses/${address._id}`)
      setAddresses((current) => {
        const remaining = current.filter((item) => item._id !== address._id)
        if (address.isDefault && remaining.length > 0) {
          return remaining.map((item, index) => ({
            ...item,
            isDefault: index === 0,
          }))
        }
        return remaining
      })
      setNotice('Address deleted successfully.')
    } catch (error) {
      console.error('Delete address error:', error)
      setNotice(getApiError(error, 'Address could not be deleted.'))
    } finally {
      setBusyId('')
    }
  }

  return (
    <>
      <PageBanner title="My Address" />

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <AccountSidebar />

          <div className="min-w-0">
            {!isCustomer ? (
              <div className="rounded-2xl border border-gray-200 bg-white">
                <EmptyState
                  title="Sign in to manage addresses"
                  description="Please sign in with your customer account to save delivery addresses."
                  action={
                    <Link
                      to="/login"
                      state={{ userRequired: true, from: '/address' }}
                      className="inline-flex h-10 items-center justify-center rounded bg-[#F7CF21] px-5 text-sm font-semibold text-gray-900 transition-colors hover:bg-yellow-400"
                    >
                      Sign In
                    </Link>
                  }
                />
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-950">Saved Addresses</h2>
                    <p className="text-sm text-gray-500">
                      Manage the addresses used at checkout.
                    </p>
                  </div>

                  {!formOpen && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAddress(null)
                        setFormError('')
                        setFormOpen(true)
                      }}
                      className="inline-flex h-10 items-center gap-2 rounded bg-[#F7CF21] px-4 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
                    >
                      <i className="ri-add-line" aria-hidden="true" />
                      Add New Address
                    </button>
                  )}
                </div>

                {notice && (
                  <p className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    <i className="ri-information-line" aria-hidden="true" />
                    {notice}
                  </p>
                )}

                {formOpen && (
                  <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                    <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-700">
                      {editingAddress ? 'Edit Address' : 'Add New Address'}
                    </h3>
                    <AddressForm
                      key={editingAddress?._id || 'new'}
                      initialValues={editingAddress || undefined}
                      onSubmit={handleSave}
                      submitting={saving}
                      error={formError}
                      submitLabel={editingAddress ? 'Update Address' : 'Save Address'}
                      onCancel={() => {
                        setFormOpen(false)
                        setEditingAddress(null)
                        setFormError('')
                      }}
                    />
                  </div>
                )}

                {loading ? (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {Array.from({ length: 2 }).map((_, index) => (
                      <div
                        key={`address-card-skeleton-${index}`}
                        className="h-40 animate-pulse rounded-2xl bg-gray-100"
                      />
                    ))}
                  </div>
                ) : loadError ? (
                  <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-8 text-center">
                    <p className="text-sm font-medium text-red-700">{loadError}</p>
                    <button
                      type="button"
                      onClick={loadAddresses}
                      className="mt-3 rounded bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-sm"
                    >
                      Try Again
                    </button>
                  </div>
                ) : addresses.length === 0 && !formOpen ? (
                  <div className="mt-5 rounded-2xl border border-gray-200 bg-white">
                    <EmptyState
                      title="No saved addresses"
                      description="Add your first delivery address to make checkout faster."
                      action={
                        <button
                          type="button"
                          onClick={() => setFormOpen(true)}
                          className="inline-flex h-10 items-center justify-center rounded bg-[#F7CF21] px-5 text-sm font-semibold text-gray-900 transition-colors hover:bg-yellow-400"
                        >
                          Add Address
                        </button>
                      }
                    />
                  </div>
                ) : (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {addresses.map((address) => (
                      <article
                        key={address._id}
                        className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-gray-600">
                            {address.label || 'Home'}
                          </span>
                          {address.isDefault && (
                            <span className="rounded-full bg-[#FBEBA0] px-2.5 py-1 text-[10px] font-semibold text-[#7a6a2e]">
                              Default
                            </span>
                          )}
                        </div>

                        <h3 className="mt-3 text-sm font-semibold text-gray-950">
                          {address.fullName}
                        </h3>
                        <p className="mt-1 text-sm text-gray-600">
                          {[address.line1, address.line2].filter(Boolean).join(', ')}
                        </p>
                        <p className="text-sm text-gray-600">
                          {[address.city, address.state, address.postalCode]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">{address.phone}</p>

                        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-3 text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAddress(address)
                              setFormError('')
                              setFormOpen(true)
                            }}
                            className="inline-flex items-center gap-1 text-gray-700 hover:text-gray-950"
                          >
                            <i className="ri-edit-line" aria-hidden="true" />
                            Edit
                          </button>

                          {!address.isDefault && (
                            <button
                              type="button"
                              onClick={() => handleSetDefault(address)}
                              disabled={busyId === address._id}
                              className="inline-flex items-center gap-1 text-gray-700 hover:text-gray-950 disabled:opacity-50"
                            >
                              <i className="ri-star-line" aria-hidden="true" />
                              Set default
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDelete(address)}
                            disabled={busyId === address._id}
                            className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 disabled:opacity-50"
                          >
                            <i className="ri-delete-bin-6-line" aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default Address
