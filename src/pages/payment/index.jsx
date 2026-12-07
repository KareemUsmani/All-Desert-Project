import { useEffect, useState } from 'react'
import PageBanner from '../../components/page-banner'
import AccountSidebar from '../../components/account-sidebar'
import EmptyState from '../../components/empty-state'

const getBrand = (number) => {
  if (number.startsWith('4')) return 'Visa'
  if (number.startsWith('5')) return 'Master Card'
  return 'Card'
}

function Payment() {
  const [cards, setCards] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState({ number: '', expiry: '', cvv: '' })

  useEffect(() => {
    if (!isModalOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsModalOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isModalOpen])

  const handleAddCard = (event) => {
    event.preventDefault()
    const digits = form.number.replace(/\D/g, '')
    if (!digits) return
    setCards((current) => [
      ...current,
      {
        id: Date.now(),
        brand: getBrand(digits),
        last4: digits.slice(-4).padStart(4, '•'),
        balance: '0.00',
      },
    ])
    setForm({ number: '', expiry: '', cvv: '' })
    setIsModalOpen(false)
  }

  return (
    <>
      <PageBanner title="My Payment Options" />

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <AccountSidebar />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-gray-950">My Payment Options</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="text-sm font-medium text-gray-900 transition hover:text-orange-500"
              >
                Add New Card
              </button>
            </div>

            <div className="mt-4 rounded border border-gray-300 bg-white">
              {cards.length === 0 ? (
                <EmptyState variant="cards" title="No Cards Saved" />
              ) : (
                <ul className="space-y-4 p-5">
                  {cards.map((card) => (
                    <li
                      key={card.id}
                      className="flex items-center gap-4 rounded bg-[#F6F6F6] px-5 py-4"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[9px] font-extrabold tracking-tight text-gray-700 shadow-sm">
                        {card.brand === 'Master Card' ? 'MC' : card.brand.toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-gray-900">{card.brand}</p>
                        <p className="text-xs tracking-[0.2em] text-gray-500">**** **** **** {card.last4}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          Balance <span className="font-semibold text-gray-900">${card.balance}</span>
                        </p>
                      </div>
                      <span className="h-5 w-5 shrink-0 rounded-full border border-gray-300 bg-white" aria-hidden="true" />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add card modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-card-title"
            className="relative w-full max-w-lg rounded bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              aria-label="Close add card form"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#F7CF21] text-gray-950 transition hover:bg-[#F7CF21]"
            >
              <i className="ri-close-line text-xl" aria-hidden="true" />
            </button>

            <h2 id="add-card-title" className="sr-only">
              Add card
            </h2>

            <form onSubmit={handleAddCard} className="mt-4 space-y-5">
              <div>
                <label htmlFor="card-number" className="mb-2 block text-sm font-medium text-gray-700">
                  Card Number
                </label>
                <input
                  id="card-number"
                  value={form.number}
                  onChange={(event) => setForm((current) => ({ ...current, number: event.target.value }))}
                  inputMode="numeric"
                  placeholder="1234567899"
                  className="h-12 w-full rounded border border-transparent bg-[#F6F6F6] px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="card-expiry" className="mb-2 block text-sm font-medium text-gray-700">
                    Expire no.
                  </label>
                  <input
                    id="card-expiry"
                    value={form.expiry}
                    onChange={(event) => setForm((current) => ({ ...current, expiry: event.target.value }))}
                    placeholder="1234567899"
                    className="h-12 w-full rounded border border-transparent bg-[#F6F6F6] px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30"
                  />
                </div>
                <div>
                  <label htmlFor="card-cvv" className="mb-2 block text-sm font-medium text-gray-700">
                    CVV
                  </label>
                  <input
                    id="card-cvv"
                    value={form.cvv}
                    onChange={(event) => setForm((current) => ({ ...current, cvv: event.target.value }))}
                    inputMode="numeric"
                    placeholder="1234567899"
                    className="h-12 w-full rounded border border-transparent bg-[#F6F6F6] px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-3 rounded bg-[#F7CF21] px-4 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
              >
                Add Card
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default Payment
