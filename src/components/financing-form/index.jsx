import { useState } from 'react'
import axiosInstance from '../../utils/axiosInstance'
import { getApiError } from '../../utils/productUtils'

const inputClass =
  'h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20'

const initialForm = {
  name: '',
  email: '',
  phone: '',
  amount: '',
  message: '',
}

function FinancingForm() {
  const [form, setForm] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function updateField(field) {
    return (event) => {
      const { value } = event.target
      setForm((current) => ({ ...current, [field]: value }))
      setError('')
      setSuccess('')
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!form.name.trim()) {
      setError('Please enter your full name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    if (!form.phone.trim()) {
      setError('Please enter your phone number.')
      return
    }
    if (!form.message.trim()) {
      setError('Please tell us what you would like to finance.')
      return
    }

    setSubmitting(true)
    setError('')
    setSuccess('')

    try {
      await axiosInstance.post('/inquiries', {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        amount: form.amount === '' ? null : Number(form.amount),
        subject: 'Financing inquiry',
        message: form.message.trim(),
        type: 'financing',
      })

      setSuccess(
        'Your financing inquiry has been sent. Our team will contact you shortly.'
      )
      setForm(initialForm)
    } catch (err) {
      console.error('Financing inquiry error:', err)
      setError(
        getApiError(err, 'Your financing inquiry could not be sent. Please try again.')
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="bg-white px-4 pb-12 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-4xl rounded-2xl border border-gray-200 bg-gray-50/60 p-5 sm:p-7">
        <h2 className="text-2xl font-bold text-gray-950 sm:text-3xl">
          Apply for Financing
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Send us your details and our team will contact you about the available
          no-credit-needed financing options.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="finance-name"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Full name <span className="text-red-500">*</span>
              </label>
              <input
                id="finance-name"
                value={form.name}
                onChange={updateField('name')}
                placeholder="Your full name"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label
                htmlFor="finance-email"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Email <span className="text-red-500">*</span>
              </label>
              <input
                id="finance-email"
                type="email"
                value={form.email}
                onChange={updateField('email')}
                placeholder="you@example.com"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label
                htmlFor="finance-phone"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                id="finance-phone"
                type="tel"
                value={form.phone}
                onChange={updateField('phone')}
                placeholder="03338185347"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label
                htmlFor="finance-amount"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Approximate purchase amount
              </label>
              <input
                id="finance-amount"
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={updateField('amount')}
                placeholder="e.g. 1200"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="finance-message"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              What would you like to finance? <span className="text-red-500">*</span>
            </label>
            <textarea
              id="finance-message"
              rows={4}
              value={form.message}
              onChange={updateField('message')}
              placeholder="Tell us about the appliances or package you are interested in."
              className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20"
              required
            />
          </div>

          {error && (
            <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              <i className="ri-error-warning-line" aria-hidden="true" />
              {error}
            </p>
          )}

          {success && (
            <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              <i className="ri-checkbox-circle-line" aria-hidden="true" />
              {success}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-6 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                  Sending...
                </>
              ) : (
                <>
                  <i className="ri-send-plane-line" aria-hidden="true" />
                  Submit Inquiry
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}

export default FinancingForm
