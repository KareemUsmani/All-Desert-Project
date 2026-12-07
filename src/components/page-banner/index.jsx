function PageBanner({ title, subtitle }) {
  return (
    <section className="w-full bg-[#FBEBA0]">
      <div className="mx-auto flex max-w-[84rem] flex-col items-center justify-center px-4 py-10 text-center sm:px-6 sm:py-12 lg:px-8">
        <h1
          className="text-4xl font-semibold tracking-tight text-[#5f5220] sm:text-5xl"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {title}
        </h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm text-[#7a6a2e] sm:text-base">{subtitle}</p>}
      </div>
    </section>
  )
}

export default PageBanner
