import { Link } from 'react-router-dom'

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
}) {
  if (badge) {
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
              ${price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              {' '}
              <del className="font-normal text-red-600">
                ${(compareAtPrice ?? Math.round(price * 1.2)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </del>
            </span>
            <Link
              to={`/current-inventory?product=${id}`}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gray-950 px-2.5 py-1.5 text-[10px] font-semibold text-white transition-colors hover:bg-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-950"
            >
              {buttonText}
              <i aria-hidden="true" className="ri-arrow-up-right-line"></i>
            </Link>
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

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-emerald-50 p-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <i aria-hidden="true" className="ri-auction-fill"></i>
              Current Bid
            </div>
            <p className="mt-1 text-base font-bold text-gray-950">${currentBid.toFixed(2)}</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-amber-700">
              <i aria-hidden="true" className="ri-hand-coin-fill"></i>
              Buy Now
            </div>
            <p className="mt-1 text-base font-bold text-gray-950">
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
          to={`/current-inventory?product=${id}`}
          className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#F7CF21] bg-[#F7CF21] px-5 py-3 text-sm font-semibold text-gray-950 transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          {buttonText} <i aria-hidden="true" className="ri-arrow-right-long-fill"></i>
        </Link>
      </div>
    </article>
  )
}

export default ProductCard
