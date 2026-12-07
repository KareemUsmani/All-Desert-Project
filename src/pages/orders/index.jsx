import { useState } from 'react'
import PageBanner from '../../components/page-banner'
import AccountSidebar from '../../components/account-sidebar'
import EmptyState from '../../components/empty-state'

const orderTabs = ['All Orders', 'To Ship', 'To Receive', 'Delivered', 'To Review']

function Orders() {
  const [activeTab, setActiveTab] = useState('All Orders')

  return (
    <>
      <PageBanner title="My Order" />

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <AccountSidebar />

          <div className="min-w-0">
            <div className="account-nav-scroll flex gap-8 overflow-x-auto border-b border-gray-200">
              {orderTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  aria-pressed={activeTab === tab}
                  className={`shrink-0 border-b-2 pb-3 text-sm font-medium transition ${
                    activeTab === tab
                      ? 'border-orange-500 text-orange-500'
                      : 'border-transparent text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {tab} (0)
                </button>
              ))}
            </div>

            <div className="mt-6 rounded border border-gray-300 bg-white">
              <EmptyState
                title="Your order list is empty"
                description="Orders you place will appear here with their delivery status."
              />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Orders
