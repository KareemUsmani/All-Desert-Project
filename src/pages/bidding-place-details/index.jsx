import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import MarketplaceBanner from '../../components/marketplace-banner'
import ProductCard from '../../components/product-card'
import axiosInstance from '../../utils/axiosInstance'
import { formatPrice, resolveImageUrl } from '../../utils/productUtils'
import {
  formatDateTime,
  formatTimeLeft,
  getApiErrorMessage,
  getCustomerSession,
} from '../../utils/biddingUtils'

const paymentLabel = (method) =>
  method === 'card' ? 'Card on Delivery' : 'Cash on Delivery'

const buildAddressString = (address) => {
  const parts = [
    address.line1,
    address.line2,
    address.city,
    address.state,
    address.postalCode,
  ].filter(Boolean)
  return `${address.fullName} (${address.phone}) — ${parts.join(', ')}`
}

function BiddingPlaceDetails() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const auctionId = searchParams.get('auction') || ''
  const searchTerm = searchParams.get('search') || ''

  const customer = getCustomerSession()
  const bidInputRef = useRef(null)

  const [auction, setAuction] = useState(null)
  const [bids, setBids] = useState([])
  const [similar, setSimilar] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [requiresInspection, setRequiresInspection] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [activeImage, setActiveImage] = useState(0)
  const [searchInput, setSearchInput] = useState(searchTerm)

  const [bidAmount, setBidAmount] = useState('')
  const [bidSubmitting, setBidSubmitting] = useState(false)
  const [bidError, setBidError] = useState('')
  const [bidNotice, setBidNotice] = useState('')

  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [addresses, setAddresses] = useState([])
  const [addressesLoading, setAddressesLoading] = useState(false)
  const [addressesError, setAddressesError] = useState('')
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [purchaseSubmitting, setPurchaseSubmitting] = useState(false)
  const [purchaseError, setPurchaseError] = useState('')
  const [placedOrder, setPlacedOrder] = useState(null)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    setSearchInput(searchTerm)
  }, [searchTerm])

  useEffect(() => {
    let active = true

    async function loadAuction() {
      setLoading(true)
      setError('')
      setRequiresInspection(false)
      setBidError('')
      setBidNotice('')

      if (!auctionId) {
        setAuction(null)
        setBids([])
        setSimilar([])
        setLoading(false)
        return
      }

      try {
        const response = await axiosInstance.get(`/auctions/${auctionId}`)
        if (!active) return

        if (response.data?.success === false) {
          throw new Error(response.data?.message || 'Auction details could not be loaded.')
        }

        setAuction(response.data?.auction || null)
        setBids(response.data?.bids || [])
        setSimilar(response.data?.similar || [])
        setActiveImage(0)
      } catch (err) {
        if (!active) return
        console.error('Auction details API error:', err)
        setAuction(null)
        setBids([])
        setSimilar([])
        setRequiresInspection(Boolean(err.response?.data?.requiresInspection))
        setError(
          getApiErrorMessage(err, 'Auction details could not be loaded right now. Please try again.')
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    loadAuction()

    return () => {
      active = false
    }
  }, [auctionId, reloadKey])

  // Live refresh while the auction is running.
  useEffect(() => {
    if (!auction || auction.status !== 'live' || !auctionId) return undefined

    const timer = window.setInterval(async () => {
      try {
        const response = await axiosInstance.get(`/auctions/${auctionId}`)
        if (response.data?.auction) {
          setAuction(response.data.auction)
          setBids(response.data?.bids || [])
          setSimilar(response.data?.similar || [])
        }
      } catch (refreshError) {
        // Silent refresh: ignore temporary network errors.
      }
    }, 15000)

    return () => window.clearInterval(timer)
  }, [auction?.status, auctionId])

  useEffect(() => {
    if (!purchaseOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !purchaseSubmitting) setPurchaseOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [purchaseOpen, purchaseSubmitting])

  const product = auction?.product || null
  const categoryName = product?.category?.name || ''
  const images = useMemo(() => {
    const src = resolveImageUrl(product?.image)
    return src ? [src] : []
  }, [product?.image])

  const currentBid = Number(auction?.currentBid) || 0
  const startingBid = Number(auction?.startingBid) || 0
  const buyNowPrice = Number(auction?.buyNowPrice) || 0
  const minIncrement = Number(auction?.minIncrement) || 0
  const endTime = new Date(auction?.endsAt || 0).getTime()
  const isLive = Boolean(auction) && auction.status === 'live' && endTime > now
  const minBid = auction?.bidCount > 0 ? currentBid + minIncrement : startingBid

  const viewerId = customer?.userId || null
  const highestBidderId = auction?.highestBidder?._id || auction?.highestBidder || null
  const winnerId = auction?.winner?._id || auction?.winner || null
  const isHighestBidder = Boolean(
    viewerId && highestBidderId && String(viewerId) === String(highestBidderId)
  )
  const isWinner = Boolean(viewerId && winnerId && String(viewerId) === String(winnerId))
  const winnerClaimPrice = currentBid
  const purchasePrice = auction?.status === 'ended' ? winnerClaimPrice : buyNowPrice

  const moveGallery = (direction) => {
    if (images.length < 2) return
    setActiveImage((current) => (current + direction + images.length) % images.length)
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const term = searchInput.trim()
    navigate(term ? `/bidding-place?search=${encodeURIComponent(term)}` : '/bidding-place')
  }

  const handleBidSubmit = async (event) => {
    event.preventDefault()
    setBidError('')
    setBidNotice('')

    const amount = Number(bidAmount)

    if (!Number.isFinite(amount) || amount <= 0) {
      setBidError('Please enter a valid bid amount.')
      return
    }

    if (amount < minBid) {
      setBidError(`Bid must be at least $${formatPrice(minBid)}.`)
      return
    }

    setBidSubmitting(true)

    try {
      const response = await axiosInstance.post(`/auctions/${auctionId}/bid`, { amount })
      if (response.data?.auction) setAuction(response.data.auction)
      if (response.data?.bid) {
        setBids((current) => [response.data.bid, ...current])
      }
      setBidAmount('')
      setBidNotice(response.data?.message || 'Bid placed successfully! You are now the highest bidder.')
    } catch (err) {
      console.error('Place bid error:', err)
      if (err.response?.data?.requiresInspection) {
        setRequiresInspection(true)
        setError(
          err.response?.data?.message ||
          'Complete the inspection form to access this gated bidding room.'
        )
      } else if (err.response?.status === 401) {
        setBidError('Your session has expired. Please sign in again to place a bid.')
      } else {
        setBidError(getApiErrorMessage(err, 'Your bid could not be placed. Please try again.'))
      }
    } finally {
      setBidSubmitting(false)
    }
  }

  const openPurchase = async () => {
    setPurchaseOpen(true)
    setPurchaseError('')
    setPlacedOrder(null)
    setAddressesError('')
    setAddresses([])
    setSelectedAddressId('')
    setPaymentMethod('cod')
    setAddressesLoading(true)

    let stored = {}
    try {
      stored = JSON.parse(localStorage.getItem('user') || '{}')
    } catch {
      stored = {}
    }
    setContactPhone(stored.contact || '')

    try {
      const response = await axiosInstance.get('/addresses')
      const list = response.data?.addresses || []
      setAddresses(list)

      const preferred = list.find((address) => address.isDefault) || list[0]
      setSelectedAddressId(preferred?._id || '')

      if (preferred?.phone) {
        setContactPhone(preferred.phone)
      } else {
        try {
          const profileResponse = await axiosInstance.get('/auth/profile')
          const user = profileResponse.data?.user
          if (user?.contact) setContactPhone(user.contact)
          if (user?.username) {
            setContactPhone((current) => current || user.contact || '')
          }
        } catch (profileError) {
          // Profile is optional for prefill.
        }
      }
    } catch (err) {
      console.error('Saved addresses API error:', err)
      setAddressesError(getApiErrorMessage(err, 'Saved addresses could not be loaded.'))
    } finally {
      setAddressesLoading(false)
    }
  }

  const handlePurchaseSubmit = async (event) => {
    event.preventDefault()
    setPurchaseError('')

    const selectedAddress = addresses.find((address) => address._id === selectedAddressId)

    if (!selectedAddress) {
      setPurchaseError('Please select a saved shipping address.')
      return
    }

    if (!contactPhone.trim()) {
      setPurchaseError('Contact phone number is required.')
      return
    }

    setPurchaseSubmitting(true)

    try {
      const response = await axiosInstance.post(`/auctions/${auctionId}/buy-now`, {
        shippingAddress: buildAddressString(selectedAddress),
        contactPhone: contactPhone.trim(),
        paymentMethod,
      })

      if (response.data?.auction) setAuction(response.data.auction)
      setPlacedOrder(response.data?.order || null)
      setBidNotice(response.data?.message || 'Purchase completed! Your order has been placed.')
    } catch (err) {
      console.error('Buy now error:', err)
      if (err.response?.data?.requiresInspection) {
        setPurchaseOpen(false)
        setRequiresInspection(true)
        setError(
          err.response?.data?.message ||
          'Complete the inspection form to access this gated bidding room.'
        )
      } else {
        setPurchaseError(getApiErrorMessage(err, 'Purchase could not be completed. Please try again.'))
      }
    } finally {
      setPurchaseSubmitting(false)
    }
  }

  if (loading) {
    return (
      <main>
        <MarketplaceBanner />
        <section className="bg-white px-4 py-8 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto mb-6 flex max-w-3xl">
              <div className="h-11 w-full animate-pulse rounded bg-gray-100" />
            </div>
            <div className="grid gap-6 md:grid-cols-[minmax(0,1.45fr)_minmax(300px,.9fr)]">
              <div className="aspect-[4/3] animate-pulse rounded-lg bg-gray-100" />
              <div className="space-y-4">
                <div className="h-8 w-4/5 animate-pulse rounded bg-gray-100" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" />
                <div className="h-24 animate-pulse rounded-xl bg-gray-100" />
                <div className="h-11 animate-pulse rounded bg-gray-100" />
                <div className="h-32 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
          </div>
        </section>
      </main>
    )
  }

  if (requiresInspection) {
    return (
      <main>
        <MarketplaceBanner />
        <section className="bg-white px-4 py-16 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-xl rounded-2xl border border-[#F7CF21] bg-[#FFF9DE]/60 px-6 py-12 text-center">
            <i className="ri-lock-2-line text-4xl text-gray-900" aria-hidden="true" />
            <h1 className="mt-3 text-xl font-bold text-gray-950">Inspection Required</h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-700">
              {error || 'Complete the inspection form to access this gated bidding room.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/bidding-marketplace"
                className="inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-5 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
              >
                Go to Bidding Rooms
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
              <Link
                to="/bidding-place"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-gray-400"
              >
                Public Auctions
              </Link>
            </div>
          </div>
        </section>
      </main>
    )
  }

  if (!auctionId || error || !auction) {
    return (
      <main>
        <MarketplaceBanner />
        <section className="bg-white px-4 py-16 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm">
            <i className="ri-hammer-line text-4xl text-gray-300" aria-hidden="true" />
            <h1 className="mt-3 text-xl font-bold text-gray-950">
              {error ? 'Auction Unavailable' : 'No Auction Selected'}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">
              {error ||
                'Please choose a live auction from the Bidding Place to view its details.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {error && (
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-gray-400"
                >
                  <i className="ri-refresh-line" aria-hidden="true" />
                  Try Again
                </button>
              )}
              <Link
                to="/bidding-place"
                className="inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-5 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
              >
                Back to Bidding Place
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
    )
  }

  const statusLabel =
    auction.status === 'sold'
      ? 'Sold'
      : auction.status === 'live' && isLive
        ? `Ends in ${formatTimeLeft(auction.endsAt, now)}`
        : 'Auction ended'

  return (
    <main>
      <MarketplaceBanner />
      <section className="bg-white px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <form onSubmit={handleSearchSubmit} className="mx-auto mb-6 flex max-w-3xl">
            <label htmlFor="bidding-search" className="sr-only">
              Search bidding products
            </label>
            <input
              id="bidding-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search live auctions..."
              className="h-11 w-full rounded-l-md border border-gray-300 px-4 text-sm outline-none focus:border-yellow-500"
            />
            <button
              type="submit"
              aria-label="Search auctions"
              className="flex h-11 w-12 items-center justify-center rounded-r-md border border-l-0 border-gray-300 bg-[#F7CF21]"
            >
              <i aria-hidden="true" className="fa-solid fa-magnifying-glass"></i>
            </button>
          </form>

          <Link
            to="/bidding-place"
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-gray-950"
          >
            <i aria-hidden="true" className="fa-solid fa-arrow-left"></i>
            Back to Bidding Place
          </Link>

          <div className="grid gap-6 md:grid-cols-[minmax(0,1.45fr)_minmax(300px,.9fr)]">
            <div>
              {images.length > 0 ? (
                <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 sm:grid-cols-[76px_minmax(0,1fr)]">
                  <div className="flex flex-col gap-2">
                    {images.map((image, index) => (
                      <button
                        key={`${image}-${index}`}
                        type="button"
                        onClick={() => setActiveImage(index)}
                        className={`aspect-square overflow-hidden rounded-lg border-2 bg-gray-100 ${activeImage === index ? 'border-[#F7CF21]' : 'border-transparent'
                          }`}
                        aria-label={`View product image ${index + 1}`}
                      >
                        <img src={image} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>

                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-gray-100">
                    <img
                      src={images[activeImage] || images[0]}
                      alt={product?.name || 'Auction product'}
                      className="h-full w-full object-cover"
                    />
                    {images.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => moveGallery(-1)}
                          aria-label="Previous product image"
                          className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#F7CF21] text-gray-950 shadow"
                        >
                          <i aria-hidden="true" className="fa-solid fa-chevron-left"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => moveGallery(1)}
                          aria-label="Next product image"
                          className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#F7CF21] text-gray-950 shadow"
                        >
                          <i aria-hidden="true" className="fa-solid fa-chevron-right"></i>
                        </button>
                      </>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-gray-900 shadow-sm backdrop-blur">
                      {auction.room === 'inspection' ? 'Inspection Room' : 'Public Room'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-300">
                  <i className="ri-image-line text-5xl" aria-hidden="true" />
                </div>
              )}

              <p className="mt-5 whitespace-pre-line text-sm leading-6 text-gray-600">
                {product?.description || 'No description provided for this item.'}
              </p>
            </div>

            <div className="flex flex-col">
              <h1 className="text-xl font-bold leading-tight text-gray-950 sm:text-2xl">
                {product?.name || 'Auction Item'}
              </h1>
              <p className="mt-2 text-xs text-gray-500">
                {categoryName || 'Appliance'}{' '}
                <span className="mx-1">|</span>{' '}
                {auction.bidCount} {auction.bidCount === 1 ? 'bid' : 'bids'}
                <span className="mx-1">|</span>
                {auction.room === 'inspection' ? 'Inspection Verified' : 'Public Auction'}
              </p>

              <div className="mt-4">
                <p className="text-xs text-gray-500">
                  Starting Bid ${formatPrice(startingBid)}
                </p>
                <p className="mt-1 text-2xl font-bold text-gray-950">
                  ${formatPrice(currentBid)}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                  <i
                    className={`ri-time-line ${isLive ? 'text-emerald-600' : 'text-gray-400'}`}
                    aria-hidden="true"
                  />
                  {statusLabel}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Buy Now: ${formatPrice(buyNowPrice)}
                </p>
              </div>

              {bidNotice && (
                <p className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700">
                  <i className="ri-checkbox-circle-line mt-0.5" aria-hidden="true" />
                  <span>{bidNotice}</span>
                </p>
              )}

              {bidError && (
                <p className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600">
                  <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
                  <span>{bidError}</span>
                </p>
              )}

              {!customer ? (
                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Link
                    to="/login"
                    state={{
                      userRequired: true,
                      from: `/bidding-place-details?auction=${auctionId}`,
                    }}
                    className="rounded-md bg-orange-500 px-3 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-orange-600"
                  >
                    Sign In to Bid
                  </Link>
                  {isLive && (
                    <Link
                      to="/login"
                      state={{
                        userRequired: true,
                        from: `/bidding-place-details?auction=${auctionId}`,
                      }}
                      className="rounded-md border border-orange-500 px-3 py-2.5 text-center text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
                    >
                      Sign In to Buy Now
                    </Link>
                  )}
                </div>
              ) : isLive ? (
                <>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => bidInputRef.current?.focus()}
                      disabled={isHighestBidder}
                      className="rounded-md bg-orange-500 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Place Bid
                    </button>
                    <button
                      type="button"
                      onClick={openPurchase}
                      className="rounded-md border border-orange-500 px-3 py-2.5 text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
                    >
                      Buy It Now
                    </button>
                  </div>

                  <form onSubmit={handleBidSubmit} className="mt-5">
                    <label htmlFor="bid-amount" className="mb-2 block text-xs font-medium text-gray-600">
                      Your bid amount (minimum ${formatPrice(minBid)})
                    </label>
                    <div className="flex">
                      <span className="flex items-center rounded-l-md border border-r-0 border-gray-300 px-3 text-sm">
                        $
                      </span>
                      <input
                        id="bid-amount"
                        ref={bidInputRef}
                        type="number"
                        min={minBid}
                        step="0.01"
                        value={bidAmount}
                        onChange={(event) => setBidAmount(event.target.value)}
                        disabled={bidSubmitting || isHighestBidder}
                        placeholder={isHighestBidder ? 'You are the highest bidder' : `Enter at least ${formatPrice(minBid)}`}
                        className="min-w-0 flex-1 border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-yellow-500 disabled:bg-gray-50 disabled:text-gray-400"
                      />
                      <button
                        type="submit"
                        disabled={bidSubmitting || isHighestBidder || !bidAmount}
                        className="rounded-r-md bg-[#F7CF21] px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {bidSubmitting ? 'Placing...' : 'Bid'}
                      </button>
                    </div>
                    {isHighestBidder && (
                      <p className="mt-2 text-xs text-emerald-600">
                        You are currently the highest bidder on this auction.
                      </p>
                    )}
                  </form>
                </>
              ) : auction.status === 'sold' && isWinner ? (
                <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
                  <p className="text-sm font-semibold text-emerald-800">
                    You purchased this item for ${formatPrice(auction.soldPrice || currentBid)}.
                  </p>
                  <Link
                    to="/orders"
                    className="mt-3 inline-flex items-center gap-2 rounded-md bg-[#F7CF21] px-4 py-2 text-xs font-semibold text-gray-950 transition hover:bg-yellow-400"
                  >
                    View My Orders
                    <i className="ri-arrow-right-line" aria-hidden="true" />
                  </Link>
                </div>
              ) : auction.status === 'sold' ? (
                <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
                  This item has been sold.
                </div>
              ) : auction.status === 'ended' && isWinner ? (
                <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
                  <p className="text-sm font-semibold text-emerald-800">
                    You won this auction at ${formatPrice(currentBid)}!
                  </p>
                  <button
                    type="button"
                    onClick={openPurchase}
                    className="mt-3 inline-flex items-center gap-2 rounded-md bg-orange-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-orange-600"
                  >
                    Complete Purchase
                    <i className="ri-arrow-right-line" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled
                    className="cursor-not-allowed rounded-md bg-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-500"
                  >
                    Auction Ended
                  </button>
                  <Link
                    to="/bidding-place"
                    className="rounded-md border border-orange-500 px-3 py-2.5 text-center text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
                  >
                    Browse Auctions
                  </Link>
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-y-3 border-t border-gray-200 pt-4 text-xs">
                <span className="font-semibold text-gray-900">Condition</span>
                <span className="text-gray-600">Used / Reconditioned</span>
                <span className="font-semibold text-gray-900">Category</span>
                <span className="text-gray-600">{categoryName || '—'}</span>
                <span className="font-semibold text-gray-900">Available Stock</span>
                <span className="text-gray-600">
                  {Number(product?.stock) > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
                <span className="font-semibold text-gray-900">Room</span>
                <span className="text-gray-600">
                  {auction.room === 'inspection' ? 'Inspection Verified' : 'Public'}
                </span>
                <span className="font-semibold text-gray-900">Min. Increment</span>
                <span className="text-gray-600">${formatPrice(minIncrement)}</span>
                <span className="font-semibold text-gray-900">Payments</span>
                <span className="text-gray-600">Cash or Card on Delivery</span>
              </div>
            </div>
          </div>

          <section className="mt-12 grid gap-8 md:grid-cols-2">
            <div className="rounded-xl border border-gray-200 p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold text-gray-950">
                  Recent Bids ({auction.bidCount})
                </h2>
                {isLive && (
                  <span className="flex items-center gap-1.5 text-xs text-gray-500">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                    Live
                  </span>
                )}
              </div>
              {bids.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
                  No bids yet. Be the first to place a bid!
                </div>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {bids.map((bid) => {
                    const bidderId = bid.user?._id || bid.user
                    const isViewerBid = Boolean(
                      viewerId && bidderId && String(viewerId) === String(bidderId)
                    )
                    const statusClass =
                      bid.status === 'won'
                        ? 'bg-emerald-50 text-emerald-700'
                        : bid.status === 'active'
                          ? 'bg-[#FFF9DE] text-[#8a6d00]'
                          : bid.status === 'lost'
                            ? 'bg-gray-100 text-gray-500'
                            : 'bg-gray-100 text-gray-500'
                    return (
                      <li key={bid._id} className="flex items-center justify-between gap-3 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FBEBA0] text-xs font-bold text-[#7a6a2e]">
                            {(bid.user?.username || 'U').slice(0, 1).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-gray-900">
                              {bid.user?.username || 'Customer'}
                              {isViewerBid && (
                                <span className="ml-2 rounded-full bg-[#F7CF21] px-2 py-0.5 text-[10px] font-semibold text-gray-950">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-gray-500">{formatDateTime(bid.createdAt)}</p>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-bold text-gray-950">
                            ${formatPrice(bid.amount)}
                          </p>
                          <span
                            className={`mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${statusClass}`}
                          >
                            {bid.status}
                          </span>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-gray-200 p-5">
              <h2 className="text-base font-bold text-gray-950">About This Auction</h2>
              <div className="mt-4 grid grid-cols-2 gap-y-3 text-sm">
                <span className="text-gray-500">Starting Bid</span>
                <span className="text-right font-semibold text-gray-950">
                  ${formatPrice(startingBid)}
                </span>
                <span className="text-gray-500">Current Bid</span>
                <span className="text-right font-semibold text-gray-950">
                  ${formatPrice(currentBid)}
                </span>
                <span className="text-gray-500">Buy Now Price</span>
                <span className="text-right font-semibold text-gray-950">
                  ${formatPrice(buyNowPrice)}
                </span>
                <span className="text-gray-500">Minimum Increment</span>
                <span className="text-right font-semibold text-gray-950">
                  ${formatPrice(minIncrement)}
                </span>
                <span className="text-gray-500">Ends At</span>
                <span className="text-right font-semibold text-gray-950">
                  {formatDateTime(auction.endsAt)}
                </span>
                <span className="text-gray-500">Highest Bidder</span>
                <span className="text-right font-semibold text-gray-950">
                  {auction.highestBidder?.username || 'No bids yet'}
                </span>
                {auction.winner?.username && (
                  <>
                    <span className="text-gray-500">Winner</span>
                    <span className="text-right font-semibold text-gray-950">
                      {auction.winner.username}
                    </span>
                  </>
                )}
              </div>

              <div className="mt-5 rounded-lg bg-[#FFF9DE]/70 p-3 text-xs leading-5 text-gray-600">
                <span className="font-semibold text-gray-900">Note: </span>
                {auction.room === 'inspection'
                  ? 'This auction is in the gated room. Only customers who submitted the inspection form can bid or buy.'
                  : 'This is a public auction. Sign in with a customer account to place a bid or buy it now.'}
              </div>

              <Link
                to="/contact-us"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md border border-gray-900 px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-gray-50"
              >
                <i className="ri-customer-service-2-line" aria-hidden="true" />
                Contact Support
              </Link>
            </div>
          </section>

          {similar.length > 0 && (
            <>
              <section className="mt-12">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-950">Similar Live Auctions</h2>
                    <p className="text-xs text-gray-500">More items you can bid on now</p>
                  </div>
                  <Link to="/bidding-place" className="text-xs underline">
                    See all
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                  {similar.map((item) => (
                    <ProductCard
                      key={item._id}
                      id={item._id}
                      name={item.product?.name || 'Auction Item'}
                      image={resolveImageUrl(item.product?.image)}
                      imageAlt={item.product?.name || 'Auction item'}
                      currentBid={Number(item.currentBid) || 0}
                      buyNowPrice={Number(item.buyNowPrice) || 0}
                      timeLeft={formatTimeLeft(item.endsAt)}
                      bids={Number(item.bidCount) || 0}
                      detailTo={`/bidding-place-details?auction=${item._id}`}
                      buttonText="Submit A Bid"
                    />
                  ))}
                </div>
              </section>

              <section className="mt-12">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-950">You May Also Like</h2>
                  <Link to="/bidding-place" className="text-xs underline">
                    See all
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                  {similar.map((item) => (
                    <ProductCard
                      key={`also-${item._id}`}
                      id={item._id}
                      name={item.product?.name || 'Auction Item'}
                      image={resolveImageUrl(item.product?.image)}
                      imageAlt={item.product?.name || 'Auction item'}
                      currentBid={Number(item.currentBid) || 0}
                      buyNowPrice={Number(item.buyNowPrice) || 0}
                      timeLeft={formatTimeLeft(item.endsAt)}
                      bids={Number(item.bidCount) || 0}
                      detailTo={`/bidding-place-details?auction=${item._id}`}
                      buttonText="Submit A Bid"
                    />
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </section>

      {purchaseOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="purchase-modal-title"
            className="relative my-8 w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={() => setPurchaseOpen(false)}
              disabled={purchaseSubmitting}
              aria-label="Close purchase window"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:border-[#F7CF21] hover:bg-[#F7CF21] hover:text-gray-950 disabled:opacity-50"
            >
              <i className="ri-close-line text-xl" aria-hidden="true" />
            </button>

            <h2 id="purchase-modal-title" className="pr-10 text-lg font-bold text-gray-950">
              {placedOrder ? 'Order Confirmed' : auction.status === 'ended' ? 'Complete Your Purchase' : 'Buy It Now'}
            </h2>

            {placedOrder ? (
              <div className="mt-5">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-5 text-center">
                  <i className="ri-checkbox-circle-line text-4xl text-emerald-600" aria-hidden="true" />
                  <h3 className="mt-2 text-base font-bold text-emerald-900">
                    Thank you for your purchase!
                  </h3>
                  <p className="mt-1 text-sm text-emerald-800">
                    Your order has been placed successfully.
                  </p>
                </div>

                <dl className="mt-4 space-y-2 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500">Order ID</dt>
                    <dd className="font-semibold text-gray-950">
                      #{String(placedOrder._id || '').slice(-6).toUpperCase()}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500">Item</dt>
                    <dd className="max-w-[60%] truncate text-right font-semibold text-gray-950">
                      {product?.name}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500">Total</dt>
                    <dd className="font-semibold text-gray-950">
                      ${formatPrice(placedOrder.totalAmount)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500">Payment</dt>
                    <dd className="font-semibold text-gray-950">
                      {paymentLabel(placedOrder.paymentMethod || paymentMethod)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-gray-500">Shipping</dt>
                    <dd className="text-right text-xs leading-5 text-gray-800">
                      {placedOrder.shippingAddress}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <Link
                    to="/orders"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
                  >
                    View My Orders
                    <i className="ri-arrow-right-line" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPurchaseOpen(false)}
                    className="inline-flex flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-gray-400"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mt-4 flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
                  {resolveImageUrl(product?.image) ? (
                    <img
                      src={resolveImageUrl(product.image)}
                      alt={product?.name || 'Auction item'}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-white text-gray-300">
                      <i className="ri-image-line text-xl" aria-hidden="true" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-950">{product?.name}</p>
                    <p className="text-xs text-gray-500">
                      {auction.status === 'ended' ? 'Winning bid' : 'Buy It Now price'}
                    </p>
                  </div>
                  <p className="shrink-0 text-base font-bold text-gray-950">
                    ${formatPrice(purchasePrice)}
                  </p>
                </div>

                <form onSubmit={handlePurchaseSubmit} className="mt-5 space-y-5">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-900">
                        Shipping Address
                      </span>
                      <Link
                        to="/address"
                        onClick={() => setPurchaseOpen(false)}
                        className="text-xs font-semibold text-gray-600 underline underline-offset-2 hover:text-gray-950"
                      >
                        Manage Addresses
                      </Link>
                    </div>

                    {addressesLoading ? (
                      <div className="space-y-2">
                        <div className="h-16 animate-pulse rounded-lg bg-gray-100" />
                        <div className="h-16 animate-pulse rounded-lg bg-gray-100" />
                      </div>
                    ) : addressesError ? (
                      <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
                        {addressesError}
                      </div>
                    ) : addresses.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-4 text-center">
                        <p className="text-sm text-gray-600">
                          A saved shipping address is required to complete this purchase.
                        </p>
                        <Link
                          to="/address"
                          onClick={() => setPurchaseOpen(false)}
                          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#F7CF21] px-4 py-2 text-xs font-semibold text-gray-950 transition hover:bg-yellow-400"
                        >
                          Add Shipping Address
                          <i className="ri-arrow-right-line" aria-hidden="true" />
                        </Link>
                      </div>
                    ) : (
                      <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
                        {addresses.map((address) => {
                          const selected = selectedAddressId === address._id
                          return (
                            <label
                              key={address._id}
                              className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 transition ${selected
                                  ? 'border-[#F7CF21] bg-[#FFF9DE]/60'
                                  : 'border-gray-200 bg-white hover:border-gray-300'
                                }`}
                            >
                              <input
                                type="radio"
                                name="purchase-address"
                                checked={selected}
                                onChange={() => setSelectedAddressId(address._id)}
                                disabled={purchaseSubmitting}
                                className="mt-1 accent-[#F7CF21]"
                              />
                              <span className="min-w-0 text-xs leading-5">
                                <span className="flex flex-wrap items-center gap-2 font-semibold text-gray-950">
                                  {address.fullName} · {address.phone}
                                  {address.isDefault && (
                                    <span className="rounded-full bg-[#F7CF21] px-2 py-0.5 text-[10px] font-semibold text-gray-950">
                                      Default
                                    </span>
                                  )}
                                </span>
                                <span className="block text-gray-600">
                                  {[
                                    address.line1,
                                    address.line2,
                                    address.city,
                                    address.state,
                                    address.postalCode,
                                  ]
                                    .filter(Boolean)
                                    .join(', ')}
                                </span>
                              </span>
                            </label>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="purchase-contact"
                      className="mb-1.5 block text-sm font-semibold text-gray-900"
                    >
                      Contact Phone
                    </label>
                    <input
                      id="purchase-contact"
                      type="tel"
                      value={contactPhone}
                      onChange={(event) => setContactPhone(event.target.value)}
                      disabled={purchaseSubmitting}
                      placeholder="Phone number for delivery"
                      className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20 disabled:bg-gray-50"
                    />
                  </div>

                  <div>
                    <span className="mb-1.5 block text-sm font-semibold text-gray-900">
                      Payment Method
                    </span>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {[
                        { key: 'cod', label: 'Cash on Delivery', icon: 'ri-money-dollar-circle-line' },
                        { key: 'card', label: 'Card on Delivery', icon: 'ri-bank-card-line' },
                      ].map((option) => {
                        const selected = paymentMethod === option.key
                        return (
                          <label
                            key={option.key}
                            className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition ${selected
                                ? 'border-[#F7CF21] bg-[#FFF9DE]/60 text-gray-950'
                                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                              }`}
                          >
                            <input
                              type="radio"
                              name="purchase-payment"
                              checked={selected}
                              onChange={() => setPaymentMethod(option.key)}
                              disabled={purchaseSubmitting}
                              className="accent-[#F7CF21]"
                            />
                            <i className={`${option.icon} text-base`} aria-hidden="true" />
                            {option.label}
                          </label>
                        )
                      })}
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                      Pay when your item is delivered. Online card payments are coming soon.
                    </p>
                  </div>

                  {purchaseError && (
                    <p className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600">
                      <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
                      <span>{purchaseError}</span>
                    </p>
                  )}

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setPurchaseOpen(false)}
                      disabled={purchaseSubmitting}
                      className="inline-flex flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-gray-400 disabled:opacity-60"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={purchaseSubmitting || addressesLoading || addresses.length === 0}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {purchaseSubmitting ? (
                        <>
                          <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                          Processing...
                        </>
                      ) : (
                        <>
                          Complete Purchase · ${formatPrice(purchasePrice)}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  )
}

export default BiddingPlaceDetails
