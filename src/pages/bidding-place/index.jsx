import MarketplaceBanner from '../../components/marketplace-banner'
import ContactSection from '../../components/contact-section'
import ProductCard from '../../components/product-card'
import chicRetroRefrigerator from '../../assets/chic-retro-refrigerator.jpg'
import lgSideBySideRefrigerator from '../../assets/lg-27-cu-ft-side-by-side-refrigerator.jpg'
import savedRefrigerator from '../../assets/saved-refrigerator.jpg'
import { productCatalog } from '../../data/products'

const productImagesById = Object.fromEntries(
  productCatalog.map(({ id, image }) => [id, image]),
)

const createBidProduct = (id, image, name, index) => ({
  id,
  name,
  image,
  imageAlt: name,
  currentBid: 863,
  buyNowPrice: 6000,
  timeLeft: ['2h 15m', '5h 30m', '1d 4h', '18h 20m'][index % 4],
  bids: [12, 8, 21, 15][index % 4],
  detailTo: `/bidding-place-details?product=${id}`,
})

const biddingSections = [
  {
    title: 'Refrigerators',
    products: [
      createBidProduct('bid-refrigerator-1', chicRetroRefrigerator, 'Chic Retro Refrigerator', 0),
      createBidProduct('bid-refrigerator-2', lgSideBySideRefrigerator, 'LG 27 cu. ft. Side-by-Side Refrigerator', 1),
      createBidProduct('bid-refrigerator-3', savedRefrigerator, 'Side-by-Side Refrigerator', 2),
      createBidProduct('bid-refrigerator-4', productImagesById['american-fridge-wine-cooler'], 'American Style Fridge Freezer with Wine Cooler', 3),
      createBidProduct('bid-refrigerator-5', chicRetroRefrigerator, 'Refrigerator with Open Shelves', 4),
      createBidProduct('bid-refrigerator-6', lgSideBySideRefrigerator, 'Side-by-Side Refrigerator', 5),
      createBidProduct('bid-refrigerator-7', savedRefrigerator, 'Refrigerator', 6),
      createBidProduct('bid-refrigerator-8', productImagesById['american-fridge-wine-cooler'], 'American-Style Refrigerator', 7),
    ],
  },
  {
    title: 'Washers',
    products: [
      createBidProduct('bid-washer-1', productImagesById['lg-8kg-front-load-washer'], 'LG 8kg Front-Load Washer', 0),
      createBidProduct('bid-washer-2', productImagesById['lg-signature-smart-washer'], 'LG Signature Smart Washer', 1),
      createBidProduct('bid-washer-3', productImagesById['off-grid-portable-washer'], 'Off-Grid Portable Washing Machine', 2),
      createBidProduct('bid-washer-4', productImagesById['panasonic-top-load-washer'], 'Panasonic Top-Load Washer', 3),
      createBidProduct('bid-washer-5', productImagesById['samsung-front-load-washer'], 'Samsung Front-Load Washer', 4),
      createBidProduct('bid-washer-6', productImagesById['samsung-black-washer-dryer-set'], 'Samsung Stacked Washer & Dryer Set', 5),
      createBidProduct('bid-washer-7', productImagesById['samsung-white-washer-dryer-set'], 'Samsung White Washer & Dryer Set', 6),
      createBidProduct('bid-washer-8', productImagesById['lg-signature-smart-washer'], 'LG Signature Front-Load Washer', 7),
    ],
  },
  {
    title: 'Dryers',
    products: [
      createBidProduct('bid-dryer-1', productImagesById['compact-tumble-dryer'], 'Compact Tumble Dryer', 0),
      createBidProduct('bid-dryer-2', productImagesById['koolmore-ventless-dryer'], 'KoolMore Ventless Electric Dryer', 1),
      createBidProduct('bid-dryer-3', productImagesById['portable-clothes-dryer'], 'Portable Clothes Dryer', 2),
      createBidProduct('bid-dryer-4', productImagesById['samsung-black-washer-dryer-set'], 'Samsung Stacked Dryer', 3),
      createBidProduct('bid-dryer-5', productImagesById['samsung-white-washer-dryer-set'], 'Samsung White Dryer', 4),
      createBidProduct('bid-dryer-6', productImagesById['compact-tumble-dryer'], 'Compact Tumble Dryer', 5),
      createBidProduct('bid-dryer-7', productImagesById['koolmore-ventless-dryer'], 'KoolMore Electric Dryer', 6),
      createBidProduct('bid-dryer-8', productImagesById['portable-clothes-dryer'], 'Portable 120V Dryer', 7),
    ],
  },
]

function BiddingPlace() {
  return (
    <main>
      <MarketplaceBanner />

      <section className="bg-white px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <header className="mb-10 text-center">
            <h1 className="text-3xl font-bold text-gray-950 sm:text-4xl">
              Bidding Place
            </h1>
            <p className="mt-5 text-sm text-gray-700 sm:text-base">
              Come visit our store at{' '}
              <a
                href="https://maps.google.com/?q=67-710+Ramon+Road,+Cathedral+City,+CA"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                67-710 Ramon Road, Cathedral City, CA
              </a>
            </p>
            <p className="mx-auto mt-4 max-w-5xl text-xs leading-5 text-gray-700 sm:text-sm">
              Check out our gallery here to see some of our quality used / reconditioned appliances for sale.
              Check back with us regularly to see our newest inventory. Looking for something specific?
              Give us a call and we can help!
            </p>
            <a
              href="tel:+923338185347"
              className="mt-5 inline-flex items-center gap-2 rounded bg-[#F7CF21] px-5 py-2 text-sm font-semibold text-black transition-colors hover:bg-yellow-400"
            >
              Call Us <i aria-hidden="true" className="fa-solid fa-arrow-right-long"></i>
            </a>
          </header>

          <div className="space-y-10">
            {biddingSections.map((section) => (
              <section key={section.title}>
                <h2 className="mb-5 text-2xl font-bold text-gray-950 sm:text-3xl">
                  {section.title}
                </h2>
                <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                  {section.products.map((product) => (
                    <ProductCard
                      key={product.id}
                      {...product}
                      buttonText="Submit A Bid"
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>

      <ContactSection />
    </main>
  )
}

export default BiddingPlace