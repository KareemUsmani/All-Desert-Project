import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'

function ProductCard({
  id,
  name,
  image,
  currentBid,
  buyNowPrice,
  timeLeft,
  bids,
  badge,
  description,
  price,
  compareAtPrice,
  imageAlt,
  buttonText = 'Submit A Bid',
  detailTo,
  stock,
}) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const numericStock = Number(stock)
  const hasStockLimit = Number.isFinite(numericStock)
  const available = !hasStockLimit || numericStock > 0

  function handleAddToCart() {
    if (!id || !available) return

    const result = addItem(
      {
        id,
        name,
        price: Number(price) || 0,
        image,
        stock: hasStockLimit ? numericStock : null,
      },
      1
    )

    if (result.ok) {
      setAdded(true)
      window.setTimeout(() => setAdded(false), 2000)
    }
  }

  if (badge) {
    const numericPrice = Number(price) || 0
    const originalPrice = Number(compareAtPrice)
    const showOriginalPrice =
      Number.isFinite(originalPrice) && originalPrice > numericPrice

    return (
      <article className="group flex h-full w-full flex-col overflow-hidden rounded-[22px] border border-gray-100 bg-white p-2.5 shadow-[0_8px_24px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
        <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-[16px] bg-gray-100">
          <img
            src={image}
            alt={imageAlt ?? name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-gray-900 shadow-sm backdrop-blur">
            {badge}
          </span>
        </div>
        <div className="flex w-full flex-1 flex-col px-1.5 pb-1.5 pt-3">
          <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-gray-950">{name}</h3>
          {description && <p className="mt-1 text-xs leading-4 text-gray-500">{description}</p>}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
            <span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-1.5 text-[10px] font-bold text-gray-950">
              ${numericPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              {showOriginalPrice && (
                <>
                  {' '}
                  <del className="font-normal text-red-600">
                    ${originalPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </del>
                </>
              )}
            </span>
            <Link
              to={detailTo ?? `/current-inventory?product=${id}`}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gray-950 px-2.5 py-1.5 text-[10px] font-semibold text-white transition-colors hover:bg-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-950"
            >
              {buttonText}
              <i aria-hidden="true" className="fa-solid fa-arrow-up-right-from-square"></i>
            </Link>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!available}
              aria-label={`Add ${name} to cart`}
              title={available ? 'Add to cart' : 'Out of stock'}
              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] transition-colors ${
                added
                  ? 'border-emerald-500 bg-emerald-500 text-white'
                  : 'border-gray-200 bg-white text-gray-900 hover:border-[#F7CF21] hover:bg-[#F7CF21]'
              } disabled:cursor-not-allowed disabled:opacity-40`}
            >
              <i
                aria-hidden="true"
                className={added ? 'ri-check-line' : 'ri-shopping-cart-2-line'}
              ></i>
            </button>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[3/2] overflow-hidden bg-gray-100">
        <img
          src={image}
          alt={imageAlt ?? name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
       
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold text-gray-950">{name}</h3>

        <div className="mt-4 grid grid-cols-2 overflow-hidden rounded-xl border border-gray-800 bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 shadow-[0_10px_24px_rgba(15,23,42,0.16)]">
          <div className="p-3.5 pr-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <i aria-hidden="true" className="fa-solid fa-gavel"></i>
              Current Bid
            </div>
            <p className="mt-1 text-base font-bold text-white">${currentBid.toFixed(2)}</p>
          </div>
          <div className="border-l border-white/10 bg-white/[0.03] p-3.5 pl-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#F7CF21]">
              <i aria-hidden="true" className="fa-solid fa-hand-holding-dollar"></i>
              Buy Now
            </div>
            <p className="mt-1 text-base font-bold text-white">
              ${buyNowPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-4 text-xs">
          <span className="flex items-center gap-1.5 text-gray-600">
            <i aria-hidden="true" className="ri-time-line text-base"></i>
            Ends in: <span className="font-semibold text-gray-900">{timeLeft}</span>
          </span>
          <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
            {bids} Bids
          </span>
        </div>

        <Link
          to={detailTo ?? `/current-inventory?product=${id}`}
          className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#F7CF21] bg-[#F7CF21] px-5 py-3 text-sm font-semibold text-gray-950 transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          {buttonText} <i aria-hidden="true" className="fa-solid fa-arrow-right-long"></i>
        </Link>
      </div>
    </article>
  )
}

export default ProductCard
