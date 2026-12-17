import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import MarketplaceBanner from '../../components/marketplace-banner'
import ContactSection from '../../components/contact-section'
import ProductCard from '../../components/product-card'
import axiosInstance from '../../utils/axiosInstance'
import { resolveImageUrl } from '../../utils/productUtils'
import { formatTimeLeft, getApiErrorMessage } from '../../utils/biddingUtils'

const roomFilters = [
  { key: 'all', label: 'All Rooms' },
  { key: 'public', label: 'Public Room' },
  { key: 'inspection', label: 'Inspection Room' },
]

function BiddingPlace() {
  const [searchParams, setSearchParams] = useSearchParams()
  const roomParam = searchParams.get('room') || 'all'
  const searchParam = searchParams.get('search') || ''

  const [searchInput, setSearchInput] = useState(searchParam)
  const [auctions, setAuctions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [requiresInspection, setRequiresInspection] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    setSearchInput(searchParam)
  }, [searchParam])

  useEffect(() => {
    let active = true

    async function loadAuctions() {
      setLoading(true)
      setError('')
      setRequiresInspection(false)

      try {
        const params = {}
        if (roomParam === 'public' || roomParam === 'inspection') params.room = roomParam
        if (searchParam.trim()) params.search = searchParam.trim()

        const response = await axiosInstance.get('/auctions', { params })
        if (!active) return

        if (response.data?.success === false) {
          throw new Error(response.data?.message || 'Auctions could not be loaded.')
        }

        setAuctions(response.data?.auctions || [])
      } catch (err) {
        if (!active) return
        console.error('Bidding auctions API error:', err)
        setAuctions([])
        setRequiresInspection(Boolean(err.response?.data?.requiresInspection))
        setError(getApiErrorMessage(err, 'Live auctions could not be loaded right now. Please try again.'))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadAuctions()

    return () => {
      active = false
    }
  }, [roomParam, searchParam, reloadKey])

  const selectRoom = (roomKey) => {
    const next = new URLSearchParams(searchParams)
    if (roomKey === 'all') next.delete('room')
    else next.set('room', roomKey)
    setSearchParams(next)
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const next = new URLSearchParams(searchParams)
    const term = searchInput.trim()
    if (term) next.set('search', term)
    else next.delete('search')
    setSearchParams(next)
  }

  const clearSearch = () => {
    setSearchInput('')
    const next = new URLSearchParams(searchParams)
    next.delete('search')
    setSearchParams(next)
  }

  const groupedSections = useMemo(() => {
    const groups = new Map()
    auctions.forEach((auction) => {
      const title = auction.product?.category?.name || 'Other Appliances'
      if (!groups.has(title)) groups.set(title, [])
      groups.get(title).push(auction)
    })
    return Array.from(groups.entries()).map(([title, items]) => ({ title, items }))
  }, [auctions])

  return (
    <main>
      <MarketplaceBanner />

      <section className="bg-white px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <header className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-950 sm:text-4xl">
              Bidding Place
            </h1>
            <p className="mt-5 text-sm text-gray-700 sm:text-base">
              Come visit our store at{' '}
              <a
                href="https://maps.google.com/?q=67-710+Ramon+Road,+Cathedral+City,+CA"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                67-710 Ramon Road, Cathedral City, CA
              </a>
            </p>
            <p className="mx-auto mt-4 max-w-5xl text-xs leading-5 text-gray-700 sm:text-sm">
              Bid on quality used / reconditioned appliances from our live auction rooms.
              Check back regularly to see our newest inventory. Looking for something specific?
              Give us a call and we can help!
            </p>
            <a
              href="tel:+923338185347"
              className="mt-5 inline-flex items-center gap-2 rounded bg-[#F7CF21] px-5 py-2 text-sm font-semibold text-black transition-colors hover:bg-yellow-400"
            >
              Call Us <i aria-hidden="true" className="fa-solid fa-arrow-right-long"></i>
            </a>
          </header>

          <div className="mx-auto mb-8 flex max-w-3xl flex-col gap-4">
            <form onSubmit={handleSearchSubmit} className="flex w-full">
              <label htmlFor="bidding-place-search" className="sr-only">
                Search live auctions
              </label>
              <input
                id="bidding-place-search"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search live auctions by product name..."
                className="h-11 w-full rounded-l-md border border-gray-300 px-4 text-sm outline-none focus:border-yellow-500"
              />
              <button
                type="submit"
                className="flex h-11 shrink-0 items-center gap-2 rounded-r-md bg-[#F7CF21] px-4 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
              >
                <i aria-hidden="true" className="fa-solid fa-magnifying-glass"></i>
                Search
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {roomFilters.map((filter) => {
                const active = roomParam === filter.key
                return (
                  <button
                    key={filter.key}
                    type="button"
                    onClick={() => selectRoom(filter.key)}
                    aria-pressed={active}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-[#F7CF21] bg-[#F7CF21] text-gray-950'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-[#F7CF21]'
                    }`}
                  >
                    {filter.label}
                  </button>
                )
              })}
              {(roomParam !== 'all' || searchParam) && (
                <Link
                  to="/bidding-place"
                  className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-600 transition hover:border-gray-400"
                >
                  Reset Filters
                </Link>
              )}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={`auction-skeleton-${index}`}
                  className="animate-pulse overflow-hidden rounded-2xl border border-gray-200 bg-white"
                >
                  <div className="aspect-[3/2] bg-gray-100" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-3/4 rounded bg-gray-100" />
                    <div className="h-16 rounded bg-gray-100" />
                    <div className="h-4 w-1/2 rounded bg-gray-100" />
                    <div className="h-11 rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : requiresInspection ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-[#F7CF21] bg-[#FFF9DE]/60 px-6 py-12 text-center">
              <i className="ri-lock-2-line text-4xl text-gray-900" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-bold text-gray-950">
                Inspection Required
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-700">
                {error || 'Complete the inspection form to access the gated bidding room.'}
              </p>
              <Link
                to="/bidding-marketplace"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-5 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
              >
                Go to Bidding Rooms
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </div>
          ) : error ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-red-50 px-5 py-8 text-center">
              <i className="ri-error-warning-line text-3xl text-red-500" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-red-700 shadow-sm transition hover:bg-red-100"
              >
                <i className="ri-refresh-line" aria-hidden="true" />
                Try Again
              </button>
            </div>
          ) : auctions.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
              <i className="ri-hammer-line text-4xl text-gray-300" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-bold text-gray-950">
                No live auctions found
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">
                {searchParam || roomParam !== 'all'
                  ? 'No live auctions match your current filters. Try clearing them or check back soon.'
                  : 'New appliance auctions will appear here as soon as they go live. Check back soon!'}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {(searchParam || roomParam !== 'all') && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 transition hover:border-gray-400"
                  >
                    Clear Search
                  </button>
                )}
                <Link
                  to="/market-place"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-5 py-2 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
                >
                  Browse Marketplace
                  <i className="ri-arrow-right-line" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-10">
              {groupedSections.map((section) => (
                <section key={section.title}>
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-2xl font-bold text-gray-950 sm:text-3xl">
                      {section.title}
                    </h2>
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                      {section.items.length} live {section.items.length === 1 ? 'auction' : 'auctions'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                    {section.items.map((auction) => (
                      <ProductCard
                        key={auction._id}
                        id={auction._id}
                        name={auction.product?.name || 'Auction Item'}
                        image={resolveImageUrl(auction.product?.image)}
                        imageAlt={auction.product?.name || 'Auction item'}
                        currentBid={Number(auction.currentBid) || 0}
                        buyNowPrice={Number(auction.buyNowPrice) || 0}
                        timeLeft={formatTimeLeft(auction.endsAt)}
                        bids={Number(auction.bidCount) || 0}
                        detailTo={`/bidding-place-details?auction=${auction._id}`}
                        buttonText="Submit A Bid"
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </section>

      <ContactSection />
    </main>
  )
}

export default BiddingPlace
