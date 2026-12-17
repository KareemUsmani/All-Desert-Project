import { useState } from 'react'

const inputClass =
  'h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20'

const emptyForm = {
  label: 'Home',
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  isDefault: false,
}

function AddressForm({
  initialValues,
  onSubmit,
  onCancel,
  submitting = false,
  submitLabel = 'Save Address',
  error = '',
}) {
  const [form, setForm] = useState({ ...emptyForm, ...(initialValues || {}) })

  function updateField(field) {
    return (event) => {
      const value =
        event.target.type === 'checkbox' ? event.target.checked : event.target.value
      setForm((current) => ({ ...current, [field]: value }))
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(form)
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="address-label" className="mb-1.5 block text-sm font-medium text-gray-700">
            Address label
          </label>
          <input
            id="address-label"
            value={form.label}
            onChange={updateField('label')}
            placeholder="Home, Office..."
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="address-fullname" className="mb-1.5 block text-sm font-medium text-gray-700">
            Full name <span className="text-red-500">*</span>
          </label>
          <input
            id="address-fullname"
            value={form.fullName}
            onChange={updateField('fullName')}
            placeholder="Full name"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label htmlFor="address-phone" className="mb-1.5 block text-sm font-medium text-gray-700">
            Phone number <span className="text-red-500">*</span>
          </label>
          <input
            id="address-phone"
            type="tel"
            value={form.phone}
            onChange={updateField('phone')}
            placeholder="03338185347"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label htmlFor="address-city" className="mb-1.5 block text-sm font-medium text-gray-700">
            City <span className="text-red-500">*</span>
          </label>
          <input
            id="address-city"
            value={form.city}
            onChange={updateField('city')}
            placeholder="City"
            className={inputClass}
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="address-line1" className="mb-1.5 block text-sm font-medium text-gray-700">
            Street address <span className="text-red-500">*</span>
          </label>
          <input
            id="address-line1"
            value={form.line1}
            onChange={updateField('line1')}
            placeholder="House number, street, area"
            className={inputClass}
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="address-line2" className="mb-1.5 block text-sm font-medium text-gray-700">
            Apartment, suite, landmark (optional)
          </label>
          <input
            id="address-line2"
            value={form.line2}
            onChange={updateField('line2')}
            placeholder="Apartment, suite, landmark"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="address-state" className="mb-1.5 block text-sm font-medium text-gray-700">
            State / Province
          </label>
          <input
            id="address-state"
            value={form.state}
            onChange={updateField('state')}
            placeholder="California"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="address-postal" className="mb-1.5 block text-sm font-medium text-gray-700">
            ZIP / Postal code
          </label>
          <input
            id="address-postal"
            value={form.postalCode}
            onChange={updateField('postalCode')}
            placeholder="92234"
            className={inputClass}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={Boolean(form.isDefault)}
          onChange={updateField('isDefault')}
          className="h-4 w-4 accent-[#F7CF21]"
        />
        Make this my default address
      </label>

      {error && (
        <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          <i className="ri-error-warning-line" aria-hidden="true" />
          {error}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 bg-white px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <>
              <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
              Saving...
            </>
          ) : (
            <>
              <i className="ri-save-3-line" aria-hidden="true" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  )
}

export default AddressForm
