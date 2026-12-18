import bannerImage from '../../assets/banner.webp'
import './style.css'

function MarketplaceBanner() {
  return (
    <section className="marketplace-banner" aria-label="All Desert Appliances">
      <img
        src={bannerImage}
        alt="All Desert Appliances"
        className="marketplace-banner__image"
      />
    </section>
  )
}

export default MarketplaceBanner
