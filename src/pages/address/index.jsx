import PageBanner from '../../components/page-banner'
import AccountSidebar from '../../components/account-sidebar'

const inputClass =
  'h-12 w-full rounded border border-transparent bg-[#F6F6F6] px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30'

function Address() {
  return (
    <>
      <PageBanner title="My Address" />

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <AccountSidebar />

          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-gray-950">Add New Address</h2>

            <form
              onSubmit={(event) => event.preventDefault()}
              className="mt-4 rounded border border-gray-300 bg-white p-5 sm:p-6"
            >
              <div className="space-y-5">
                <div>
                  <label htmlFor="address-name" className="mb-2 block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input id="address-name" placeholder="Your First Name" className={inputClass} />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="address-phone" className="mb-2 block text-sm font-medium text-gray-700">
                      Phone Number
                    </label>
                    <input id="address-phone" placeholder="Your First Name" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="address-city" className="mb-2 block text-sm font-medium text-gray-700">
                      City
                    </label>
                    <select id="address-city" defaultValue="" className={inputClass}>
                      <option value="" disabled>
                        Select city
                      </option>
                      <option>Cathedral City</option>
                      <option>Palm Springs</option>
                      <option>Rancho Mirage</option>
                      <option>Palm Desert</option>
                      <option>Indio</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="address-line" className="mb-2 block text-sm font-medium text-gray-700">
                    Address
                  </label>
                  <textarea
                    id="address-line"
                    rows={6}
                    placeholder="Your First Name"
                    className="w-full resize-none rounded border border-transparent bg-[#F6F6F6] px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-3 rounded bg-[#F7CF21] px-7 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
                >
                  Save Changes
                  <i className="ri-arrow-right-line" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}

export default Address
