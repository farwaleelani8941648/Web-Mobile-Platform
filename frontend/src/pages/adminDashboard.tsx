import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const AdminDashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col relative selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-4 sm:px-6 md:px-8 z-10 shadow-md">
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-3 sm:px-4 md:px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full text-xs sm:text-sm md:text-base font-bold hover:bg-[#aec4e3] transition-colors shadow-sm"
        >
          <span className="hidden sm:inline">Back to dashboard</span>
          <span className="sm:hidden">Back</span>
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-5xl">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl shadow-[#2e4063]/20 p-6 sm:p-8 md:p-10 lg:p-12 border border-[#8aa1bf]/30">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#2e4063] mb-2">
              Welcome back, {user.name ?? 'Admin'}
            </h2>
            <p className="text-sm sm:text-base text-[#4b6383] font-medium mb-8 sm:mb-10 md:mb-12">
              Use the quick links below to manage the platform.
            </p>

            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
              <button
                onClick={() => navigate('/admin-book-activity')}
                className="bg-gradient-to-br from-[#6a81a0] to-[#4b6383] rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg shadow-[#2e4063]/10 hover:shadow-xl hover:shadow-[#2e4063]/20 hover:-translate-y-1 transition-all duration-300 text-left group"
              >
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                  Book Activity
                </h3>
                <p className="text-sm sm:text-base text-[#aec4e3] font-medium">
                  Search titles or author emails and inspect detailed activity logs.
                </p>
              </button>

              <button
                onClick={() => navigate('/admin-user-management')}
                className="bg-gradient-to-br from-[#4b6383] to-[#2e4063] rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg shadow-[#2e4063]/10 hover:shadow-xl hover:shadow-[#2e4063]/20 hover:-translate-y-1 transition-all duration-300 text-left group"
              >
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                  User Management
                </h3>
                <p className="text-sm sm:text-base text-[#aec4e3] font-medium">
                  Manage users, roles, and permissions.
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard

