import { useState } from 'react'
import PageBanner from '../../components/page-banner'

const faqs = [
  {
    question: 'The expense windows adapted sir. Wrong widen drawn.',
    answer:
      'Share your appliance type and issue, pick a time slot, and our technician will confirm the visit. We service all major brands and models.',
  },
  { question: 'Six curiosity day assurance bed necessary?' },
  { question: 'Produce say the ten moments parties?' },
  { question: 'Simple innate summer fat appear basket his desire joy?' },
  { question: 'Outward clothes promise at gravity do excited?' },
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
                      {faq.answer ||
                        'Our support team can help with this. Send us a message and we will get back to you within one business day.'}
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
            <a
              href="mailto:kareemusmani80@gmail.com"
              className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded bg-[#F7CF21] px-5 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
            >
              Shoot A Direct Mail
              <i className="ri-arrow-right-line" aria-hidden="true" />
            </a>
          </aside>
        </div>
      </div>
    </>
  )
}

export default Help
