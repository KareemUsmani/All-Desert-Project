
import { Link, useLocation } from 'react-router-dom'
import { useRef } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'

import applianceImage from '../../assets/image.png'
import logo from '../../assets/logo.png'
import AuthImagePanel from '../../components/auth-image-panel'
import CommonButton from '../../components/button'

function OtpVerification() {
  const { state } = useLocation()
  const email = state?.email || 'Hello@work.com'

  const inputRefs = useRef([])

  const validationSchema = Yup.object({
    otp: Yup.string()
      .matches(/^[0-9]{6}$/, 'Please enter a valid 6-digit OTP')
      .required('Verification code is required'),
  })

  const formik = useFormik({
    initialValues: {
      otp: '',
    },

    validationSchema,

    onSubmit: (values) => {
      console.log('OTP submitted successfully')
      // Next step: Axios OTP Verification API
    },
  })

  const fillOtpFrom = (startIndex, value) => {
    const digits = value.replace(/\D/g, '').slice(0, 6 - startIndex)

    const currentOtp = formik.values.otp.padEnd(6, ' ').split('')

    if (!digits) {
      if (value) return

      currentOtp[startIndex] = ' '

      formik.setFieldValue('otp', currentOtp.join('').trimEnd())
      return
    }

    digits.split('').forEach((digit, offset) => {
      currentOtp[startIndex + offset] = digit
    })

    const nextOtp = currentOtp.join('').trimEnd()

    formik.setFieldValue('otp', nextOtp)

    const nextIndex = startIndex + digits.length

    if (nextIndex < 6) {
      inputRefs.current[nextIndex]?.focus()
    }
  }

  const otpDigits = Array.from(
    { length: 6 },
    (_, index) => formik.values.otp[index] || ''
  )

  return (
    <main className="grid min-h-screen bg-white md:grid-cols-2">
      <AuthImagePanel backgroundImage={applianceImage} />

      <section className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-md text-center">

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

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Email Verification Sent!
          </h1>

          <p className="mx-auto mt-3 max-w-sm text-xs leading-5 text-gray-500 sm:text-sm">
            A verification code will be sent to the email {email} for your account
            verification process.
          </p>

          <form onSubmit={formik.handleSubmit}>

            <div
              role="group"
              aria-label="Six-digit verification code"
              className="mt-6 flex justify-center gap-1.5 sm:gap-2"
            >
              {otpDigits.map((digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputRefs.current[index] = element
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? 'one-time-code' : 'off'}
                  pattern="[0-9]*"
                  maxLength={6}
                  aria-label={`Verification code digit ${index + 1}`}
                  value={digit}
                  placeholder="0"
                  onChange={(event) => {
                    fillOtpFrom(index, event.target.value)
                  }}
                  onPaste={(event) => {
                    event.preventDefault()
                    fillOtpFrom(index, event.clipboardData.getData('text'))
                  }}
                  onBlur={() => formik.setFieldTouched('otp', true)}
                  onKeyDown={(event) => {
                    if (
                      event.key === 'Backspace' &&
                      !digit &&
                      index > 0
                    ) {
                      inputRefs.current[index - 1]?.focus()
                    }
                  }}
                  className={`h-12 w-10 rounded-lg border bg-white text-center text-2xl font-medium text-gray-900 outline-none transition placeholder:text-gray-900 focus:border-[#F7CF21] focus:ring-2 focus:ring-yellow-100 sm:h-[50px] sm:w-[50px] sm:text-3xl ${
                    formik.touched.otp && formik.errors.otp
                      ? 'border-red-500'
                      : 'border-gray-300'
                  }`}
                />
              ))}
            </div>

            {formik.touched.otp && formik.errors.otp && (
              <p className="mt-2 text-xs text-red-500">
                {formik.errors.otp}
              </p>
            )}

            <p className="mt-5 text-[11px] text-gray-500">
              Haven&apos;t received the verification code?{' '}
              <button
                type="button"
                className="font-medium text-[#74411F] hover:underline"
                onClick={() => {
                  // Next step: Axios Resend OTP API
                  console.log('Resend OTP requested')
                }}
              >
                Resend it.
              </button>
            </p>

            <CommonButton
              type="submit"
              className="mt-12 w-full rounded bg-[#F7CF21] px-4 py-3 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600"
              text="Submit"
            />

          </form>
        </div>
      </section>
    </main>
  )
}

export default OtpVerification
