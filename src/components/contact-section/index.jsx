
import './style.css'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import CommonButton from '../button'

const validationSchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(3, 'Name must be at least 3 characters')
    .max(50, 'Name cannot exceed 50 characters')
    .required('Name is required'),

  email: Yup.string()
    .trim()
    .email('Please enter a valid email address')
    .required('Email is required'),

  message: Yup.string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(500, 'Message cannot exceed 500 characters')
    .required('Message is required'),
})

function ContactSection({ contentWidthClass = 'max-w-7xl' }) {
  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      message: '',
    },
    validationSchema,
    onSubmit: (values, { resetForm }) => {
      console.log('Contact form submitted:', values)
      resetForm()
    },
  })

  return (
    <section className="contact-section bg-white px-4 py-8 sm:px-6 lg:px-10">
      <div
        className={`mx-auto grid ${contentWidthClass} gap-10 md:grid-cols-2 md:items-center md:gap-12`}
      >
        <form className="w-full space-y-2" onSubmit={formik.handleSubmit}>
          <label className="sr-only" htmlFor="contact-name">Name</label>
          <input
            id="contact-name"
            name="name"
            type="text"
            placeholder="Name"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`contact-field ${
              formik.touched.name && formik.errors.name ? 'border-red-500' : ''
            }`}
          />
          {formik.touched.name && formik.errors.name && (
            <p className="text-xs text-red-500">{formik.errors.name}</p>
          )}

          <label className="sr-only" htmlFor="contact-email">Email Address</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            placeholder="Email Address"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`contact-field ${
              formik.touched.email && formik.errors.email ? 'border-red-500' : ''
            }`}
          />
          {formik.touched.email && formik.errors.email && (
            <p className="text-xs text-red-500">{formik.errors.email}</p>
          )}

          <label className="sr-only" htmlFor="contact-message">Type Your Messages</label>
          <textarea
            id="contact-message"
            name="message"
            placeholder="Type Your Messages"
            rows={5}
            value={formik.values.message}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`contact-field resize-none ${
              formik.touched.message && formik.errors.message ? 'border-red-500' : ''
            }`}
          />
          {formik.touched.message && formik.errors.message && (
            <p className="text-xs text-red-500">{formik.errors.message}</p>
          )}

          <CommonButton
            type="submit"
            disabled={formik.isSubmitting}
            className="mt-3 w-full rounded bg-[#F7CF21] px-4 py-3 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600"
            text="Submit"
          />
        </form>

        <div className="w-full">
          <h1 className="mb-5 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Get In Touch
          </h1>
          <address className="not-italic">
            <ul className="space-y-4 text-sm text-gray-900 sm:text-base">
              <li className="flex items-start gap-4">
                <i aria-hidden="true" className="ri-map-pin-line mt-1 text-lg"></i>
                <a
                  href="https://maps.google.com/?q=67-710+Ramon+Rd,+Cathedral+City,+CA+92234"
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2"
                >
                  67-710 Ramon Rd, Cathedral<br className="hidden sm:block" /> City, CA 92234
                </a>
              </li>
              <li className="flex items-center gap-4">
                <i aria-hidden="true" className="ri-phone-line text-lg"></i>
                <a href="tel:+923338185347">03338185347</a>
              </li>
              <li className="flex items-center gap-4">
                <i aria-hidden="true" className="ri-mail-line text-lg"></i>
                <a href="mailto:kareemusmani80@gmail.com" className="break-all">
                  kareemusmani80@gmail.com
                </a>
              </li>
            </ul>
          </address>
        </div>
      </div>
    </section>
  )
}

export default ContactSection
