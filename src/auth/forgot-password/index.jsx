
import { Link, useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import axiosInstance from '../../utils/axiosInstance'

import logo from '../../assets/logo.png'
import backgroundImage from '../../assets/forgot-password-background.png'
import AuthImagePanel from '../../components/auth-image-panel'
import CommonButton from '../../components/button'

const validationSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email('Please enter a valid email address')
    .required('Email is required'),
})

function ForgotPassword() {
  const navigate = useNavigate()

  const formik = useFormik({
    initialValues: {
      email: '',
    },

    validationSchema,

    onSubmit: async (values, { setSubmitting, setStatus }) => {
      try {
        const response = await axiosInstance.post(
          '/auth/forgot-password',
          {
            email: values.email.trim(),
          }
        )

        console.log('Forgot Password:', response.data)

        navigate('/otp-verification', {
          state: {
            email: values.email.trim(),
            purpose: 'reset-password',
          },
        })
      } catch (error) {
        console.log('Forgot Password Error:', error.response?.data)

        setStatus({
          type: 'error',
          message:
            error.response?.data?.message ||
            'Unable to send password reset OTP.',
        })
      } finally {
        setSubmitting(false)
      }
    },
  })

  return (
    <main className="grid min-h-screen bg-white md:grid-cols-2">
      <AuthImagePanel
        backgroundImage={backgroundImage}
        dimBackground={false}
      />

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
              Forgot Password?
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Enter your email address and we'll send you instructions to reset your password.
            </p>
          </div>

          <form onSubmit={formik.handleSubmit} className="space-y-5">

            <div>
              <label
                htmlFor="reset-email"
                className="mb-1.5 block text-sm font-medium text-gray-600"
              >
                Email
              </label>

              <div className="flex items-center rounded-md border border-gray-300 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
                <span aria-hidden="true" className="px-3 text-orange-500">
                  @
                </span>

                <input
                  id="reset-email"
                  name="email"
                  type="email"
                  autoComplete="email"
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

            {formik.status?.message && (
              <p className="text-sm text-red-500">
                {formik.status.message}
              </p>
            )}

            <CommonButton
              type="submit"
              disabled={formik.isSubmitting}
              className="flex w-full items-center justify-center gap-3 rounded bg-[#F7CF21] px-4 py-3 font-semibold text-gray-900 transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600"
            >
              {formik.isSubmitting ? 'Sending OTP...' : 'Reset Password'}
              {!formik.isSubmitting && (
                <span aria-hidden="true">→</span>
              )}
            </CommonButton>

          </form>

          <p className="mt-8 text-center text-sm text-gray-700">
            Remember your password?{' '}
            <Link
              to="/login"
              className="font-medium text-orange-600 hover:text-orange-700"
            >
              Back to Login
            </Link>
          </p>

        </div>
      </section>
    </main>
  )
}

export default ForgotPassword
