import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axiosInstance from '../../utils/axiosInstance'
import { getApiError } from '../../utils/productUtils'

const PHONE_HREF = 'tel:+923338185347'

const FALLBACK_APPLIANCES = [
  'Refrigerator',
  'Washing Machine',
  'Dryer',
  'Dishwasher',
  'Oven / Stove',
  'Freezer',
  'Other',
]

const SERVICE_OPTIONS = [
  'Diagnosis & Repair',
  'Installation',
  'Maintenance / Tune-up',
  'Parts Replacement',
  'Other',
]

const inputClass =
  'h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20'

const todayInputValue = () => {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  const local = new Date(now.getTime() - offset * 60 * 1000)
  return local.toISOString().slice(0, 10)
}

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

const shortBookingId = (id = '') => id.slice(-6).toUpperCase()

function RepairBookingForm() {
  const navigate = useNavigate()
  const payload = readTokenPayload()
  const isExpired = Boolean(payload?.exp) && payload.exp * 1000 < Date.now()
  const isCustomer = Boolean(payload) && !isExpired && payload.role === 'user'

  const [form, setForm] = useState({
    appliance: '',
    service: '',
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
        if (response.data?.success !== false) {
          setCategories(response.data?.categories || [])
        }
      } catch (error) {
        console.error('Repair categories API error:', error)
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
      .filter((category) => category?.isActive !== false)
      .map((category) => category?.name)
      .filter((name) => typeof name === 'string' && name.trim())

    if (names.length === 0) return FALLBACK_APPLIANCES
    return Array.from(new Set(names))
  }, [categories])

  function updateField(field) {
    return (event) => {
      const { value } = event.target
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
    if (!form.service) {
      setFormError('Please select the service you need.')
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

    if (!isCustomer) {
      navigate('/login', {
        state: { userRequired: true, from: '/appliance-repairs' },
      })
      return
    }

    setSubmitting(true)
    setFormError('')

    try {
      const response = await axiosInstance.post('/bookings', {
        appliance: form.appliance,
        problem: `${form.service}: ${form.problem.trim()}`,
        address: form.address.trim(),
        bookingDate: form.bookingDate,
      })

      setCreatedBooking(response.data?.booking || { ...form })
      setForm({
        appliance: '',
        service: '',
        problem: '',
        address: '',
        bookingDate: '',
      })
    } catch (error) {
      console.error('Create repair booking error:', error)
      setFormError(getApiError(error, 'Booking could not be created. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (createdBooking) {
    return (
      <div className="mt-12 rounded-2xl border border-emerald-200 bg-emerald-50/60 px-6 py-10 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl text-emerald-600 shadow-sm">
          <i className="ri-checkbox-circle-line" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-2xl font-bold text-gray-950">
          Repair booking request sent!
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-gray-600">
          Our team will review your request and assign a technician. You can track
          the status in My Bookings.
        </p>

        <dl className="mx-auto mt-6 max-w-md divide-y divide-emerald-100 rounded-xl border border-emerald-200 bg-white text-left">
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
              {createdBooking.bookingDate
                ? new Date(createdBooking.bookingDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })
                : '—'}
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
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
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
      </div>
    )
  }

  return (
    <div className="mt-12 rounded-2xl border border-gray-200 bg-gray-50/60 p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-950 sm:text-3xl">
            Book a Repair
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Select the service you need and share a few details. We will schedule
            a technician for you.
          </p>
        </div>
        <a
          href={PHONE_HREF}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-900 underline underline-offset-2 hover:text-gray-700"
        >
          <i className="ri-phone-line" aria-hidden="true" />
          Or call us
        </a>
      </div>

      {!isCustomer && (
        <p className="mt-4 flex items-start gap-2 rounded-lg border border-[#F7CF21]/60 bg-[#FFF9DE] px-4 py-3 text-sm text-[#7a6a2e]">
          <i className="ri-shield-user-line mt-0.5 text-base" aria-hidden="true" />
          <span>
            Please{' '}
            <Link
              to="/login"
              state={{ userRequired: true, from: '/appliance-repairs' }}
              className="font-semibold underline underline-offset-2"
            >
              sign in as a customer
            </Link>{' '}
            to submit a repair booking. You can still fill the form below.
          </span>
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="repair-appliance"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Appliance <span className="text-red-500">*</span>
            </label>
            <select
              id="repair-appliance"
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
              htmlFor="repair-service"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Service needed <span className="text-red-500">*</span>
            </label>
            <select
              id="repair-service"
              value={form.service}
              onChange={updateField('service')}
              className={inputClass}
              required
            >
              <option value="">Select service</option>
              {SERVICE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="repair-date"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Preferred date <span className="text-red-500">*</span>
            </label>
            <input
              id="repair-date"
              type="date"
              min={minDate}
              value={form.bookingDate}
              onChange={updateField('bookingDate')}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label
              htmlFor="repair-address"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Service address <span className="text-red-500">*</span>
            </label>
            <input
              id="repair-address"
              value={form.address}
              onChange={updateField('address')}
              placeholder="House, street, area, city"
              className={inputClass}
              required
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="repair-problem"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Problem description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="repair-problem"
            rows={4}
            value={form.problem}
            onChange={updateField('problem')}
            placeholder="e.g. Refrigerator is not cooling and makes a loud noise."
            className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
            required
          />
        </div>

        {formError && (
          <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            <i className="ri-error-warning-line" aria-hidden="true" />
            {formError}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-6 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? (
              <>
                <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                Booking...
              </>
            ) : (
              <>
                <i className="ri-calendar-check-line" aria-hidden="true" />
                {isCustomer ? 'Confirm Booking' : 'Sign in to book'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default RepairBookingForm
