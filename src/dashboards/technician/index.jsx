
function TechnicianDashboard() {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white px-6 py-4 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800">
          Technician Dashboard
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome to All Desert Appliance Technician Panel
        </p>
      </header>

      <main className="p-6">
        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          Dashboard Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg bg-white p-5 shadow-sm">
            <h3 className="text-sm text-gray-500">Assigned Bookings</h3>
            <p className="mt-2 text-3xl font-bold">0</p>
          </div>

          <div className="rounded-lg bg-white p-5 shadow-sm">
            <h3 className="text-sm text-gray-500">Completed Jobs</h3>
            <p className="mt-2 text-3xl font-bold">0</p>
          </div>

          <div className="rounded-lg bg-white p-5 shadow-sm">
            <h3 className="text-sm text-gray-500">Pending Jobs</h3>
            <p className="mt-2 text-3xl font-bold">0</p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default TechnicianDashboard
