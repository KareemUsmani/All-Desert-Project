import ProductCard from '../product-card'
import { productCatalog } from '../../data/products'

const productsById = Object.fromEntries(productCatalog.map((product) => [product.id, product]))

const featuredProducts = [
  {
    ...productsById['american-fridge-wine-cooler'],
    description: 'Spacious storage for your groceries.',
    price: 1299,
    compareAtPrice: undefined,
  },
  {
    ...productsById['panasonic-top-load-washer'],
    description: 'A practical washer for everyday laundry.',
    price: 863,
    compareAtPrice: undefined,
  },
  {
    ...productsById['lg-8kg-front-load-washer'],
    description: 'Reliable cleaning with a front-load design.',
    price: 863,
    compareAtPrice: undefined,
  },
  {
    ...productsById['compact-tumble-dryer'],
    description: 'Dry your laundry quickly and conveniently.',
    price: 863,
    compareAtPrice: undefined,
  },
]

function FeaturedItems() {
  return (
    <section className="w-full bg-gray-50 px-4 py-12 sm:px-6 md:px-8 lg:px-16">
      <div className="mx-auto w-full max-w-7xl">
        <h2 className="text-center text-2xl font-extrabold text-black sm:text-3xl">
          Featured Items
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              {...product}
              badge="Featured"
              buttonText="View Details"
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturedItems
