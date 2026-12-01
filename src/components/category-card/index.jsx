function CategoryCard({ name, image }) {
  return (
    <article className="group h-full overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-yellow-300 hover:shadow-lg sm:p-4">
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-stone-50 to-gray-100 p-4">
        <img
          src={image}
          className="block h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
          alt={name}
          loading="lazy"
        />
      </div>
      <h3 className="mt-4 text-center text-base font-bold text-gray-900 sm:text-lg">
        {name}
      </h3>
    </article>
  )
}

export default CategoryCard