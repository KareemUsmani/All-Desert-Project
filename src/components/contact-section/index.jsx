import './style.css'
import CommonButton from '../button'

function ContactSection({ contentWidthClass = 'max-w-7xl' }) {
  return (
    <section className=" contact-section bg-white px-4 py-8 sm:px-6 lg:px-10">
      <div
        className={`mx-auto grid ${contentWidthClass} gap-10 md:grid-cols-2 md:items-center md:gap-12`}
      >
        <form
          className="w-full space-y-2"
          onSubmit={(event) => event.preventDefault()}
        >
          <label className="sr-only" htmlFor="contact-name">Name</label>
          <input
            id="contact-name"
            name="name"
            type="text"
            placeholder="Name"
            className="contact-field"
          />

          <label className="sr-only" htmlFor="contact-email">Email Address</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            placeholder="Email Address"
            className="contact-field"
          />

          <label className="sr-only" htmlFor="contact-message">Type Your Messages</label>
          <textarea
            id="contact-message"
            name="message"
            placeholder="Type Your Messages"
            rows={5}
            className="contact-field resize-none"
          />
          <CommonButton
            type="submit"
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
                <a href="tel:+17607022216">(760) 702-2216</a>
              </li>
              <li className="flex items-center gap-4">
                <i aria-hidden="true" className="ri-mail-line text-lg"></i>
                <a href="mailto:info@alldesertappliance.com" className="break-all">
                  Info@alldesertappliance.com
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
