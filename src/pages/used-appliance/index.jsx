import { Link } from 'react-router-dom'
import ContactSection from '../../components/contact-section'
import MarketplaceBanner from '../../components/marketplace-banner'
import inventoryImage from '../../assets/image (8).png'
import qualityImage from '../../assets/image (7).png'

function UsedAppliance() {
  return (
    <main>
      <MarketplaceBanner />

      <section className="bg-white px-4 py-10 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="grid items-start gap-8 md:grid-cols-2 md:gap-12">
            <div>
              <h1 className="mb-4 text-3xl font-bold leading-tight text-gray-950 sm:text-4xl">
                Used Appliances
              </h1>
              <p className="mb-4 text-sm leading-6 text-gray-700 sm:text-base">
                All Desert Appliance offers a large selection of quality used /
                reconditioned appliances from many major brands including, but
                not limited to Samsung, LG, Maytag, Whirlpool, Kenmore,
                KitchenAid, GE, Frigidaire and many more! Appliances can be
                purchased separately, or in pairs. We can even create a home/
                condo/apartment package for you! Our reconditioned appliances
                come with a 90-day warranty. Refrigerators come with a 1-year
                warranty on the compressor. Delivery is available for a small
                fee.
              </p>
              <p className="text-sm leading-6 text-gray-700 sm:text-base">
                As a consumer, it&apos;s important to know the difference
                between a used appliance and a reconditioned appliance. At All
                Desert Appliance, every appliance we sell has been
                reconditioned, which means we clean, disinfect, disassemble,
                wash interiors, replace any worn or broken parts and lubricate
                all moving parts. We completely clean and remove any and all
                lint from dryers, ensuring you and your family&apos;s safety.
                (Did you know, the #1 fire hazard is from dryer lint?!)
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                <a
                  href="tel:+923338185347"
                  className="inline-flex items-center gap-3 rounded bg-[#F7CF21] px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  Call Us <i aria-hidden="true" className="ri-arrow-right-line"></i>
                </a>
                <Link
                  to="/market-place"
                  className="inline-flex items-center gap-3 rounded bg-[#F7CF21] px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  Check Out Our Current Inventory
                  <i aria-hidden="true" className="ri-arrow-right-line"></i>
                </Link>
              </div>
            </div>

            <div className="relative aspect-[0.9] w-full overflow-hidden">
              <img
                src={inventoryImage}
                alt="Used washers and refrigerators in the showroom"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
              />
            </div>
          </div>

          <div className="mt-16 grid items-center gap-8 md:grid-cols-2 md:gap-12">
            <div className="relative aspect-[1.2] w-full overflow-hidden">
              <img
                src={qualityImage}
                alt="Two workers moving a used refrigerator"
                className="h-full w-full object-cover object-[70%_center]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
              />
            </div>

            <div>
              <h2 className="mb-5 text-3xl font-bold leading-tight text-gray-950 sm:text-4xl">
                Our Inventory Of Quality Used Appliances Include:
              </h2>
              <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-gray-700 sm:text-base">
                <li>Washing Machines (top loading and front loading)</li>
                <li>Dryers (both gas and electric)</li>
                <li>Refrigerator/Freezers</li>
                <li>Freezers</li>
                <li>Stoves/Ovens</li>
                <li>Dishwashers</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <ContactSection contentWidthClass="max-w-6xl" />
    </main>
  )
}

export default UsedAppliance
