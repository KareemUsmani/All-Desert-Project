import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import axiosInstance from '../../utils/axiosInstance'
import { useCart } from '../../context/CartContext'
import {
  formatPrice,
  getApiError,
  resolveImageUrl,
} from '../../utils/productUtils'

const PHONE_HREF = 'tel:+923338185347'

const formatReviewDate = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const isCustomerLoggedIn = () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) return false
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64))
    if (payload?.role !== 'user') return false
    if (payload?.exp && payload.exp * 1000 < Date.now()) return false
    return true
  } catch {
    return false
  }
}

function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [imageFailed, setImageFailed] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [feedback, setFeedback] = useState('')
  const [reviews, setReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [reviewsError, setReviewsError] = useState('')
  const [reviewsReloadKey, setReviewsReloadKey] = useState(0)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewMessage, setReviewMessage] = useState('')
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [reviewFormError, setReviewFormError] = useState('')
  const [reviewNotice, setReviewNotice] = useState('')
  const customerLoggedIn = isCustomerLoggedIn()

  useEffect(() => {
    let active = true

    async function loadProduct() {
      setLoading(true)
      setError('')
      setImageFailed(false)

      try {
        const response = await axiosInstance.get(`/products/${id}`)
        if (!active) return

        if (response.data?.success === false || !response.data?.product) {
          throw new Error(response.data?.message || 'Product not found.')
        }

        setProduct(response.data.product)
        setQuantity(1)
        setFeedback('')
      } catch (err) {
        if (!active) return
        console.error('Product details API error:', err)
        setError(getApiError(err, 'This product could not be loaded.'))
        setProduct(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProduct()

    return () => {
      active = false
    }
  }, [id, reloadKey])

  useEffect(() => {
    let active = true

    async function loadReviews() {
      setReviewsLoading(true)
      setReviewsError('')

      try {
        const response = await axiosInstance.get('/reviews', {
          params: { product: id, limit: 50 },
        })
        if (!active) return

        if (response.data?.success === false) {
          throw new Error(response.data?.message || 'Reviews could not be loaded.')
        }

        setReviews(response.data?.reviews || [])
      } catch (err) {
        if (!active) return
        console.error('Product reviews API error:', err)
        setReviews([])
        setReviewsError(
          err.response?.data?.message || 'Reviews could not be loaded right now.'
        )
      } finally {
        if (active) setReviewsLoading(false)
      }
    }

    setReviewRating(5)
    setReviewMessage('')
    setReviewFormError('')
    setReviewNotice('')
    loadReviews()

    return () => {
      active = false
    }
  }, [id, reviewsReloadKey])

  const averageRating = reviews.length
    ? reviews.reduce((total, review) => total + (Number(review.rating) || 0), 0) /
      reviews.length
    : 0

  async function handleReviewSubmit(event) {
    event.preventDefault()
    setReviewFormError('')
    setReviewNotice('')

    const message = reviewMessage.trim()
    if (message.length < 5) {
      setReviewFormError('Please write at least 5 characters in your review.')
      return
    }

    setReviewSubmitting(true)

    try {
      const response = await axiosInstance.post('/reviews', {
        product: id,
        rating: reviewRating,
        message,
      })

      const created = response.data?.review
      if (created) {
        setReviews((current) => [created, ...current])
      }
      setReviewMessage('')
      setReviewRating(5)
      setReviewNotice(response.data?.message || 'Thank you! Your review has been posted.')
    } catch (err) {
      console.error('Submit review error:', err)
      setReviewFormError(getApiError(err, 'Review could not be submitted. Please try again.'))
    } finally {
      setReviewSubmitting(false)
    }
  }

  const imageSrc = resolveImageUrl(product?.image)
  const categoryName = product?.category?.name || 'Uncategorized'
  const stock = Number(product?.stock)
  const inStock = Number.isFinite(stock) ? stock > 0 : true
  const maxQuantity = Number.isFinite(stock) && stock > 0 ? stock : 99

  function handleAddToCart(buyNow = false) {
    if (!product || !inStock) return

    const result = addItem(
      {
        id: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: Number.isFinite(stock) ? stock : null,
      },
      quantity
    )

    if (!result.ok) {
      setFeedback(result.message)
      return
    }

    if (buyNow) {
      navigate('/checkout')
      return
    }

    setFeedback(`Added ${quantity} × ${product.name} to your cart.`)
    window.setTimeout(() => setFeedback(''), 4000)
  }

  return (
    <main className="bg-white px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
          <Link to="/" className="hover:text-gray-900">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/market-place" className="hover:text-gray-900">
            Marketplace
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate font-medium text-gray-900">
            {loading ? 'Product' : product?.name || 'Product'}
          </span>
        </nav>

        {loading ? (
          <div className="grid gap-8 md:grid-cols-2">
            <div className="aspect-square w-full animate-pulse rounded-2xl bg-gray-100" />
            <div className="space-y-4">
              <div className="h-4 w-28 animate-pulse rounded bg-gray-100" />
              <div className="h-8 w-3/4 animate-pulse rounded bg-gray-100" />
              <div className="h-6 w-32 animate-pulse rounded bg-gray-100" />
              <div className="h-24 w-full animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        ) : error ? (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-12 text-center">
            <i className="ri-error-warning-line text-3xl text-red-300" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-gray-700">{error}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className="inline-flex items-center gap-2 rounded bg-[#F7CF21] px-4 py-2 text-sm font-semibold text-gray-900 transition-colors hover:bg-yellow-400"
              >
                <i className="ri-refresh-line" aria-hidden="true" />
                Try Again
              </button>
              <Link
                to="/market-place"
                className="inline-flex items-center gap-2 rounded border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
              >
                Back to Marketplace
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 md:gap-12">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
              {imageSrc && !imageFailed ? (
                <img
                  src={imageSrc}
                  alt={product.name}
                  className="h-full w-full object-cover"
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-gray-400">
                  <i className="ri-image-line text-5xl" aria-hidden="true" />
                </div>
              )}
            </div>

            <div>
              <span className="inline-flex rounded-full bg-[#FFF9DE] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#7a6a2e]">
                {categoryName}
              </span>
              <h1 className="mt-3 text-3xl font-bold leading-tight text-gray-950 sm:text-4xl">
                {product.name}
              </h1>
              <p className="mt-4 text-2xl font-bold text-gray-950">
                ${formatPrice(product.price)}
              </p>
              <p
                className={`mt-2 inline-flex items-center gap-1.5 text-sm font-medium ${
                  inStock ? 'text-emerald-600' : 'text-red-600'
                }`}
              >
                <i
                  className={inStock ? 'ri-checkbox-circle-line' : 'ri-close-circle-line'}
                  aria-hidden="true"
                />
                {inStock ? `In stock (${stock})` : 'Out of stock'}
              </p>

              <p className="mt-6 whitespace-pre-line text-sm leading-7 text-gray-700 sm:text-base">
                {product.description || 'No description available for this product.'}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-lg border border-gray-300">
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    disabled={!inStock || quantity <= 1}
                    aria-label="Decrease quantity"
                    className="flex h-11 w-11 items-center justify-center text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <i className="ri-subtract-line" aria-hidden="true" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-gray-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) => Math.min(maxQuantity, current + 1))
                    }
                    disabled={!inStock || quantity >= maxQuantity}
                    aria-label="Increase quantity"
                    className="flex h-11 w-11 items-center justify-center text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <i className="ri-add-line" aria-hidden="true" />
                  </button>
                </div>
                <span className="text-xs text-gray-500">
                  {inStock ? `${stock} available` : 'Currently unavailable'}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleAddToCart(false)}
                  disabled={!inStock}
                  className="inline-flex items-center gap-2 rounded bg-[#F7CF21] px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <i className="ri-shopping-cart-2-line" aria-hidden="true" />
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={() => handleAddToCart(true)}
                  disabled={!inStock}
                  className="inline-flex items-center gap-2 rounded bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Buy Now
                  <i className="ri-arrow-right-line" aria-hidden="true" />
                </button>
                <a
                  href={PHONE_HREF}
                  className="inline-flex items-center gap-2 rounded border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                >
                  <i className="ri-phone-line" aria-hidden="true" />
                  Call Us
                </a>
              </div>

              {feedback && (
                <p className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                  <i className="ri-checkbox-circle-line" aria-hidden="true" />
                  {feedback}
                </p>
              )}

              <div className="mt-6">
                <Link
                  to="/market-place"
                  className="text-sm font-semibold text-gray-700 underline underline-offset-2 hover:text-gray-950"
                >
                  Back to Marketplace
                </Link>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && product && (
          <section aria-labelledby="product-reviews-title" className="mt-14 border-t border-gray-200 pt-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="product-reviews-title" className="text-2xl font-bold text-gray-950">
                  Customer Reviews
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  {reviews.length > 0
                    ? `${averageRating.toFixed(1)} out of 5 · ${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}`
                    : 'Be the first to review this product.'}
                </p>
              </div>
              {reviews.length > 0 && (
                <span
                  role="img"
                  aria-label={`Average rating ${averageRating.toFixed(1)} out of 5 stars`}
                  className="text-xl leading-none text-[#F7CF21]"
                >
                  {Array.from({ length: 5 }, (_, index) => (
                    <span key={index} aria-hidden="true">
                      {index < Math.round(averageRating) ? '★' : '☆'}
                    </span>
                  ))}
                </span>
              )}
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
              <div className="min-w-0">
                {reviewsLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 2 }).map((_, index) => (
                      <div key={index} className="animate-pulse rounded-xl border border-gray-100 p-4">
                        <div className="h-4 w-36 rounded bg-gray-100" />
                        <div className="mt-3 h-3 w-full rounded bg-gray-100" />
                        <div className="mt-2 h-3 w-3/4 rounded bg-gray-100" />
                      </div>
                    ))}
                  </div>
                ) : reviewsError ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-700">
                    <p>{reviewsError}</p>
                    <button
                      type="button"
                      onClick={() => setReviewsReloadKey((key) => key + 1)}
                      className="mt-3 inline-flex items-center gap-2 rounded bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-sm"
                    >
                      <i className="ri-refresh-line" aria-hidden="true" />
                      Try Again
                    </button>
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center">
                    <i className="ri-chat-3-line text-3xl text-gray-300" aria-hidden="true" />
                    <p className="mt-2 text-sm text-gray-600">
                      No reviews for this product yet. Share your experience below.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-4">
                    {reviews.map((review) => (
                      <li
                        key={review._id}
                        className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            {resolveImageUrl(review.image) ? (
                              <img
                                src={resolveImageUrl(review.image)}
                                alt={review.name}
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FBEBA0] text-sm font-bold text-[#7a6a2e]">
                                {(review.name || 'C').slice(0, 1).toUpperCase()}
                              </span>
                            )}
                            <div>
                              <p className="text-sm font-semibold text-gray-950">{review.name}</p>
                              <p className="text-xs text-gray-500">
                                {formatReviewDate(review.createdAt)}
                              </p>
                            </div>
                          </div>
                          <span
                            role="img"
                            aria-label={`${review.rating} out of 5 stars`}
                            className="text-base leading-none text-[#F7CF21]"
                          >
                            {Array.from({ length: 5 }, (_, index) => (
                              <span key={index} aria-hidden="true">
                                {index < review.rating ? '★' : '☆'}
                              </span>
                            ))}
                          </span>
                        </div>
                        <p className="mt-3 whitespace-pre-line break-words text-sm leading-6 text-gray-700">
                          {review.message}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <aside className="h-fit rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <h3 className="text-base font-bold text-gray-950">Write a Review</h3>

                {customerLoggedIn ? (
                  <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                    <div>
                      <span className="mb-1.5 block text-sm font-medium text-gray-700">
                        Your rating
                      </span>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }, (_, index) => {
                          const value = index + 1
                          const selected = value <= reviewRating
                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() => setReviewRating(value)}
                              aria-label={`Rate ${value} out of 5 stars`}
                              aria-pressed={value === reviewRating}
                              disabled={reviewSubmitting}
                              className={`text-2xl leading-none transition-colors disabled:opacity-60 ${
                                selected ? 'text-[#F7CF21]' : 'text-gray-300 hover:text-yellow-400'
                              }`}
                            >
                              {selected ? '★' : '☆'}
                            </button>
                          )
                        })}
                        <span className="ml-1 text-xs text-gray-500">{reviewRating}/5</span>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="review-message" className="mb-1.5 block text-sm font-medium text-gray-700">
                        Your review
                      </label>
                      <textarea
                        id="review-message"
                        rows={4}
                        value={reviewMessage}
                        onChange={(event) => setReviewMessage(event.target.value)}
                        maxLength={1000}
                        disabled={reviewSubmitting}
                        placeholder="Tell others about your experience with this product..."
                        className="w-full resize-none rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20 disabled:bg-gray-50"
                      />
                    </div>

                    {reviewFormError && (
                      <p className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                        <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
                        {reviewFormError}
                      </p>
                    )}

                    {reviewNotice && (
                      <p className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                        <i className="ri-checkbox-circle-line mt-0.5" aria-hidden="true" />
                        {reviewNotice}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {reviewSubmitting ? (
                        <>
                          <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                          Posting...
                        </>
                      ) : (
                        <>
                          <i className="ri-send-plane-line" aria-hidden="true" />
                          Post Review
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="mt-3">
                    <p className="text-sm leading-6 text-gray-600">
                      Sign in with your customer account to share your experience with this product.
                    </p>
                    <Link
                      to="/login"
                      state={{ userRequired: true, from: `/product/${id}` }}
                      className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#F7CF21] px-4 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                    >
                      Sign In to Review
                    </Link>
                  </div>
                )}
              </aside>
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

export default ProductDetails
