import { useNavigate } from 'react-router-dom'
import CommonButton from '../button'

function PromoCard({
  title,
  description,
  image,
  buttonText,
  to,
  className = '',
  contentClassName = 'items-start justify-end',
}) {
  const navigate = useNavigate()

  return (
    <article className={`group relative min-h-[220px] overflow-hidden rounded bg-gray-950 shadow-md ${className}`}>
      <img
        src={image}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        alt={title}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
      <div className={`absolute inset-0 z-10 flex flex-col p-5 text-white sm:p-7 ${contentClassName}`}>
        <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
        <p className="mt-2 max-w-sm text-sm text-gray-100">{description}</p>
        <CommonButton
          type="button"
          onClick={() => to && navigate(to)}
          className="mt-4 inline-flex items-center gap-3 rounded border border-[#F7CF21] bg-[#F7CF21] px-5 py-2 font-semibold text-black transition-colors hover:border-white hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {buttonText} <i aria-hidden="true" className="ri-arrow-right-long-fill"></i>
        </CommonButton>
      </div>
    </article>
  )
}

export default PromoCard
