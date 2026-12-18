import ContactSection from '../../components/contact-section'
import MarketplaceBanner from '../../components/marketplace-banner'
import FinancingForm from '../../components/financing-form'
import acimaPurchaseOption from '../../assets/image (9).webp'
import acimaApplyOption from '../../assets/image (10).webp'
import refrigeratorCustomers from '../../assets/image (11).webp'
import americanFirstFinance from '../../assets/image (12).webp'
import refrigeratorDelivery from '../../assets/image (13).webp'
import koalafiPaymentOptions from '../../assets/image (14).webp'
import koalafiBanner from '../../assets/image 16.webp'

function ApplianceFinance() {
  return (
    <main>
      <MarketplaceBanner />

      <section className="bg-white px-4 py-10 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <header className="text-center">
            <h1 className="mb-4 text-3xl font-bold leading-tight text-gray-950 sm:text-4xl">
              Easy Financing Available! No Credit Needed!
            </h1>
            <p className="text-base font-semibold leading-7 text-gray-800 sm:text-lg">
              We offer financing options to help you get the appliances you need.
            </p>
            <a
              href="tel:+923338185347"
              className="mt-5 inline-flex items-center gap-2 rounded bg-[#F7CF21] px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              Call Us <i aria-hidden="true" className="ri-arrow-right-line"></i>
            </a>
          </header>

          <div className="mx-auto mt-10 grid max-w-6xl gap-8 md:grid-cols-2 md:gap-10">
            <img
              src={acimaPurchaseOption}
              alt="Acima 90-day purchase option with no credit needed"
              className="block h-auto w-full"
              loading="lazy"
            />
            <img
              src={acimaApplyOption}
              alt="Acima no-credit-needed financing with an apply-now option"
              className="block h-auto w-full"
              loading="lazy"
            />
            <img
              src={refrigeratorCustomers}
              alt="Customers choosing a refrigerator in an appliance store"
              className="block h-auto w-full"
              loading="lazy"
            />
            <img
              src={americanFirstFinance}
              alt="American First Finance approval and payment options"
              className="block h-auto w-full"
              loading="lazy"
            />
            <div>
              <img
                src={refrigeratorDelivery}
                alt="Technicians delivering a refrigerator"
                className="block aspect-[1.18] w-full object-cover"
                loading="lazy"
              />
              <img
                src={koalafiBanner}
                alt="Koalafi flexible payment options"
                className="block h-auto w-full"
                loading="lazy"
              />
            </div>
            <img
              src={koalafiPaymentOptions}
              alt="Koalafi no-credit-needed flexible payment options"
              className="block h-auto w-full"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <FinancingForm />

      <ContactSection contentWidthClass="max-w-6xl" />
    </main>
  )
}

export default ApplianceFinance
