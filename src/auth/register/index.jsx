import { Link, useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'

import logo from '../../assets/logo.png'
import applianceImage from '../../assets/image.png'
import AuthImagePanel from '../../components/auth-image-panel'
import CommonButton from '../../components/button'
import axiosInstance from '../../utils/axiosInstance'

const validationSchema = Yup.object({
  username: Yup.string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username cannot exceed 20 characters')
    .required('Username is required'),

  email: Yup.string()
    .trim()
    .email('Please enter a valid email address')
    .required('Email is required'),

  password: Yup.string()
    .min(8, 'Password must be at least 8 characters')
    .required('Password is required'),
})

function Register() {
  const navigate = useNavigate()

  const formik = useFormik({
    initialValues: {
      username: '',
      email: '',
      password: '',
    },

    validationSchema,



    onSubmit: async (values, { setSubmitting, setStatus }) => {
      try {
        const response = await axiosInstance.post('/auth/register', {
          username: values.username.trim(),
          email: values.email.trim(),
          password: values.password,
        })
        console.log('Registration successful:', response.data)

        navigate('/otp-verification', {
          state: {
            email: values.email.trim(),
            userId: response.data.userId,
          },
        })

      } catch (error) {
        alert('Registration failed. Please try again.')
        console.log('Registration Error:', error.response?.data)

        setStatus(
          error.response?.data?.message || 'Registration failed. Please try again.'
        )
      } finally {
        setSubmitting(false)
      }
    },
  })

  return (
    <main className="grid min-h-screen bg-white md:grid-cols-2">

      <AuthImagePanel backgroundImage={applianceImage} />

      <section className="flex min-h-screen items-center justify-center px-6 py-8 sm:px-12">
        <div className="w-full max-w-md">

          <Link
            to="/"
            aria-label="All Desert Appliance home"
            className="mx-auto mb-8 block w-32 sm:mb-10"
          >
            <img
              src={logo}
              alt="All Desert Appliance"
              className="w-full object-contain"
            />
          </Link>

          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Register
            </h1>
          </div>

          <form onSubmit={formik.handleSubmit} className="space-y-5">

            {/* Username */}
            <div>
              <label
                htmlFor="username"
                className="mb-1.5 block text-xs font-medium text-gray-600"
              >
                Username
              </label>

              <div className={`flex items-center rounded-md border ${formik.touched.username && formik.errors.username
                ? 'border-red-500'
                : 'border-gray-300'
                } focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100`}>

                <span className="px-3 text-orange-500">@</span>

                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="Choose a username"
                  value={formik.values.username}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="min-w-0 flex-1 rounded-r-md py-2.5 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
              </div>

              {formik.touched.username && formik.errors.username && (
                <p className="mt-1 text-xs text-red-500">
                  {formik.errors.username}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-medium text-gray-600"
              >
                Email
              </label>

              <div className={`flex items-center rounded-md border ${formik.touched.email && formik.errors.email
                ? 'border-red-500'
                : 'border-gray-300'
                } focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100`}>

                <span className="px-3 text-orange-500">@</span>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="min-w-0 flex-1 rounded-r-md py-2.5 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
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
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-medium text-gray-600"
              >
                Password
              </label>

              <div className={`flex items-center rounded-md border ${formik.touched.password && formik.errors.password
                ? 'border-red-500'
                : 'border-gray-300'
                } focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100`}>

                <span className="px-3 text-orange-500">*</span>

                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="min-w-0 flex-1 rounded-r-md py-2.5 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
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

            {/* Submit */}
            <CommonButton
              type="submit"
              disabled={formik.isSubmitting}
              className="flex w-full items-center justify-center gap-3 rounded bg-[#F7CF21] px-4 py-3 font-semibold text-gray-900 transition-colors hover:bg-yellow-400"
            >
              {formik.isSubmitting ? 'Registering...' : 'Register'}
              {!formik.isSubmitting && <span>→</span>}
            </CommonButton>
          </form>

          <p className="mt-6 text-center text-sm text-gray-700">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-orange-600 hover:text-orange-700"
            >
              Login here
            </Link>
          </p>

        </div>
      </section>
    </main>
  )
}

export default Register
