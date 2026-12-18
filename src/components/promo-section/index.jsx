import PromoCard from '../promo-card'
import repairImage from '../../assets/image 1.webp'
import laundryImage from '../../assets/image 2.webp'
import refrigeratorImage from '../../assets/image 3.webp'

const promotions = [
  {
    id: 'appliance-repair',
    title: 'Appliance Repair',
    image: repairImage,
    buttonText: 'Book An Appointment',
    to: '/appliance-repairs',
    className: 'md:row-span-2 md:min-h-[500px]',
  },
  {
    id: 'washer-dryer',
    title: 'Washer & Dryer Sets',
    image: laundryImage,
    buttonText: 'View All',
    to: '/market-place?search=washer',
    contentClassName: 'items-end justify-center text-right',
  },
  {
    id: 'refrigerators',
    title: 'Refrigerators',
    image: refrigeratorImage,
    buttonText: 'View All',
    to: '/market-place?search=refrigerator',
  },
]

function PromoSection() {
  return (
    <section className="w-full bg-gray-50 px-4 py-12 sm:px-6 md:px-16 lg:px-32">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-3 md:grid-cols-2 md:grid-rows-2">
        {promotions.map((promotion) => (
          <PromoCard key={promotion.id} {...promotion} />
        ))}
      </div>
    </section>
  )
}

export default PromoSection
