import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/dashboard-shell'
import PageBanner from '../../../components/page-banner'
import axiosInstance from '../../../utils/axiosInstance'
import {
  APPLIANCE_OPTIONS,
  USER_NAV_ITEMS,
  formatDate,
  getApiError,
  shortBookingId,
  todayInputValue,
} from '../userDashboardUtils'
import '../user-dashboard.css'

const inputClass =
  'h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20'

const steps = [
  {
    icon: 'ri-file-list-3-line',
    title: 'Describe the problem',
    description: 'Tell us which appliance needs help and what is wrong.',
  },
  {
    icon: 'ri-user-settings-line',
    title: 'Technician assigned',
    description: 'Our team reviews the request and assigns a specialist.',
  },
  {
    icon: 'ri-tools-line',
    title: 'Service at your door',
    description: 'The technician visits on your selected date to fix it.',
  },
]

function UserBookAppliance() {
  const [form, setForm] = useState({
    appliance: '',
    problem: '',
    address: '',
    bookingDate: '',
  })
  const [categories, setCategories] = useState([])
  const [loadingCategories, setLoadingCategories] = useState(true)

  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [createdBooking, setCreatedBooking] = useState(null)

  const minDate = useMemo(() => todayInputValue(), [])

  useEffect(() => {
    let active = true

    async function fetchCategories() {
      try {
        const response = await axiosInstance.get('/categories')
        if (!active) return
        if (response.data.success !== false) {
          setCategories(response.data.categories || [])
        }
      } catch (error) {
        console.error('Categories API Error:', error)
      } finally {
        if (active) setLoadingCategories(false)
      }
    }

    fetchCategories()

    return () => {
      active = false
    }
  }, [])

  const applianceOptions = useMemo(() => {
    const names = categories
      .map((category) => category?.name)
      .filter((name) => typeof name === 'string' && name.trim())

    if (names.length === 0) return APPLIANCE_OPTIONS
    return Array.from(new Set(names))
  }, [categories])

  function updateField(field) {
    return (event) => {
      const value = event.target.value
      setForm((current) => ({ ...current, [field]: value }))
      setFormError('')
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!form.appliance) {
      setFormError('Please select the appliance type.')
      return
    }
    if (!form.problem.trim()) {
      setFormError('Please describe the problem.')
      return
    }
    if (!form.address.trim()) {
      setFormError('Please enter your service address.')
      return
    }
    if (!form.bookingDate) {
      setFormError('Please choose a preferred date.')
      return
    }

    setSubmitting(true)
    setFormError('')

    try {
      const response = await axiosInstance.post('/bookings', {
        appliance: form.appliance,
        problem: form.problem.trim(),
        address: form.address.trim(),
        bookingDate: form.bookingDate,
      })

      setCreatedBooking(response.data?.booking || { ...form })
      setForm({ appliance: '', problem: '', address: '', bookingDate: '' })
    } catch (error) {
      console.error('Create booking error:', error)
      setFormError(getApiError(error, 'Booking create nahi ho saki. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <DashboardShell
      panelTitle="Customer Panel"
      roleLabel="Customer"
      fallbackName="Customer"
      navItems={USER_NAV_ITEMS}
      searchPlaceholder="Search..."
    >
      <PageBanner title="Book Appliance" />

      <div className="mx-auto max-w-[72rem] px-4 py-8 sm:px-6 lg:px-8">
        {createdBooking ? (
          <section className="user-list-card mx-auto max-w-2xl px-6 py-10 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-3xl text-emerald-600">
              <i className="ri-checkbox-circle-line" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-semibold text-gray-950">
              Booking request sent!
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Our team will review your request and assign a technician soon. You can
              track the status in My Bookings.
            </p>

            <dl className="mx-auto mt-6 max-w-md divide-y divide-gray-100 rounded-xl border border-gray-200 text-left">
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-sm text-gray-500">Booking ID</dt>
                <dd className="text-sm font-semibold text-gray-900">
                  #{shortBookingId(createdBooking._id || '')}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-sm text-gray-500">Appliance</dt>
                <dd className="text-sm font-medium text-gray-900">
                  {createdBooking.appliance || '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-sm text-gray-500">Scheduled date</dt>
                <dd className="text-sm font-medium text-gray-900">
                  {formatDate(createdBooking.bookingDate)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-sm text-gray-500">Status</dt>
                <dd>
                  <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-600">
                    Pending
                  </span>
                </dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-col-reverse justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setCreatedBooking(null)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <i className="ri-add-line" aria-hidden="true" />
                Book Another
              </button>
              <Link
                to="/user/bookings"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
              >
                View My Bookings
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </div>
          </section>
        ) : (
          <div className="grid gap-6 xl:grid-cols-3">
            {/* Form */}
            <section className="user-list-card xl:col-span-2">
              <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
                <h2 className="text-lg font-semibold text-gray-950">
                  New Repair Booking
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Share a few details and we will schedule a technician for you.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 px-5 py-6 sm:px-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="booking-appliance"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Appliance <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="booking-appliance"
                      value={form.appliance}
                      onChange={updateField('appliance')}
                      className={inputClass}
                      required
                    >
                      <option value="">
                        {loadingCategories ? 'Loading appliances...' : 'Select appliance'}
                      </option>
                      {applianceOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-date"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Preferred date <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      min={minDate}
                      value={form.bookingDate}
                      onChange={updateField('bookingDate')}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-problem"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Problem description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="booking-problem"
                    rows={4}
                    value={form.problem}
                    onChange={updateField('problem')}
                    placeholder="e.g. Refrigerator is not cooling and makes a loud noise."
                    className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-address"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Service address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="booking-address"
                    value={form.address}
                    onChange={updateField('address')}
                    placeholder="House, street, area, city"
                    className={inputClass}
                    required
                  />
                </div>

                {formError && (
                  <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                    <i className="ri-error-warning-line" aria-hidden="true" />
                    {formError}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                  <Link
                    to="/user/bookings"
                    className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                  >
                    My Bookings
                  </Link>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submitting ? (
                      <>
                        <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                        Booking...
                      </>
                    ) : (
                      <>
                        <i className="ri-calendar-check-line" aria-hidden="true" />
                        Confirm Booking
                      </>
                    )}
                  </button>
                </div>
              </form>
            </section>

            {/* Side info */}
            <div className="space-y-6">
              <section className="user-list-card p-5">
                <h2 className="text-lg font-semibold text-gray-950">How it works</h2>
                <ol className="mt-4 space-y-4">
                  {steps.map((step, index) => (
                    <li key={step.title} className="flex gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FBEBA0] text-base text-[#7a6a2e]">
                        <i className={step.icon} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {index + 1}. {step.title}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="rounded-xl border border-[#F7CF21]/50 bg-[#FFF9DE] p-5">
                <h3 className="text-sm font-semibold text-gray-950">Need help?</h3>
                <p className="mt-1 text-xs text-gray-600">
                  Our support team can help you choose the right service.
                </p>
                <Link
                  to="/contact-us"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a7617] hover:text-gray-900"
                >
                  Contact support
                  <i className="ri-arrow-right-line" aria-hidden="true" />
                </Link>
              </section>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  )
}

export default UserBookAppliance
