import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './style.css'
import CommonButton from '../button'
import heroSlideOne from '../../assets/bg-slide (1).webp'
import heroSlideTwo from '../../assets/bg-slide (2).webp'
import heroSlideThree from '../../assets/bg-slide (3).webp'

const heroSlides = [heroSlideOne, heroSlideTwo, heroSlideThree]
const slideOrder = [0, 1, 2, 1]

function Hero() {
  const navigate = useNavigate()
  const [sequenceIndex, setSequenceIndex] = useState(0)
  const activeSlide = slideOrder[sequenceIndex]

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setSequenceIndex((currentIndex) => (currentIndex + 1) % slideOrder.length)
    }, 5000)

    return () => window.clearInterval(intervalId)
  }, [])

  const heading = {
    appliance: 'APPLIANCE',
    repair: 'REPAIR',
    sales: 'SALES',
    parts: 'PARTS !',
  }
  const description = 'All Brands & Models Fast & Reliable Service'

  return (
    <section className="hero-section flex w-full items-center">
      <div aria-hidden="true" className="hero-slideshow">
        {heroSlides.map((slide, index) => (
          <img
            key={slide}
            src={slide}
            alt=""
            className="hero-slide"
            style={{ transform: `translateX(${(index - activeSlide) * 100}%)` }}
          />
        ))}
      </div>

      <div className="content relative z-10 flex w-full flex-col items-start gap-8 px-8 py-12 md:px-16 lg:px-32">
        <div className="max-w-2xl md:flex-1">
          <h1 className="mb-4 text-3xl font-bold leading-tight text-white sm:text-4xl md:text-4xl lg:text-6xl">
            {heading.appliance}
            <span className="text-[#F7CF21]"> {heading.repair}<br /> {heading.sales}</span>,
            &amp; <span className="text-[#F7CF21]"> {heading.parts}</span>
          </h1>

          <h2 className="text-sm font-bold text-gray-300 sm:text-base md:text-lg lg:text-xl">
            {description}
          </h2>
        </div>

        <div className="btns flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
          <CommonButton
            type="button"
            onClick={() => {
              window.location.href = 'tel:+923338185347'
            }}
            className="w-full rounded border border-[#F7CF21] bg-[#F7CF21] px-4 py-2 text-sm transition-colors hover:border-yellow-400 hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto sm:whitespace-nowrap sm:px-6 sm:text-base"
          >
            Call Us <i aria-hidden="true" className="ri-arrow-right-long-fill"></i>
          </CommonButton>
          <CommonButton
            type="button"
            onClick={() => navigate('/appliance-repairs')}
            className="w-full rounded border border-[#F7CF21] bg-[#F7CF21] px-4 py-2 text-sm transition-colors hover:border-yellow-400 hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto sm:whitespace-nowrap sm:px-6 sm:text-base"
          >
            Book An Appointement <i aria-hidden="true" className="ri-arrow-right-long-fill"></i>
          </CommonButton>
        </div>
      </div>

      <div className="hero-pagination" role="group" aria-label="Choose hero image">
        {heroSlides.map((slide, index) => (
          <button
            key={slide}
            type="button"
            aria-label={`Show slide ${index + 1}`}
            aria-pressed={activeSlide === index}
            onClick={() => setSequenceIndex(index)}
            className={`hero-pagination-dot${activeSlide === index ? ' is-active' : ''}`}
          />
        ))}
      </div>
    </section>
  )
}

export default Hero
