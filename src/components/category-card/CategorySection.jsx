import './style.css'
import { useRef } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay } from 'swiper/modules'
import CommonButton from '../button'
import CategoryCard from './index.jsx'
import refrigeratorImage from '../../assets/slide 5.png'
import airConditionerImage from '../../assets/slide 2.png'
import washerImage from '../../assets/slide 4.png'
import dryerImage from '../../assets/slide 3.png'
import fanImage from '../../assets/slide 1.png'

const categories = [
  { id: 'refrigerators', name: 'Refrigerators', image: refrigeratorImage },
  { id: 'air-conditioners', name: 'Air Conditioners', image: airConditionerImage },
  { id: 'washers', name: 'Washers', image: washerImage },
  { id: 'dryers', name: 'Dryers', image: dryerImage },
  { id: 'fan', name: 'Fan', image: fanImage },
]

function CategorySection() {
  const swiperRef = useRef(null)

  return (
    <section className="sliders-section px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-9 text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl">
            Shop by Category
          </h2>
        </div>

        <div className="category-carousel relative">
          <CommonButton
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="Previous categories"
            className="category-arrow category-arrow-previous"
          >
            <i aria-hidden="true" className="ri-arrow-left-s-line"></i>
          </CommonButton>
          <Swiper
            className="category-swiper"
            aria-label="Appliance categories"
            modules={[Autoplay]}
            onSwiper={(swiper) => {
              swiperRef.current = swiper
            }}
            autoplay={{
              delay: 4000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            speed={650}
            spaceBetween={20}
            slidesPerView={1.15}
            loop
            breakpoints={{
              480: {
                slidesPerView: 2,
              },
              768: {
                slidesPerView: 3,
              },
              1024: {
                slidesPerView: 4,
              },
            }}
          >
            {categories.map((category) => (
              <SwiperSlide key={category.id}>
                <CategoryCard name={category.name} image={category.image} />
              </SwiperSlide>
            ))}
          </Swiper>
          <CommonButton
            onClick={() => swiperRef.current?.slideNext()}
            aria-label="Next categories"
            className="category-arrow category-arrow-next"
          >
            <i aria-hidden="true" className="ri-arrow-right-s-line"></i>
          </CommonButton>
        </div>
      </div>
    </section>
  )
}

export default CategorySection
