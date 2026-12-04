
function AdminDashboard() {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white px-6 py-4 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome to All Desert Appliance Admin Panel
        </p>
      </header>

      <main className="p-6">
        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          Dashboard Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-white p-5 shadow-sm">
            <h3 className="text-sm text-gray-500">Total Products</h3>
            <p className="mt-2 text-3xl font-bold">0</p>
          </div>

          <div className="rounded-lg bg-white p-5 shadow-sm">
            <h3 className="text-sm text-gray-500">Total Bookings</h3>
            <p className="mt-2 text-3xl font-bold">0</p>
          </div>

          <div className="rounded-lg bg-white p-5 shadow-sm">
            <h3 className="text-sm text-gray-500">Total Users</h3>
            <p className="mt-2 text-3xl font-bold">0</p>
          </div>

          <div className="rounded-lg bg-white p-5 shadow-sm">
            <h3 className="text-sm text-gray-500">Total Technicians</h3>
            <p className="mt-2 text-3xl font-bold">0</p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default AdminDashboard
