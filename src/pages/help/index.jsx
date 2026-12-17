import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageBanner from '../../components/page-banner'

const faqs = [
  {
    question: 'How do I book an appliance repair?',
    answer:
      'Open Appliance Repairs, choose your appliance type, describe the issue and pick a preferred date. Our team assigns a technician and confirms the visit with you.',
  },
  {
    question: 'How can I track my order or package?',
    answer:
      'Sign in and open My Orders to see live order status, or visit My Brought Packages for a quick view of active, delivered and cancelled orders.',
  },
  {
    question: 'What payment methods do you accept?',
    answer:
      'You can pay with cash or by debit/credit card at the time of delivery. Online card payments will be available once our payment gateway is connected.',
  },
  {
    question: 'Can I cancel or change my order?',
    answer:
      'Orders that are still pending can be cancelled from My Orders. Once an order is confirmed or shipped, please contact us and our team will assist you.',
  },
  {
    question: 'How do I leave a review?',
    answer:
      'Sign in with your customer account, open the product page and use the Write a Review form. Your review appears on the product page and on our home page.',
  },
]

function Help() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <>
      <PageBanner title="Help" />

      <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.65fr_1fr]">
          {/* FAQ accordion */}
          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index
              return (
                <div key={faq.question} className="rounded border border-gray-300 bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-gray-950">{faq.question}</span>
                    <i
                      className={`shrink-0 text-xl text-gray-800 ${isOpen ? 'ri-subtract-line' : 'ri-add-line'}`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="border-t border-gray-100 px-5 py-4 text-sm leading-6 text-gray-600">
                      {faq.answer}
                    </p>
                  )}
                </div>
              )
            })}
          </div>

          {/* Contact card */}
          <aside className="flex h-full flex-col items-center justify-center rounded border border-gray-300 bg-white px-6 py-10 text-center">
            <i className="ri-chat-3-fill text-6xl text-gray-950" aria-hidden="true" />
            <h2 className="mt-5 text-lg font-semibold text-gray-950">Do you have more questions?</h2>
            <p className="mt-3 max-w-xs text-sm leading-6 text-gray-600">
              End-to-end appliance repair and support in a single place. Reach out and our team will help you
              out.
            </p>
            <Link
              to="/contact-us"
              className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded bg-[#F7CF21] px-5 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
            >
              Contact Support
              <i className="ri-arrow-right-line" aria-hidden="true" />
            </Link>
            <a
              href="mailto:kareemusmani80@gmail.com"
              className="mt-4 text-xs font-medium text-gray-600 underline underline-offset-2 hover:text-gray-900"
            >
              Or email kareemusmani80@gmail.com
            </a>
          </aside>
        </div>
      </div>
    </>
  )
}

export default Help
