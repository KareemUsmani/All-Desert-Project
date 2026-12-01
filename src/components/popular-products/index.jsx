import ProductCard from '../product-card'
import { productCatalog } from '../../data/products'

const productsById = Object.fromEntries(productCatalog.map((product) => [product.id, product]))

const products = [
  {
    ...productsById['american-fridge-wine-cooler'],
    currentBid: 863,
    buyNowPrice: 6000,
    timeLeft: '1d : 9h : 12m : 23s',
    bids: 32,
  },
  {
    ...productsById['lg-signature-smart-washer'],
    currentBid: 863,
    buyNowPrice: 6000,
    timeLeft: '1d : 9h : 12m : 23s',
    bids: 32,
  },
  {
    ...productsById['samsung-black-washer-dryer-set'],
    currentBid: 863,
    buyNowPrice: 6000,
    timeLeft: '1d : 9h : 12m : 23s',
    bids: 32,
  },
]

function PopularProducts() {
  return (
    <section className="w-full bg-gray-50 px-4 py-14 sm:px-6 sm:py-16 md:px-8 lg:px-16">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-9 text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl">
            Most Popular
          </h2>
          <div aria-hidden="true" className="mx-auto mt-3 h-1 w-14 rounded-full bg-[#F7CF21]" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default PopularProducts
