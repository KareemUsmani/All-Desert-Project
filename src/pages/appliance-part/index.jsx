import MarketplaceBanner from '../../components/marketplace-banner'
import ContactSection from '../../components/contact-section'
import partsImage from '../../assets/image 15.png'

function AppliancePart() {
  return (
    <main>
      <MarketplaceBanner />
      <section className="bg-white px-4 py-10 sm:px-6 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-8 md:grid-cols-2 md:gap-12">
          <div>
            <h1 className="mb-4 text-3xl font-bold leading-tight text-gray-950 sm:text-4xl">
              Appliance Parts
            </h1>
            <p className="text-sm leading-6 text-gray-700 sm:text-base">
              At All Desert Appliance, we have an extensive inventory of
              appliance parts for all major appliances, including motors, drain
              pumps, fuses, thermostats, transmissions, and control boards.
              If we don&apos;t have what you need in stock, we can order it for
              you overnight. We also offer repair services for motherboards.
              We can handle everything at a great price!
            </p>
            <a
              href="tel:+923338185347"
              className="mt-6 inline-flex items-center gap-3 rounded bg-[#F7CF21] px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              Call Us <i aria-hidden="true" className="ri-arrow-right-line"></i>
            </a>
          </div>

          <img
            src={partsImage}
            alt="Replacement parts for household appliances"
            className="mx-auto h-auto w-full max-w-lg object-contain"
          />
        </div>
      </section>
      <ContactSection />
    </main>
  )
}

export default AppliancePart
