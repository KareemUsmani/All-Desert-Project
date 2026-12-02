import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import MarketplaceBanner from '../../components/marketplace-banner'
import ProductCard from '../../components/product-card'
import chicRetroRefrigerator from '../../assets/chic-retro-refrigerator.jpg'
import lgSideBySideRefrigerator from '../../assets/lg-27-cu-ft-side-by-side-refrigerator.jpg'
import savedRefrigerator from '../../assets/saved-refrigerator.jpg'
import { productCatalog } from '../../data/products'

const productImagesById = Object.fromEntries(
  productCatalog.map(({ id, image }) => [id, image]),
)

function BiddingPlaceDetails() {
  const [searchParams] = useSearchParams()
  const productId = searchParams.get('product') ?? ''
  const [activeImage, setActiveImage] = useState(0)

  const gallery = productId.includes('refrigerator')
    ? [chicRetroRefrigerator, lgSideBySideRefrigerator, savedRefrigerator, productImagesById['american-fridge-wine-cooler'], chicRetroRefrigerator]
    : productId.includes('washer')
      ? [
          productImagesById['lg-8kg-front-load-washer'],
          productImagesById['lg-signature-smart-washer'],
          productImagesById['samsung-front-load-washer'],
          productImagesById['panasonic-top-load-washer'],
          productImagesById['samsung-black-washer-dryer-set'],
        ]
      : productId.includes('dryer')
        ? [
            productImagesById['compact-tumble-dryer'],
            productImagesById['koolmore-ventless-dryer'],
            productImagesById['portable-clothes-dryer'],
            productImagesById['samsung-black-washer-dryer-set'],
            productImagesById['samsung-white-washer-dryer-set'],
          ]
        : [chicRetroRefrigerator, lgSideBySideRefrigerator, savedRefrigerator, productImagesById['american-fridge-wine-cooler'], chicRetroRefrigerator]

  const similarProducts = [
    {
      id: 'similar-washer-1',
      name: 'LG 8kg Front-Load Washer',
      image: productImagesById['lg-8kg-front-load-washer'],
      currentBid: 863,
      buyNowPrice: 6000,
      timeLeft: '2h 15m',
      bids: 12,
    },
    {
      id: 'similar-washer-2',
      name: 'Samsung Front-Load Washer',
      image: productImagesById['samsung-front-load-washer'],
      currentBid: 863,
      buyNowPrice: 6000,
      timeLeft: '5h 30m',
      bids: 8,
    },
    {
      id: 'similar-dryer-1',
      name: 'Compact Tumble Dryer',
      image: productImagesById['compact-tumble-dryer'],
      currentBid: 863,
      buyNowPrice: 6000,
      timeLeft: '1d 4h',
      bids: 21,
    },
    {
      id: 'similar-dryer-2',
      name: 'Samsung Stacked Washer & Dryer',
      image: productImagesById['samsung-black-washer-dryer-set'],
      currentBid: 863,
      buyNowPrice: 6000,
      timeLeft: '18h 20m',
      bids: 15,
    },
  ]

  const moveGallery = (direction) => {
    setActiveImage((current) => (current + direction + gallery.length) % gallery.length)
  }

  return (
    <main>
      <MarketplaceBanner />
      <section className="bg-white px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-6 flex max-w-3xl">
            <label htmlFor="bidding-search" className="sr-only">Search bidding products</label>
            <input
              id="bidding-search"
              type="search"
              placeholder="Search..."
              className="h-11 w-full rounded-l-md border border-gray-300 px-4 text-sm outline-none focus:border-yellow-500"
            />
            <button
              type="button"
              aria-label="Search"
              className="flex h-11 w-12 items-center justify-center rounded-r-md border border-l-0 border-gray-300 bg-[#F7CF21]"
            >
              <i aria-hidden="true" className="fa-solid fa-magnifying-glass"></i>
            </button>
          </div>

          <Link
            to="/bidding-place"
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-gray-950"
          >
            <i aria-hidden="true" className="fa-solid fa-arrow-left"></i>
            Back to Bidding Place
          </Link>

          <div className="grid gap-6 md:grid-cols-[minmax(0,1.45fr)_minmax(300px,.9fr)]">
            <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 sm:grid-cols-[76px_minmax(0,1fr)]">
              <div className="flex flex-col gap-2">
                {gallery.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={`aspect-square overflow-hidden rounded-lg border-2 bg-gray-100 ${
                      activeImage === index ? 'border-[#F7CF21]' : 'border-transparent'
                    }`}
                    aria-label={`View product image ${index + 1}`}
                  >
                    <img src={image} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>

              <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-gray-100">
                <img
                  src={gallery[activeImage]}
                  alt="Bidding product"
                  className="h-full w-full object-cover"
                />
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
              </div>
            </div>

            <div className="flex flex-col">
              <h1 className="text-xl font-bold leading-tight text-gray-950 sm:text-2xl">
                Samsung Washing Machine - Active WaterJet / Super Speed
              </h1>
              <p className="mt-2 text-xs text-gray-500">
                Bidder-Resale <span className="mx-1">|</span> 100% Positive Feedback
              </p>

              <div className="mt-4">
                <p className="text-xs text-gray-500">US $200.00</p>
                <p className="mt-1 text-2xl font-bold text-gray-950">$863.00</p>
                <p className="mt-1 text-xs text-gray-500">Ends in 18h 12m</p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button type="button" className="rounded-md bg-orange-500 px-3 py-2.5 text-sm font-semibold text-white hover:bg-orange-600">
                  Place Bid
                </button>
                <button type="button" className="rounded-md border border-orange-500 px-3 py-2.5 text-sm font-semibold text-orange-600 hover:bg-orange-50">
                  Buy It Now
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-y-3 border-t border-gray-200 pt-4 text-xs">
                <span className="font-semibold text-gray-900">Condition</span>
                <span className="text-gray-600">Pre-owned - Good</span>
                <span className="font-semibold text-gray-900">Shipping</span>
                <span className="text-gray-600">US $79.00</span>
                <span className="font-semibold text-gray-900">Returns</span>
                <span className="text-gray-600">30-day returns</span>
                <span className="font-semibold text-gray-900">Payments</span>
                <span className="flex flex-wrap gap-1 text-[8px] font-bold text-blue-800">VISA VISA PayPal</span>
              </div>

              <form className="mt-5" onSubmit={(event) => event.preventDefault()}>
                <label htmlFor="bid-amount" className="sr-only">Your bid amount</label>
                <div className="flex">
                  <span className="flex items-center rounded-l-md border border-r-0 border-gray-300 px-3 text-sm">$</span>
                  <input
                    id="bid-amount"
                    type="number"
                    min="864"
                    step="1"
                    placeholder="Enter your bid"
                    className="min-w-0 flex-1 border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-yellow-500"
                  />
                  <button type="submit" className="rounded-r-md bg-[#F7CF21] px-4 py-2.5 text-sm font-semibold text-gray-950">
                    Bid
                  </button>
                </div>
              </form>
            </div>
          </div>

          <section className="mt-12">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-950">Similar Items</h2>
                <p className="text-xs text-gray-500">Sponsored</p>
              </div>
              <Link to="/bidding-place" className="text-xs underline">See all</Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {similarProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  {...product}
                  detailTo={`/bidding-place-details?product=${product.id}`}
                  buttonText="Submit A Bid"
                />
              ))}
            </div>
          </section>

          <section className="mt-12 grid gap-8 md:grid-cols-[280px_minmax(0,1fr)]">
            <div className="rounded-xl border border-gray-200 p-5">
              <h2 className="text-sm font-bold text-gray-950">About This Seller</h2>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F7CF21] text-2xl font-bold text-gray-950">R</div>
                <div>
                  <p className="font-bold text-gray-950">Rons-Resale</p>
                  <p className="text-xs text-gray-500">100% positive feedback</p>
                </div>
              </div>
              <button type="button" className="mt-5 w-full rounded-md bg-[#F7CF21] px-4 py-2 text-xs font-semibold">Visit Store</button>
              <button type="button" className="mt-2 w-full rounded-md border border-gray-900 px-4 py-2 text-xs font-semibold">Contact</button>
            </div>

            <div className="rounded-xl border border-gray-200 p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-bold text-gray-950">Seller Feedback (132)</h2>
                <span className="text-xs text-gray-500">All ratings</span>
              </div>
              {[1, 2, 3].map((item) => (
                <div key={item} className="border-t border-gray-100 py-4">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="h-2 w-2 rounded-full bg-yellow-400"></span>
                    <span className="font-semibold text-gray-900">Positive feedback</span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-gray-600">
                    Great purchase and fast shipping. The item was exactly as described and arrived in excellent condition.
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-12">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-950">You May Also Like</h2>
              <Link to="/bidding-place" className="text-xs underline">See all</Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {similarProducts.map((product) => (
                <ProductCard
                  key={`also-${product.id}`}
                  {...product}
                  id={`also-${product.id}`}
                  detailTo={`/bidding-place-details?product=${product.id}`}
                  buttonText="Submit A Bid"
                />
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  )
}

export default BiddingPlaceDetails