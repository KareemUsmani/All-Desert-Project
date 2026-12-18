import './style.css'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay } from 'swiper/modules'
import CommonButton from '../button'
import CategoryCard from './index.jsx'
import axiosInstance from '../../utils/axiosInstance'
import { resolveImageUrl } from '../../utils/productUtils'
import refrigeratorImage from '../../assets/slide 5.webp'
import airConditionerImage from '../../assets/slide 2.webp'
import washerImage from '../../assets/slide 4.webp'
import dryerImage from '../../assets/slide 3.webp'
import fanImage from '../../assets/slide 1.webp'

const fallbackCategories = [
  { id: 'refrigerators', name: 'Refrigerators', image: refrigeratorImage, to: '/market-place' },
  { id: 'air-conditioners', name: 'Air Conditioners', image: airConditionerImage, to: '/market-place' },
  { id: 'washers', name: 'Washers', image: washerImage, to: '/market-place' },
  { id: 'dryers', name: 'Dryers', image: dryerImage, to: '/market-place' },
  { id: 'fan', name: 'Fan', image: fanImage, to: '/market-place' },
]

const imageForCategory = (name = '', storedImage = '') => {
  const uploaded = resolveImageUrl(storedImage)
  if (uploaded) return uploaded

  const value = name.toLowerCase()
  if (value.includes('refrigerator') || value.includes('fridge')) return refrigeratorImage
  if (value.includes('air condition') || value.includes('air-conditioner')) return airConditionerImage
  if (value.includes('washer') || value.includes('washing')) return washerImage
  if (value.includes('dryer')) return dryerImage
  if (value.includes('fan')) return fanImage
  return washerImage
}

function CategorySection() {
  const swiperRef = useRef(null)
  const [categories, setCategories] = useState(fallbackCategories)

  useEffect(() => {
    let active = true

    async function loadCategories() {
      try {
        const response = await axiosInstance.get('/categories')
        if (!active) return

        if (response.data?.success === false) return

        const list = (response.data?.categories || []).filter(
          (category) => category.isActive !== false && category.name
        )

        if (list.length === 0) return

        setCategories(
          list.map((category) => ({
            id: String(category._id),
            name: category.name,
            image: imageForCategory(category.name, category.image),
            to: `/market-place?category=${category._id}`,
          }))
        )
      } catch (error) {
        console.error('Home categories API error:', error)
      }
    }

    loadCategories()

    return () => {
      active = false
    }
  }, [])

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
            loop={categories.length > 2}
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
                <Link
                  to={category.to}
                  className="block h-full rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7CF21]"
                  aria-label={`Shop ${category.name}`}
                >
                  <CategoryCard name={category.name} image={category.image} />
                </Link>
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
