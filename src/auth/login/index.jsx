import { Link } from 'react-router-dom'
import logo from '../../assets/logo.png'
import applianceImage from '../../assets/image.png'
import AuthImagePanel from '../../components/auth-image-panel'
import CommonButton from '../../components/button'

function Login() {
  return (
    <main className="grid min-h-screen bg-white md:grid-cols-2">
      <AuthImagePanel backgroundImage={applianceImage} />

      <section className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-md">
          <Link to="/" aria-label="All Desert Appliance home" className="mx-auto mb-12 block w-32 sm:mb-14">
            <img src={logo} alt="All Desert Appliance" className="w-full object-contain" />
          </Link>

          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Login</h1>
            <p className="mt-2 text-sm text-gray-500">Welcome back to All Desert Appliance.</p>
          </div>

          <div className="space-y-5">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-600">Email</label>
              <div className="flex items-center rounded-md border border-gray-300 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
                <span aria-hidden="true" className="px-3 text-orange-500">@</span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="min-w-0 flex-1 rounded-r-md py-3 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label htmlFor="password" className="block text-sm font-medium text-gray-600">Password</label>
                <Link to="/forgot-password" className="text-xs font-medium text-orange-600 hover:text-orange-700">
                  Forgot password?
                </Link>
              </div>
              <div className="flex items-center rounded-md border border-gray-300 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
                <span aria-hidden="true" className="px-3 text-orange-500">*</span>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="min-w-0 flex-1 rounded-r-md py-3 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
              </div>
            </div>

            <CommonButton
              type="button"
              className="flex w-full items-center justify-center gap-3 rounded bg-[#F7CF21] px-4 py-3 font-semibold text-gray-900 transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600"
            >
              Sign In <span aria-hidden="true">→</span>
            </CommonButton>
          </div>

          <p className="mt-8 text-center text-sm text-gray-700">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-medium text-orange-600 hover:text-orange-700">
              Register Your Account
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default Login