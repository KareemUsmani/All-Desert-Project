function ReviewCard({ name, rating, message, image }) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')

  return (
    <article className="flex items-start gap-4">
      {image ? (
        <img
          src={image}
          alt={`${name}, sample reviewer`}
          className="h-20 w-20 shrink-0 rounded-lg object-cover shadow-sm sm:h-24 sm:w-24"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-white text-xl font-bold text-black shadow-sm sm:h-24 sm:w-24"
        >
          {initials}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            role="img"
            aria-label={`${rating} out of 5 stars`}
            className="whitespace-nowrap text-lg leading-none text-black"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <span key={index} aria-hidden="true">
                {index < rating ? '★' : '☆'}
              </span>
            ))}
          </span>
          <span className="text-xs text-gray-700">{rating}.0/5</span>
        </div>
        <p className="mt-2 text-sm italic leading-5 text-gray-800">
          “{message}”
        </p>
        <div className="mt-3">
          <h3 className="text-sm font-semibold text-black">{name}</h3>
          <p className="text-xs text-gray-700">Sample homeowner</p>
        </div>
      </div>
    </article>
  )
}

export default ReviewCard
