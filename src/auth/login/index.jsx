import axiosInstance from '../../utils/axiosInstance'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'

import logo from '../../assets/logo.webp'
import applianceImage from '../../assets/image.webp'
import AuthImagePanel from '../../components/auth-image-panel'
import CommonButton from '../../components/button'

const validationSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email('Please enter a valid email address')
    .required('Email is required'),

  password: Yup.string()
    .required('Password is required'),
})

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const adminRequired = Boolean(location.state?.adminRequired)
  const technicianRequired = Boolean(location.state?.technicianRequired)
  const userRequired = Boolean(location.state?.userRequired)
  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },

    validationSchema,

    onSubmit: async (values, { setSubmitting, setStatus }) => {
      try {
        const response = await axiosInstance.post('/auth/login', {
          email: values.email.trim(),
          password: values.password,
        })

        // Save JWT Token
        const token = response.data.token

        localStorage.setItem('token', token)

        // A new login always replaces the previous account's cached details.
        ;['user', 'authUser', 'currentUser'].forEach((key) => {
          localStorage.removeItem(key)
          sessionStorage.removeItem(key)
        })

        // Save user details (when the API returns them) so the dashboard
        // can show the logged-in user's name and email.
        const loggedInUser = response.data.user ?? response.data.userData
        if (loggedInUser) {
          localStorage.setItem('user', JSON.stringify(loggedInUser))
        } else {
          try {
            const profileResponse = await axiosInstance.get('/auth/profile')
            const profileUser = profileResponse.data?.user ?? profileResponse.data?.userData
            if (profileUser) localStorage.setItem('user', JSON.stringify(profileUser))
          } catch {
            // The shell falls back to the token payload if this call fails.
          }
        }

        // Decode JWT payload to get user role
        const payload = JSON.parse(
          atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))
        )

        const role = payload.role

        // Role-based Redirect
        if (role === 'admin') {
          navigate('/admin/dashboard')
        } else if (role === 'technician') {
          navigate('/technician/dashboard')
        } else if (role === 'user') {
          navigate('/user/dashboard')
        } else {
          setStatus('Invalid user role')
        }

      } catch (error) {
        setStatus(
          error.response?.data?.message ||
          'Invalid email or password'
        )
      } finally {
        setSubmitting(false)
      }
    },
  })

  return (
    <main className="grid min-h-screen bg-white md:grid-cols-2">
      <AuthImagePanel backgroundImage={applianceImage} />

      <section className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-md">

          <Link
            to="/"
            aria-label="All Desert Appliance home"
            className="mx-auto mb-12 block w-32 sm:mb-14"
          >
            <img
              src={logo}
              alt="All Desert Appliance"
              className="w-full object-contain"
            />
          </Link>

          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Login
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Welcome back to All Desert Appliance.
            </p>
          </div>

          {(adminRequired || technicianRequired || userRequired) && (
            <p className="mb-6 flex items-start gap-2 rounded-lg border border-[#F7CF21]/60 bg-[#FFF9DE] px-4 py-3 text-sm text-[#7a6a2e]">
              <i className="ri-shield-user-line mt-0.5 text-base" aria-hidden="true" />
              <span>
                {adminRequired
                  ? 'Admin access required. Please sign in with an administrator account.'
                  : technicianRequired
                    ? 'Technician access required. Please sign in with a technician account.'
                    : 'Customer access required. Please sign in with a customer account.'}
              </span>
            </p>
          )}

          <form onSubmit={formik.handleSubmit} autoComplete="off" className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-gray-600"
              >
                Email
              </label>

              <div className="flex items-center rounded-md border border-gray-300 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
                <span aria-hidden="true" className="px-3 text-orange-500">
                  @
                </span>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="off"
                  placeholder="you@example.com"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="min-w-0 flex-1 rounded-r-md py-3 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
              </div>

              {formik.touched.email && formik.errors.email && (
                <p className="mt-1 text-xs text-red-500">
                  {formik.errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-600"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-orange-600 hover:text-orange-700"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="flex items-center rounded-md border border-gray-300 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
                <span aria-hidden="true" className="px-3 text-orange-500">
                  *
                </span>

                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Enter your password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="min-w-0 flex-1 rounded-r-md py-3 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
              </div>

              {formik.touched.password && formik.errors.password && (
                <p className="mt-1 text-xs text-red-500">
                  {formik.errors.password}
                </p>
              )}
            </div>

            {formik.status && (
              <p className="text-sm text-red-500">
                {formik.status}
              </p>
            )}

            <CommonButton
              type="submit"
              disabled={formik.isSubmitting}
              className="flex w-full items-center justify-center gap-3 rounded bg-[#F7CF21] px-4 py-3 font-semibold text-gray-900 transition-colors hover:bg-yellow-400"
            >
              {formik.isSubmitting ? 'Logging in...' : 'Sign In'}
              {!formik.isSubmitting && <span>→</span>}
            </CommonButton>

          </form>

          <p className="mt-8 text-center text-sm text-gray-700">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-medium text-orange-600 hover:text-orange-700"
            >
              Register Your Account
            </Link>
          </p>

        </div>
      </section>
    </main>
  )
}

export default Login
