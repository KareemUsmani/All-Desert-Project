import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageBanner from '../../components/page-banner'
import axiosInstance from '../../utils/axiosInstance'
import { getCustomerSession, getApiErrorMessage } from '../../utils/biddingUtils'

const inputClass =
  'h-12 w-full rounded border border-transparent bg-[#F6F6F6] px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30'

function BiddingMarketplace() {
  const navigate = useNavigate()
  const customer = getCustomerSession()

  const [rooms, setRooms] = useState([])
  const [inspectionSubmitted, setInspectionSubmitted] = useState(false)
  const [inspection, setInspection] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [form, setForm] = useState({
    fullName: '',
    contactNumber: '',
    identification: '',
    notes: '',
  })
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true

    async function loadRooms() {
      setLoading(true)
      setLoadError('')

      try {
        const response = await axiosInstance.get('/auctions/rooms')
        if (!active) return

        if (response.data?.success === false) {
          throw new Error(response.data?.message || 'Bidding rooms could not be loaded.')
        }

        setRooms(response.data?.rooms || [])
        setInspectionSubmitted(Boolean(response.data?.inspectionSubmitted))
        setInspection(response.data?.inspection || null)
      } catch (error) {
        if (!active) return
        console.error('Bidding rooms API error:', error)
        setLoadError(getApiErrorMessage(error, 'Bidding rooms could not be loaded. Please try again.'))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadRooms()

    return () => {
      active = false
    }
  }, [reloadKey])

  useEffect(() => {
    if (!isFormOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) setIsFormOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isFormOpen, submitting])

  const openInspectionForm = async () => {
    if (!customer) {
      navigate('/login', { state: { userRequired: true, from: '/bidding-marketplace' } })
      return
    }

    let stored = {}
    try {
      stored = JSON.parse(localStorage.getItem('user') || '{}')
    } catch {
      stored = {}
    }

    setForm({
      fullName: inspection?.fullName || stored.username || '',
      contactNumber: inspection?.contactNumber || stored.contact || '',
      identification: inspection?.identification || '',
      notes: inspection?.notes || '',
    })
    setFormError('')
    setNotice('')
    setIsFormOpen(true)

    try {
      const response = await axiosInstance.get('/auth/profile')
      const user = response.data?.user
      if (user) {
        setForm((current) => ({
          ...current,
          fullName: current.fullName || user.username || '',
          contactNumber: current.contactNumber || user.contact || '',
        }))
      }
    } catch (error) {
      console.warn('Could not prefill inspection profile:', error)
    }
  }

  const handleAccessRoom = (room) => {
    if (room.accessible) {
      navigate(`/bidding-place?room=${room.key}`)
      return
    }
    openInspectionForm()
  }

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    setNotice('')

    const fullName = form.fullName.trim()
    const contactNumber = form.contactNumber.trim()
    const identification = form.identification.trim()

    if (!fullName) {
      setFormError('Full name is required.')
      return
    }
    if (!contactNumber) {
      setFormError('Contact number is required.')
      return
    }
    if (!identification) {
      setFormError('Identification (ID) is required.')
      return
    }

    setSubmitting(true)

    try {
      const response = await axiosInstance.post('/inspections', {
        fullName,
        contactNumber,
        identification,
        notes: form.notes.trim(),
      })

      setInspection(response.data?.inspection || null)
      setInspectionSubmitted(true)
      setIsFormOpen(false)
      setNotice(
        response.data?.message ||
          'Inspection form submitted successfully! You now have access to the gated bidding room.'
      )
      setReloadKey((key) => key + 1)
    } catch (error) {
      console.error('Inspection submit error:', error)
      setFormError(getApiErrorMessage(error, 'Inspection form could not be submitted. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  const inspectionRoom = rooms.find((room) => room.key === 'inspection')

  return (
    <>
      <PageBanner title="Bidding Marketplace" />

      <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.65fr_1fr]">
          {/* Rooms */}
          <section className="rounded border border-gray-300 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-gray-950">Bidding Rooms</h2>
              {!loading && !loadError && (
                <span className="text-xs text-gray-500">
                  {rooms.reduce((sum, room) => sum + (Number(room.items) || 0), 0)} live items total
                </span>
              )}
            </div>

            {notice && (
              <p className="mt-4 flex items-start gap-2 rounded border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                <i className="ri-checkbox-circle-line mt-0.5" aria-hidden="true" />
                <span>{notice}</span>
              </p>
            )}

            {loading ? (
              <div className="mt-5 space-y-4">
                {Array.from({ length: 2 }).map((_, index) => (
                  <div
                    key={`room-skeleton-${index}`}
                    className="h-20 animate-pulse rounded bg-[#F6F6F6]"
                  />
                ))}
              </div>
            ) : loadError ? (
              <div className="mt-5 rounded border border-red-200 bg-red-50 px-4 py-6 text-center">
                <p className="text-sm text-red-700">{loadError}</p>
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  className="mt-3 rounded bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-sm"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {rooms.map((room) => {
                  const locked = !room.accessible
                  return (
                    <div
                      key={room.key}
                      className="flex flex-col gap-4 rounded bg-[#F6F6F6] px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-gray-950">{room.title}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          Items: {loading ? '…' : room.items}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAccessRoom(room)}
                        className={`inline-flex shrink-0 items-center justify-center gap-3 rounded px-6 py-2.5 text-sm font-semibold transition ${
                          locked
                            ? 'bg-[#FBEBA0] px-8 text-gray-500 hover:bg-[#f7e08a]'
                            : 'bg-[#F7CF21] text-gray-950 hover:bg-yellow-400'
                        }`}
                      >
                        {locked ? 'Locked' : 'Accessible'}
                        <i
                          className={locked ? 'ri-lock-line' : 'ri-arrow-right-line'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Sidebar cards */}
          <div className="space-y-6">
            <section className="rounded border border-gray-300 bg-white p-5">
              <h2 className="text-lg font-semibold text-gray-950">Your Status</h2>
              <p className="mt-3 text-sm text-gray-500">Inspection form progress:</p>
              <p
                className={`mt-1 text-sm font-medium ${
                  inspectionSubmitted ? 'text-emerald-600' : 'text-gray-700'
                }`}
              >
                {loading
                  ? 'Checking...'
                  : inspectionSubmitted
                    ? 'Form submitted'
                    : 'Form not submitted'}
              </p>
              <p className="mt-3 text-sm leading-6 text-gray-500">
                <span className="font-semibold text-red-600">Note </span>
                Only users who submit the form will gain access to Room 2.
              </p>
              {inspectionSubmitted && inspection && (
                <p className="mt-3 rounded bg-emerald-50 px-3 py-2 text-xs leading-5 text-emerald-700">
                  Submitted by {inspection.fullName} · {inspection.contactNumber}
                </p>
              )}
              <button
                type="button"
                onClick={openInspectionForm}
                className="mt-5 w-full rounded bg-gray-950 px-4 py-3 text-sm font-semibold text-[#F7CF21] transition hover:bg-gray-800"
              >
                {inspectionSubmitted
                  ? 'Update Inspection Form'
                  : customer
                    ? 'View Inspection Form'
                    : 'Sign In to Submit Form'}
              </button>
              {inspectionRoom && !inspectionRoom.accessible && customer && (
                <p className="mt-3 text-xs leading-5 text-gray-500">
                  Submit the form to unlock “{inspectionRoom.title}”.
                </p>
              )}
            </section>

            <section className="rounded border border-gray-300 bg-white p-5">
              <h2 className="text-lg font-semibold text-gray-950">Guidelines</h2>
              <ul className="mt-4 space-y-4 text-sm leading-6 text-gray-500">
                <li className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-[#F7CF21] text-[10px] text-gray-950">
                    <i className="ri-check-line" aria-hidden="true" />
                  </span>
                  Only verified users can enter gated bidding rooms.
                </li>
                <li className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-[#F7CF21] text-[10px] text-gray-950">
                    <i className="ri-check-line" aria-hidden="true" />
                  </span>
                  Please provide accurate information in the inspection form.
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>

      {/* Inspection form modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="inspection-form-title"
            className="relative w-full max-w-xl rounded bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              disabled={submitting}
              aria-label="Close inspection form"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#F7CF21] text-gray-950 transition hover:bg-[#F7CF21] disabled:opacity-50"
            >
              <i className="ri-close-line text-xl" aria-hidden="true" />
            </button>

            <h2
              id="inspection-form-title"
              className="text-center text-2xl font-semibold text-gray-950"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Inspection Form
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-center text-xs leading-5 text-gray-500">
              Please complete the form — after submission you will gain access to the gated bidding room.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label htmlFor="inspection-name" className="mb-2 block text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <input
                  id="inspection-name"
                  value={form.fullName}
                  onChange={handleChange('fullName')}
                  disabled={submitting}
                  placeholder="Enter your full name"
                  className={inputClass}
                  maxLength={120}
                />
              </div>

              <div>
                <label htmlFor="inspection-contact" className="mb-2 block text-sm font-medium text-gray-700">
                  Contact Number
                </label>
                <input
                  id="inspection-contact"
                  value={form.contactNumber}
                  onChange={handleChange('contactNumber')}
                  disabled={submitting}
                  placeholder="Enter your contact number"
                  className={inputClass}
                  maxLength={40}
                />
              </div>

              <div>
                <label htmlFor="inspection-id" className="mb-2 block text-sm font-medium text-gray-700">
                  Identification (ID)
                </label>
                <input
                  id="inspection-id"
                  value={form.identification}
                  onChange={handleChange('identification')}
                  disabled={submitting}
                  placeholder="CNIC / ID / Passport number"
                  className={inputClass}
                  maxLength={120}
                />
              </div>

              <div>
                <label htmlFor="inspection-notes" className="mb-2 block text-sm font-medium text-gray-700">
                  Notes (optional)
                </label>
                <textarea
                  id="inspection-notes"
                  rows={3}
                  value={form.notes}
                  onChange={handleChange('notes')}
                  disabled={submitting}
                  placeholder="Anything else we should know?"
                  maxLength={1000}
                  className="w-full resize-none rounded border border-transparent bg-[#F6F6F6] px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30"
                />
              </div>

              {formError && (
                <p className="flex items-start gap-2 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
                  {formError}
                </p>
              )}

              <div className="flex flex-col gap-4 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  disabled={submitting}
                  className="inline-flex flex-1 items-center justify-center gap-3 rounded border border-gray-950 bg-white px-6 py-3 text-sm font-semibold text-gray-950 transition hover:bg-gray-50 disabled:opacity-60"
                >
                  Cancel
                  <i className="ri-arrow-right-line" aria-hidden="true" />
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex flex-1 items-center justify-center gap-3 rounded bg-[#F7CF21] px-6 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit
                      <i className="ri-arrow-right-line" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default BiddingMarketplace
