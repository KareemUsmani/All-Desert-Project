import { Link } from 'react-router-dom'
import { useState } from 'react'
import applianceImage from '../../assets/image.png'
import logo from '../../assets/logo.png'
import AuthImagePanel from '../../components/auth-image-panel'
import CommonButton from '../../components/button'

function NewPassword() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  return (
    <main className="grid min-h-screen bg-white md:grid-cols-2">
      <AuthImagePanel
        backgroundImage={applianceImage}
      />

      <section className="relative flex min-h-screen items-center justify-center px-6 py-16 sm:px-12">

        <div className="w-full max-w-md">
          <Link to="/" aria-label="All Desert Appliance home" className="mx-auto mb-12 block w-32 sm:mb-14">
            <img src={logo} alt="All Desert Appliance" className="w-full object-contain" />
          </Link>

          <h1 className="text-center text-3xl font-extrabold tracking-tight text-gray-900">
            Set New Password
          </h1>
          <p className="mt-2 text-center text-xs leading-5 text-gray-500">
            Enter your new password to complete the reset process
          </p>

          <form className="mt-6 space-y-3" onSubmit={(event) => event.preventDefault()}>
            <div>
              <label htmlFor="new-password" className="mb-1 block text-[11px] text-gray-500">
                Password
              </label>
              <div className="flex items-center rounded-lg border border-gray-300 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
                <i aria-hidden="true" className="ri-lock-password-line px-3 text-orange-500"></i>
                <input
                  id="new-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter new password"
                  className="min-w-0 flex-1 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
                <CommonButton
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={`${showPassword ? 'Hide' : 'Show'} password`}
                  className="px-3 text-lg text-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                >
                  <i aria-hidden="true" className={showPassword ? 'ri-eye-line' : 'ri-eye-off-line'}></i>
                </CommonButton>
              </div>
            </div>

            <div>
              <label htmlFor="confirm-password" className="mb-1 block text-[11px] text-gray-500">
                Confirm Password
              </label>
              <div className="flex items-center rounded-lg border border-gray-300 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
                <i aria-hidden="true" className="ri-lock-password-line px-3 text-orange-500"></i>
                <input
                  id="confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Confirm new password"
                  className="min-w-0 flex-1 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
                <CommonButton
                  onClick={() => setShowConfirmPassword((visible) => !visible)}
                  aria-label={`${showConfirmPassword ? 'Hide' : 'Show'} confirm password`}
                  className="px-3 text-lg text-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                >
                  <i aria-hidden="true" className={showConfirmPassword ? 'ri-eye-line' : 'ri-eye-off-line'}></i>
                </CommonButton>
              </div>
            </div>

            <div className="pt-3">
              <CommonButton
                type="submit"
                className="w-full rounded bg-[#F7CF21] px-4 py-3 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600"
                text="Save New Password"
              />
            </div>
          </form>

          <p className="mt-5 text-center text-xs text-gray-500">
            Remember old password?{' '}
            <Link to="/login" className="font-medium text-orange-600 hover:text-orange-700">
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default NewPassword