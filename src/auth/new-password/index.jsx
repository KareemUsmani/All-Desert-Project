
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'

import axiosInstance from '../../utils/axiosInstance'

import applianceImage from '../../assets/image.png'
import logo from '../../assets/logo.png'
import AuthImagePanel from '../../components/auth-image-panel'
import CommonButton from '../../components/button'

const validationSchema = Yup.object({
  password: Yup.string()
    .min(8, 'Password must be at least 8 characters')
    .required('Password is required'),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Passwords do not match')
    .required('Please confirm your password'),
})

function NewPassword() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const { state } = useLocation()
  const navigate = useNavigate()

  const email = state?.email
  const otp = state?.otp

  const formik = useFormik({
    initialValues: {
      password: '',
      confirmPassword: '',
    },

    validationSchema,

    onSubmit: async (values, { setSubmitting, setStatus }) => {
      try {
        if (!email || !otp) {
          throw new Error('Email or OTP is missing. Please verify OTP again.')
        }

        const response = await axiosInstance.post('/auth/reset-password', {
          email,
          otp,
          newPassword: values.password,
        })

        console.log('Reset Password:', response.data)

        navigate('/login', {
          state: {
            email,
            message: 'Password reset successfully. Please login with your new password.',
          },
        })
      } catch (error) {
        setStatus({
          type: 'error',
          message:
            error.response?.data?.message ||
            error.message ||
            'Unable to reset password.',
        })
      } finally {
        setSubmitting(false)
      }
    },
  })

  return (
    <main className="grid min-h-screen bg-white md:grid-cols-2">
      <AuthImagePanel backgroundImage={applianceImage} />

      <section className="relative flex min-h-screen items-center justify-center px-6 py-16 sm:px-12">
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

          <h1 className="text-center text-3xl font-extrabold tracking-tight text-gray-900">
            Set New Password
          </h1>

          <p className="mt-2 text-center text-xs leading-5 text-gray-500">
            Enter your new password to complete the reset process
          </p>

          <form
            className="mt-6 space-y-3"
            onSubmit={formik.handleSubmit}
          >

            {/* New Password */}
            <div>
              <label
                htmlFor="new-password"
                className="mb-1 block text-[11px] text-gray-500"
              >
                Password
              </label>

              <div className={`flex items-center rounded-lg border ${
                formik.touched.password && formik.errors.password
                  ? 'border-red-500'
                  : 'border-gray-300'
              } focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100`}>

                <i
                  aria-hidden="true"
                  className="ri-lock-password-line px-3 text-orange-500"
                />

                <input
                  id="new-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Enter new password"
                  className="min-w-0 flex-1 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />

                <CommonButton
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={`${showPassword ? 'Hide' : 'Show'} password`}
                  className="px-3 text-lg text-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                >
                  <i
                    aria-hidden="true"
                    className={showPassword ? 'ri-eye-line' : 'ri-eye-off-line'}
                  />
                </CommonButton>
              </div>

              {formik.touched.password && formik.errors.password && (
                <p className="mt-1 text-xs text-red-500">
                  {formik.errors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirm-password"
                className="mb-1 block text-[11px] text-gray-500"
              >
                Confirm Password
              </label>

              <div className={`flex items-center rounded-lg border ${
                formik.touched.confirmPassword && formik.errors.confirmPassword
                  ? 'border-red-500'
                  : 'border-gray-300'
              } focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100`}>

                <i
                  aria-hidden="true"
                  className="ri-lock-password-line px-3 text-orange-500"
                />

                <input
                  id="confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formik.values.confirmPassword}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Confirm new password"
                  className="min-w-0 flex-1 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />

                <CommonButton
                  type="button"
                  onClick={() => setShowConfirmPassword((visible) => !visible)}
                  aria-label={`${showConfirmPassword ? 'Hide' : 'Show'} confirm password`}
                  className="px-3 text-lg text-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                >
                  <i
                    aria-hidden="true"
                    className={showConfirmPassword ? 'ri-eye-line' : 'ri-eye-off-line'}
                  />
                </CommonButton>
              </div>

              {formik.touched.confirmPassword && formik.errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-500">
                  {formik.errors.confirmPassword}
                </p>
              )}
            </div>

            {/* API Status */}
            {formik.status?.message && (
              <p className={`text-center text-xs ${
                formik.status.type === 'success'
                  ? 'text-green-600'
                  : 'text-red-500'
              }`}>
                {formik.status.message}
              </p>
            )}

            {/* Submit */}
            <div className="pt-3">
              <CommonButton
                type="submit"
                disabled={formik.isSubmitting}
                className="w-full rounded bg-[#F7CF21] px-4 py-3 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600 disabled:cursor-not-allowed disabled:opacity-60"
                text={formik.isSubmitting ? 'Saving...' : 'Save New Password'}
              />
            </div>

          </form>

          <p className="mt-5 text-center text-xs text-gray-500">
            Remember old password?{' '}
            <Link
              to="/login"
              className="font-medium text-orange-600 hover:text-orange-700"
            >
              Sign in
            </Link>
          </p>

        </div>
      </section>
    </main>
  )
}

export default NewPassword





