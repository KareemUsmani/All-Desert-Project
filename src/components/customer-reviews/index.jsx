import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CommonButton from '../button'
import ReviewCard from '../review-card'
import axiosInstance from '../../utils/axiosInstance'
import { resolveImageUrl } from '../../utils/productUtils'
import technicianImage from '../../assets/person 2.webp'

const formatReviewDate = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

function CustomerReviews() {
  const [reviews, setReviews] = useState([])
  const [average, setAverage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [activeReviewIndex, setActiveReviewIndex] = useState(0)

  useEffect(() => {
    let active = true

    async function loadReviews() {
      setLoading(true)
      setError('')

      try {
        const response = await axiosInstance.get('/reviews', { params: { limit: 20 } })
        if (!active) return

        if (response.data?.success === false) {
          throw new Error(response.data?.message || 'Customer reviews could not be loaded.')
        }

        const list = response.data?.reviews || []
        const computedAverage = list.length
          ? list.reduce((total, review) => total + (Number(review.rating) || 0), 0) / list.length
          : 0

        setReviews(list)
        setAverage(Number(response.data?.average ?? computedAverage) || 0)
        setActiveReviewIndex(0)
      } catch (err) {
        if (!active) return
        console.error('Customer reviews API error:', err)
        setReviews([])
        setAverage(0)
        setError(
          err.response?.data?.message ||
            'Customer reviews could not be loaded right now. Please try again.'
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    loadReviews()

    return () => {
      active = false
    }
  }, [reloadKey])

  const visibleReviews = useMemo(
    () => reviews.slice(0, 8),
    [reviews]
  )

  const activeReview = visibleReviews[activeReviewIndex] || visibleReviews[0]

  const showPreviousReview = () => {
    if (!visibleReviews.length) return
    setActiveReviewIndex(
      (index) => (index - 1 + visibleReviews.length) % visibleReviews.length
    )
  }

  const showNextReview = () => {
    if (!visibleReviews.length) return
    setActiveReviewIndex((index) => (index + 1) % visibleReviews.length)
  }

  return (
    <section className="w-full bg-[#F7CF21] px-4 py-12 sm:px-6 md:px-8 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-10">
          <div className="relative min-h-72 overflow-hidden rounded-xl sm:min-h-96">
            <img
              src={technicianImage}
              alt="Appliance repair technician working on a refrigerator"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 rounded-r-lg bg-[#F7CF21] px-4 py-2 text-center shadow sm:bottom-6 sm:left-0 sm:px-5">
              <div className="flex items-center justify-center gap-2">
                <p className="text-2xl font-extrabold text-black">
                  {reviews.length ? `${average.toFixed(1)}/5` : 'New'}
                </p>
                <div className="flex -space-x-2" aria-hidden="true">
                  {visibleReviews.slice(0, 5).map((review) => (
                    <span
                      key={review._id}
                      className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border-2 border-[#F7CF21] bg-white text-[8px] font-bold text-black"
                    >
                      {review.image && resolveImageUrl(review.image) ? (
                        <img
                          src={resolveImageUrl(review.image)}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        (review.name || 'C')
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join('')
                          .toUpperCase()
                      )}
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-sm text-gray-800">
                {reviews.length
                  ? `Based on ${reviews.length} customer ${reviews.length === 1 ? 'review' : 'reviews'}`
                  : 'No customer reviews yet'}
              </p>
            </div>
          </div>

          <div className="py-2">
            <p className="mb-2 inline-block border-b border-black pb-1 text-sm font-medium text-black">
              Customer Reviews
            </p>
            <h2 className="text-3xl font-extrabold leading-tight text-black sm:text-4xl">
              Our Clients Share Their Design Journeys
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-800 sm:text-base">
              Real feedback from customers who shopped with us or booked an appliance
              repair.
            </p>

            <div className="mt-6 min-h-40">
              {loading ? (
                <div className="animate-pulse space-y-3">
                  <div className="h-16 w-16 rounded-lg bg-black/10 sm:h-20 sm:w-20" />
                  <div className="h-4 w-2/3 rounded bg-black/10" />
                  <div className="h-4 w-full rounded bg-black/10" />
                  <div className="h-4 w-4/5 rounded bg-black/10" />
                </div>
              ) : error ? (
                <div className="rounded-lg bg-black/5 px-4 py-5 text-sm text-gray-900">
                  <p>{error}</p>
                  <button
                    type="button"
                    onClick={() => setReloadKey((key) => key + 1)}
                    className="mt-3 inline-flex items-center gap-2 rounded bg-black px-4 py-2 text-xs font-semibold text-white transition hover:bg-gray-800"
                  >
                    <i className="ri-refresh-line" aria-hidden="true" />
                    Try Again
                  </button>
                </div>
              ) : activeReview ? (
                <ReviewCard
                  name={activeReview.name}
                  rating={Number(activeReview.rating) || 5}
                  message={activeReview.message}
                  image={resolveImageUrl(activeReview.image)}
                  date={formatReviewDate(activeReview.createdAt)}
                />
              ) : (
                <div className="rounded-lg bg-black/5 px-4 py-5 text-sm leading-6 text-gray-900">
                  <p>No approved reviews yet. Your feedback can help other customers choose.</p>
                  <Link
                    to="/market-place"
                    className="mt-3 inline-flex items-center gap-2 rounded bg-black px-4 py-2 text-xs font-semibold text-white transition hover:bg-gray-800"
                  >
                    Browse Marketplace
                    <i className="ri-arrow-right-line" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>

            {!loading && !error && visibleReviews.length > 1 && (
              <div className="mt-5 flex justify-end gap-2">
                <CommonButton
                  onClick={showPreviousReview}
                  aria-label="Previous customer review"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-lg text-white transition-colors hover:bg-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                  text="‹"
                />
                <CommonButton
                  onClick={showNextReview}
                  aria-label="Next customer review"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-lg text-white transition-colors hover:bg-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                  text="›"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default CustomerReviews
