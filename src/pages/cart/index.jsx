import { Link } from 'react-router-dom'
import PageBanner from '../../components/page-banner'
import EmptyState from '../../components/empty-state'
import { useCart } from '../../context/CartContext'
import { formatPrice, resolveImageUrl } from '../../utils/productUtils'

function Cart() {
  const { items, itemCount, subtotal, updateQuantity, removeItem } = useCart()

  const delivery = 0
  const total = subtotal + delivery

  return (
    <>
      <PageBanner title="Shopping Cart" />

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white">
            <EmptyState
              title="Your cart is empty"
              description="Browse the marketplace and add the appliances or parts you need."
              action={
                <Link
                  to="/market-place"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                >
                  <i className="ri-store-3-line" aria-hidden="true" />
                  Browse Marketplace
                </Link>
              }
            />
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
            <div className="min-w-0">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-gray-950">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart
                </h2>
                <Link
                  to="/market-place"
                  className="text-sm font-semibold text-gray-700 underline underline-offset-2 hover:text-gray-950"
                >
                  Continue shopping
                </Link>
              </div>

              <ul className="space-y-4">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <Link
                        to={`/product/${item.id}`}
                        className="block h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50"
                      >
                        {resolveImageUrl(item.image) ? (
                          <img
                            src={resolveImageUrl(item.image)}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center text-gray-400">
                            <i className="ri-image-line text-2xl" aria-hidden="true" />
                          </span>
                        )}
                      </Link>

                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/product/${item.id}`}
                          className="line-clamp-2 text-sm font-semibold text-gray-950 hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-sm text-gray-600">
                          ${formatPrice(item.price)} each
                        </p>
                        {item.stock !== null && item.quantity >= item.stock && (
                          <p className="mt-1 text-xs font-medium text-amber-600">
                            Only {item.stock} available
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                        <div className="inline-flex items-center rounded-lg border border-gray-200">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="flex h-9 w-9 items-center justify-center text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <i className="ri-subtract-line" aria-hidden="true" />
                          </button>
                          <span className="w-9 text-center text-sm font-semibold text-gray-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.stock !== null && item.quantity >= item.stock}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="flex h-9 w-9 items-center justify-center text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <i className="ri-add-line" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-bold text-gray-950">
                            ${formatPrice(item.price * item.quantity)}
                          </p>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                          >
                            <i className="ri-delete-bin-6-line" aria-hidden="true" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
              <h2 className="text-lg font-bold text-gray-950">Order Summary</h2>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-gray-600">Subtotal</dt>
                  <dd className="font-semibold text-gray-900">${formatPrice(subtotal)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-gray-600">Delivery</dt>
                  <dd className="font-semibold text-emerald-600">Free</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-gray-200 pt-3 text-base">
                  <dt className="font-semibold text-gray-950">Total</dt>
                  <dd className="font-bold text-gray-950">${formatPrice(total)}</dd>
                </div>
              </dl>

              <Link
                to="/checkout"
                className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
              >
                Proceed to Checkout
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>

              <p className="mt-3 text-center text-xs text-gray-500">
                Secure checkout • Cash or card on delivery
              </p>
            </aside>
          </div>
        )}
      </div>
    </>
  )
}

export default Cart
