import logo from '../../assets/logo.webp'

function AuthImagePanel({ backgroundImage, dimBackground = true, className = '' }) {
  const imageLayer = dimBackground
    ? `linear-gradient(rgba(18, 14, 24, 0.78), rgba(18, 14, 24, 0.78)), url("${backgroundImage}")`
    : `url("${backgroundImage}")`

  return (
    <section
      aria-label="All Desert Appliance"
      className={`relative hidden min-h-screen items-center justify-center bg-cover bg-center p-10 md:flex ${className}`}
      style={{ backgroundImage: imageLayer }}
    >
      <div className="flex h-64 w-64 items-center justify-center rounded-full bg-white p-6 shadow-2xl lg:h-72 lg:w-72">
        <img src={logo} alt="All Desert Appliance" className="w-full object-contain" />
      </div>
    </section>
  )
}

export default AuthImagePanel
