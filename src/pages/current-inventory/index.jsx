import { Link } from 'react-router-dom'
import ContactSection from '../../components/contact-section'
import MarketplaceBanner from '../../components/marketplace-banner'
import ProductCard from '../../components/product-card'
import chicRetroRefrigerator from '../../assets/chic-retro-refrigerator.jpg'
import lgSideBySideRefrigerator from '../../assets/lg-27-cu-ft-side-by-side-refrigerator.jpg'
import savedRefrigerator from '../../assets/saved-refrigerator.jpg'
import { productCatalog } from '../../data/products'

const productImagesById = Object.fromEntries(
  productCatalog.map(({ id, image }) => [id, image]),
)

const createProduct = (id, image, imageAlt, name = 'Product Name Here') => ({
  id,
  name,
  image,
  imageAlt,
  description: 'Lorem ipsum dummy...',
  price: 863,
  compareAtPrice: 963,
})

const inventorySections = [
  {
    title: 'Refrigerators',
    products: [
      createProduct('refrigerator-1', chicRetroRefrigerator, 'Chic retro refrigerator', 'Chic Retro Refrigerator'),
      createProduct('refrigerator-2', lgSideBySideRefrigerator, 'LG side-by-side refrigerator', 'LG 27 cu. ft. Side-by-Side Refrigerator'),
      createProduct('refrigerator-3', savedRefrigerator, 'Refrigerator', 'Refrigerator'),
      createProduct('refrigerator-4', productImagesById['american-fridge-wine-cooler'], 'American-style fridge freezer with wine cooler', 'American Style Fridge Freezer with Wine Cooler'),
      createProduct('refrigerator-5', chicRetroRefrigerator, 'Chic retro refrigerator', 'Refrigerator with Open Shelves'),
      createProduct('refrigerator-6', lgSideBySideRefrigerator, 'LG side-by-side refrigerator', 'Side-by-Side Refrigerator'),
      createProduct('refrigerator-7', savedRefrigerator, 'Refrigerator', 'Side-by-Side Refrigerator'),
      createProduct('refrigerator-8', productImagesById['american-fridge-wine-cooler'], 'American-style fridge freezer with wine cooler', 'Refrigerator'),
    ],
  },
  {
    title: 'Washers',
    products: [
      createProduct('washer-1', productImagesById['lg-8kg-front-load-washer'], 'LG 8kg front-load washer', 'LG 8kg Front-Load Washer with Steam Plus'),
      createProduct('washer-2', productImagesById['lg-signature-smart-washer'], 'LG Signature smart front-load washer', 'LG Signature 5.8 cu. ft. Smart Front-Load Washer'),
      createProduct('washer-3', productImagesById['off-grid-portable-washer'], 'Off-grid portable washing machine', 'Off-Grid Portable Washing Machine'),
      createProduct('washer-4', productImagesById['panasonic-top-load-washer'], 'Panasonic top-load washer', 'Panasonic Top-Load Washer'),
      createProduct('washer-5', productImagesById['samsung-front-load-washer'], 'Samsung front-load washer', 'Samsung Front-Load Washer'),
      createProduct('washer-6', productImagesById['samsung-black-washer-dryer-set'], 'Samsung black stacked washer and dryer set', 'Samsung Stacked Washer & Dryer Set - Black'),
      createProduct('washer-7', productImagesById['samsung-white-washer-dryer-set'], 'Samsung white stacked washer and dryer set', 'Samsung Stacked Washer & Dryer Set - White'),
      createProduct('washer-8', productImagesById['lg-8kg-front-load-washer'], 'LG 8kg front-load washer', 'LG 8kg Front-Load Washer with Steam Plus'),
    ],
  },
  {
    title: 'Dryers',
    products: [
      createProduct('dryer-1', productImagesById['compact-tumble-dryer'], 'Compact tumble dryer', 'Compact Tumble Dryer'),
      createProduct('dryer-2', productImagesById['koolmore-ventless-dryer'], 'KoolMore ventless electric dryer', 'KoolMore Ventless Electric Dryer'),
      createProduct('dryer-3', productImagesById['portable-clothes-dryer'], 'Portable clothes dryer', '1.5 cu. ft. Portable Clothes Dryer (120V)'),
      createProduct('dryer-4', productImagesById['samsung-black-washer-dryer-set'], 'Samsung black stacked washer and dryer set', 'Samsung Stacked Washer & Dryer Set - Black'),
      createProduct('dryer-5', productImagesById['samsung-white-washer-dryer-set'], 'Samsung white stacked washer and dryer set', 'Samsung Stacked Washer & Dryer Set - White'),
      createProduct('dryer-6', productImagesById['compact-tumble-dryer'], 'Compact tumble dryer', 'Compact Tumble Dryer'),
      createProduct('dryer-7', productImagesById['koolmore-ventless-dryer'], 'KoolMore ventless electric dryer', 'KoolMore Ventless Electric Dryer'),
      createProduct('dryer-8', productImagesById['portable-clothes-dryer'], 'Portable clothes dryer', '1.5 cu. ft. Portable Clothes Dryer (120V)'),
    ],
  },
]

function CurrentInventory() {
  return (
    <main>
      <MarketplaceBanner />

      <section className="bg-white px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <header className="mb-12 text-center">
            <h1 className="mb-5 text-3xl font-bold text-gray-950 sm:text-4xl">
              Current Inventory
            </h1>
            <p className="mb-6 text-sm text-gray-700 sm:text-base">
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
            <p className="mx-auto mb-6 max-w-5xl text-xs leading-5 text-gray-700 sm:text-sm">
              Or check out our gallery here to see some of our quality used /
              reconditioned appliances for sale. Check back with us regularly
              to see our newest inventory. Looking for something specific? Give
              us a call and we can help!
            </p>
            <a
              href="tel:+923338185347"
              className="inline-flex items-center gap-3 rounded bg-[#F7CF21] px-5 py-2 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              Call Us <i aria-hidden="true" className="ri-arrow-right-line"></i>
            </a>
            <p className="mt-6 text-center text-[10px] font-semibold uppercase leading-5 text-gray-900">
              <Link to="/market-place" className="hover:underline">
                Click here to see our inventory of new &apos;open-box&apos;
                dishwashers, refrigerators, and stoves that we currently have
                in stock!!!
              </Link>
            </p>
          </header>

          <div className="space-y-10">
            {inventorySections.map((section) => (
              <section key={section.title}>
                <h2 className="mb-5 text-2xl font-bold text-gray-950 sm:text-3xl">
                  {section.title}
                </h2>
                <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-4 sm:gap-4">
                  {section.products.map((product) => (
                    <ProductCard
                      key={product.id}
                      {...product}
                      badge="Inventory"
                      buttonText="Shop Now"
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

export default CurrentInventory
