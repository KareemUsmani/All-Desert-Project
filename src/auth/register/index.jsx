import { Link, useNavigate } from 'react-router-dom'
import logo from '../../assets/logo.png'
import applianceImage from '../../assets/image.png'
import AuthImagePanel from '../../components/auth-image-panel'
import CommonButton from '../../components/button'

function Register() {
  const navigate = useNavigate()

  const handleRegister = (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    navigate('/otp-verification', { state: { email: formData.get('email') } })
  }

  return (
    <main className="grid min-h-screen bg-white md:grid-cols-2">
      <AuthImagePanel backgroundImage={applianceImage} />

      <section className="flex min-h-screen items-center justify-center px-6 py-8 sm:px-12">
        <div className="w-full max-w-md">
          <Link to="/" aria-label="All Desert Appliance home" className="mx-auto mb-8 block w-32 sm:mb-10">
            <img src={logo} alt="All Desert Appliance" className="w-full object-contain" />
          </Link>

          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Register</h1>
          </div>

          <form className="space-y-5" onSubmit={handleRegister}>
            <div>
              <label htmlFor="register-username" className="mb-1.5 block text-xs font-medium text-gray-600">Username</label>
              <div className="flex items-center rounded-md border border-gray-300 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
                <span aria-hidden="true" className="px-3 text-orange-500">@</span>
                <input
                  id="register-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  placeholder="Choose a username"
                  className="min-w-0 flex-1 rounded-r-md py-2.5 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="register-email" className="mb-1.5 block text-xs font-medium text-gray-600">Email</label>
              <div className="flex items-center rounded-md border border-gray-300 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
                <span aria-hidden="true" className="px-3 text-orange-500">@</span>
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  className="min-w-0 flex-1 rounded-r-md py-2.5 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="register-password" className="mb-1.5 block text-xs font-medium text-gray-600">Password</label>
              <div className="flex items-center rounded-md border border-gray-300 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
                <span aria-hidden="true" className="px-3 text-orange-500">*</span>
                <input
                  id="register-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  placeholder="Create a password"
                  className="min-w-0 flex-1 rounded-r-md py-2.5 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
              </div>
            </div>

            <CommonButton
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded bg-[#F7CF21] px-4 py-3 font-semibold text-gray-900 transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600"
            >
              Register <span aria-hidden="true">→</span>
            </CommonButton>
          </form>

          <p className="mt-6 text-center text-sm text-gray-700">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-orange-600 hover:text-orange-700">
              Login here
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default Register
