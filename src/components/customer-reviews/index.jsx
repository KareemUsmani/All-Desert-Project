import { useState } from 'react'
import CommonButton from '../button'
import ReviewCard from '../review-card'
import technicianImage from '../../assets/person 2.png'
import customer1Image from '../../assets/person 1.png'
import customer3Image from '../../assets/person 3.png'
import customer4Image from '../../assets/person 4.png'

const reviews = [
  {
    id: 1,
    name: 'Alex Charles',
    rating: 5,
    image: customer1Image,
    message: 'The technician was friendly, on time, and got our refrigerator working again.',
  },
  {
    id: 2,
    name: 'Maya Johnson',
    rating: 4,
    image: customer3Image,
    message: 'Booking was easy and the washer repair was handled with care.',
  },
  {
    id: 3,
    name: 'Daniel Brooks',
    image: customer4Image,
    rating: 5,
    message: 'Clear communication and excellent service from start to finish.',
  },
]

function CustomerReviews() {
  const [activeReviewIndex, setActiveReviewIndex] = useState(0)
  const averageRating = (
    reviews.reduce((total, review) => total + review.rating, 0) / reviews.length
  ).toFixed(1)
  const activeReview = reviews[activeReviewIndex]

  const showPreviousReview = () => {
    setActiveReviewIndex((index) => (index - 1 + reviews.length) % reviews.length)
  }

  const showNextReview = () => {
    setActiveReviewIndex((index) => (index + 1) % reviews.length)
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
                <p className="text-2xl font-extrabold text-black">{averageRating}/5</p>
                <div className="flex -space-x-2" aria-hidden="true">
                  {reviews.map((review) => (
                    <span
                      key={review.id}
                      className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border-2 border-[#F7CF21] bg-white text-[8px] font-bold text-black"
                    >
                      {review.image ? (
                        <img src={review.image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        review.name
                          .split(' ')
                          .map((part) => part[0])
                          .join('')
                      )}
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-sm text-gray-800">Sample customer rating</p>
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
              Sample reviews for preview only; these are not real customer reviews.
            </p>

            <div className="mt-6 min-h-40">
              <ReviewCard
                name={activeReview.name}
                rating={activeReview.rating}
                message={activeReview.message}
                image={activeReview.image}
              />
            </div>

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
          </div>
        </div>
      </div>
    </section>
  )
}

export default CustomerReviews
