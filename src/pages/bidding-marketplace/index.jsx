import { useEffect, useState } from 'react'
import PageBanner from '../../components/page-banner'

const inputClass =
  'h-12 w-full rounded border border-transparent bg-[#F6F6F6] px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30'

function BiddingMarketplace() {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  useEffect(() => {
    if (!isFormOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsFormOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isFormOpen])

  const handleSubmit = (event) => {
    event.preventDefault()
    setIsSubmitted(true)
    setIsFormOpen(false)
  }

  return (
    <>
      <PageBanner title="Bidding Marketplace" />

      <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.65fr_1fr]">
          {/* Rooms */}
          <section className="rounded border border-gray-300 bg-white p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-gray-950">Bidding Rooms</h2>

            <div className="mt-5 space-y-4">
              <div className="flex flex-col gap-4 rounded bg-[#F6F6F6] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-950">Bidding Rooms 1 - Public</p>
                  <p className="mt-1 text-xs text-gray-500">Items: 120</p>
                </div>
                <button
                  type="button"
                  className="inline-flex shrink-0 items-center justify-center gap-3 rounded bg-[#F7CF21] px-6 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
                >
                  Accessible
                  <i className="ri-arrow-right-line" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col gap-4 rounded bg-[#F6F6F6] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-950">Bidding Rooms 2 - Inspection Required</p>
                  <p className="mt-1 text-xs text-gray-500">Items: 20</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(true)}
                  className="inline-flex shrink-0 items-center justify-center gap-3 rounded bg-[#FBEBA0] px-8 py-2.5 text-sm font-semibold text-gray-500 transition hover:bg-[#f7e08a]"
                >
                  Locked
                  <i className="ri-arrow-right-line" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>

          {/* Sidebar cards */}
          <div className="space-y-6">
            <section className="rounded border border-gray-300 bg-white p-5">
              <h2 className="text-lg font-semibold text-gray-950">Your Status</h2>
              <p className="mt-3 text-sm text-gray-500">Inspection form progress:</p>
              <p className={`mt-1 text-sm font-medium ${isSubmitted ? 'text-emerald-600' : 'text-gray-700'}`}>
                {isSubmitted ? 'Form submitted' : 'Form not submitted'}
              </p>
              <p className="mt-3 text-sm leading-6 text-gray-500">
                <span className="font-semibold text-red-600">Note </span>
                Only users who submit the form will gain access to Room 2.
              </p>
              <button
                type="button"
                onClick={() => setIsFormOpen(true)}
                className="mt-5 w-full rounded bg-gray-950 px-4 py-3 text-sm font-semibold text-[#F7CF21] transition hover:bg-gray-800"
              >
                View Inspection Form
              </button>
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
              aria-label="Close inspection form"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#F7CF21] text-gray-950 transition hover:bg-[#F7CF21]"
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
                <input id="inspection-name" placeholder="" className={inputClass} />
              </div>

              <div>
                <label htmlFor="inspection-contact" className="mb-2 block text-sm font-medium text-gray-700">
                  Contact Number
                </label>
                <input id="inspection-contact" placeholder="" className={inputClass} />
              </div>

              <div>
                <label htmlFor="inspection-id" className="mb-2 block text-sm font-medium text-gray-700">
                  Identification (ID)
                </label>
                <input id="inspection-id" placeholder="" className={inputClass} />
              </div>

              <div>
                <label htmlFor="inspection-notes" className="mb-2 block text-sm font-medium text-gray-700">
                  Notes (optional)
                </label>
                <textarea
                  id="inspection-notes"
                  rows={3}
                  placeholder=""
                  className="w-full resize-none rounded border border-transparent bg-[#F6F6F6] px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30"
                />
              </div>

              <div className="flex flex-col gap-4 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="inline-flex flex-1 items-center justify-center gap-3 rounded border border-gray-950 bg-white px-6 py-3 text-sm font-semibold text-gray-950 transition hover:bg-gray-50"
                >
                  Cancel
                  <i className="ri-arrow-right-line" aria-hidden="true" />
                </button>
                <button
                  type="submit"
                  className="inline-flex flex-1 items-center justify-center gap-3 rounded bg-[#F7CF21] px-6 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
                >
                  Submit
                  <i className="ri-arrow-right-line" aria-hidden="true" />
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
