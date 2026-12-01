import Hero from '../../components/hero'
import CategorySection from '../../components/category-card/CategorySection.jsx'
import PromoSection from '../../components/promo-section'
import PopularProducts from '../../components/popular-products'
import FeaturedItems from '../../components/featured-items'
import CustomerReviews from '../../components/customer-reviews'

function Home() {
  return (
    <>
      <Hero />
      <CategorySection />
      <PromoSection />
      <PopularProducts />
      <FeaturedItems />
      <CustomerReviews />
    </>
  )
}

export default Home