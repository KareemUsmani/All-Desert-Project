import { useState } from 'react'
import PageBanner from '../../components/page-banner'

const inputClass =
  'h-12 w-full rounded border border-transparent bg-[#F6F6F6] px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30'

function Setting() {
  const [offers, setOffers] = useState(true)

  return (
    <>
      <PageBanner title="Settings" />

      <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl">
          <form onSubmit={(event) => event.preventDefault()} className="space-y-5">
            <div>
              <label htmlFor="new-password" className="mb-2 block text-sm font-medium text-gray-700">
                New Password
              </label>
              <input id="new-password" type="password" placeholder="Your First Name" className={inputClass} />
            </div>

            <div>
              <label htmlFor="confirm-password" className="mb-2 block text-sm font-medium text-gray-700">
                Confirm New Password
              </label>
              <input id="confirm-password" type="password" placeholder="Your First Name" className={inputClass} />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-3 rounded bg-[#F7CF21] px-7 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
            >
              Create Password
              <i className="ri-arrow-right-line" aria-hidden="true" />
            </button>
          </form>

          <div className="mt-16 flex items-center gap-4">
            <p className="text-sm font-semibold text-gray-900">Special communications &amp; offers</p>
            <button
              type="button"
              role="switch"
              aria-checked={offers}
              aria-label="Toggle special communications and offers"
              onClick={() => setOffers((value) => !value)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                offers ? 'bg-gray-950' : 'bg-gray-300'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-[#F7CF21] transition-transform ${
                  offers ? 'translate-x-6' : 'translate-x-1 bg-white'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default Setting
