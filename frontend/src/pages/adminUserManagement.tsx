import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getApiUrl } from '../lib/apiConfig'

type User = {
  id: string
  name: string | null
  email: string | null
  role: string
  suspended: boolean
  deleted: boolean
  createdAt: string
  emailVerified: boolean
}

const AdminUserManagement = () => {
  const { user: currentUser } = useAuth()
  const navigate = useNavigate()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  // Create user form state
  const [createEmail, setCreateEmail] = useState('')
  const [createPassword, setCreatePassword] = useState('')
  const [createName, setCreateName] = useState('')
  const [createRole, setCreateRole] = useState('player')

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch(getApiUrl('/api/admin/users'), {
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error('Failed to fetch users')
      }
      const data = await response.json()
      setUsers(data)
    } catch (err) {
      console.error('Error fetching users:', err)
      setError('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setActionLoading('create')

    try {
      const response = await fetch(getApiUrl('/api/admin/users'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: createEmail,
          password: createPassword,
          name: createName,
          role: createRole,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create user')
      }

      setIsCreateModalOpen(false)
      setCreateEmail('')
      setCreatePassword('')
      setCreateName('')
      setCreateRole('player')
      await fetchUsers()
    } catch (err: any) {
      alert(err.message || 'Failed to create user')
    } finally {
      setActionLoading(null)
    }
  }

  const handleUpdateRole = async (userId: string, newRole: string) => {
    setActionLoading(userId)
    try {
      const response = await fetch(getApiUrl(`/api/admin/users/${userId}`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ role: newRole }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update role')
      }

      await fetchUsers()
    } catch (err: any) {
      alert(err.message || 'Failed to update role')
    } finally {
      setActionLoading(null)
    }
  }

  const handleSuspend = async (userId: string, suspend: boolean) => {
    setActionLoading(userId)
    try {
      const response = await fetch(getApiUrl(`/api/admin/users/${userId}`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ suspended: suspend }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update suspension status')
      }

      await fetchUsers()
    } catch (err: any) {
      alert(err.message || 'Failed to update suspension status')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return
    }

    setActionLoading(userId)
    try {
      const response = await fetch(getApiUrl(`/api/admin/users/${userId}`), {
        method: 'DELETE',
        credentials: 'include',
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete user')
      }

      await fetchUsers()
    } catch (err: any) {
      alert(err.message || 'Failed to delete user')
    } finally {
      setActionLoading(null)
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'administrator':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'editor':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'author':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'player':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (!currentUser) return null

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col relative selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full min-h-16 bg-[#2e4063] flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 md:px-8 py-3 sm:py-0 z-10 shadow-md gap-3 sm:gap-0">
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
        <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto justify-end">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-3 sm:px-4 md:px-6 py-2 bg-[#4b6383] text-white rounded-full text-xs sm:text-sm md:text-base font-bold hover:bg-[#2e4063] transition-colors shadow-sm"
          >
            <span className="hidden sm:inline">Create User</span>
            <span className="sm:hidden">Create</span>
          </button>
          <button
            onClick={() => navigate('/admin-dashboard')}
            className="px-3 sm:px-4 md:px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full text-xs sm:text-sm md:text-base font-bold hover:bg-[#aec4e3] transition-colors shadow-sm"
          >
            <span className="hidden sm:inline">Back to admin panel</span>
            <span className="sm:hidden">Back</span>
          </button>
        </div>
      </div>

      <div className="flex-1 p-4 sm:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl shadow-[#2e4063]/20 p-4 sm:p-6 md:p-10 lg:p-12 border border-[#8aa1bf]/30">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#2e4063] mb-2">User Management</h2>
            <p className="text-sm sm:text-base text-[#4b6383] font-medium mb-6 sm:mb-8">
              Manage users, roles, and permissions
            </p>

            {error && (
              <div className="mb-4 sm:mb-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {loading ? (
              <div className="text-center py-12 text-[#4b6383]">Loading users...</div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[#8aa1bf]/30">
                        <th className="text-left py-4 px-4 text-[#2e4063] font-bold">Username</th>
                        <th className="text-left py-4 px-4 text-[#2e4063] font-bold">Email</th>
                        <th className="text-left py-4 px-4 text-[#2e4063] font-bold">Role</th>
                        <th className="text-left py-4 px-4 text-[#2e4063] font-bold">Status</th>
                        <th className="text-left py-4 px-4 text-[#2e4063] font-bold">Created</th>
                        <th className="text-left py-4 px-4 text-[#2e4063] font-bold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr
                          key={user.id}
                          className="border-b border-[#8aa1bf]/20 hover:bg-[#aec4e3]/10 transition-colors"
                        >
                          <td className="py-4 px-4 text-[#2e4063] font-medium">
                            {user.name || 'No name'}
                          </td>
                          <td className="py-4 px-4 text-[#4b6383]">{user.email}</td>
                          <td className="py-4 px-4">
                            <select
                              value={user.role}
                              onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                              disabled={actionLoading === user.id || user.id === currentUser.id}
                              className={`px-3 py-1 rounded-full text-sm font-bold border ${getRoleColor(user.role)} ${
                                actionLoading === user.id || user.id === currentUser.id
                                  ? 'opacity-50 cursor-not-allowed'
                                  : 'cursor-pointer hover:opacity-80'
                              }`}
                            >
                              <option value="player">Player</option>
                              <option value="author">Author</option>
                              <option value="editor">Editor</option>
                              <option value="administrator">Administrator</option>
                            </select>
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${
                                user.suspended
                                  ? 'bg-red-100 text-red-800 border border-red-200'
                                  : user.deleted
                                  ? 'bg-gray-100 text-gray-800 border border-gray-200'
                                  : 'bg-green-100 text-green-800 border border-green-200'
                              }`}
                            >
                              {user.deleted ? 'Deleted' : user.suspended ? 'Suspended' : 'Active'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-[#4b6383] text-sm">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex gap-2">
                              {!user.deleted && (
                                <>
                                  <button
                                    onClick={() => handleSuspend(user.id, !user.suspended)}
                                    disabled={actionLoading === user.id || user.id === currentUser.id}
                                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                                      user.suspended
                                        ? 'bg-green-500 text-white hover:bg-green-600'
                                        : 'bg-yellow-500 text-white hover:bg-yellow-600'
                                    } ${
                                      actionLoading === user.id || user.id === currentUser.id
                                        ? 'opacity-50 cursor-not-allowed'
                                        : ''
                                    }`}
                                  >
                                    {user.suspended ? 'Unsuspend' : 'Suspend'}
                                  </button>
                                  <button
                                    onClick={() => handleDelete(user.id)}
                                    disabled={actionLoading === user.id || user.id === currentUser.id}
                                    className="px-3 py-1 rounded-lg text-xs font-bold bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    Delete
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden space-y-4">
                  {users.map((user) => (
                    <div
                      key={user.id}
                      className="bg-[#aec4e3]/10 rounded-xl border border-[#8aa1bf]/30 p-4 space-y-3"
                    >
                      <div>
                        <h3 className="text-lg font-bold text-[#2e4063] mb-1">
                          {user.name || 'No name'}
                        </h3>
                        <p className="text-sm text-[#4b6383] break-all">{user.email}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <div>
                          <label className="text-xs font-bold text-[#2e4063] block mb-1">Role</label>
                          <select
                            value={user.role}
                            onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                            disabled={actionLoading === user.id || user.id === currentUser.id}
                            className={`px-3 py-1 rounded-full text-xs font-bold border ${getRoleColor(user.role)} ${
                              actionLoading === user.id || user.id === currentUser.id
                                ? 'opacity-50 cursor-not-allowed'
                                : 'cursor-pointer hover:opacity-80'
                            }`}
                          >
                            <option value="player">Player</option>
                            <option value="author">Author</option>
                            <option value="editor">Editor</option>
                            <option value="administrator">Administrator</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-bold text-[#2e4063] block mb-1">Status</label>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold inline-block ${
                              user.suspended
                                ? 'bg-red-100 text-red-800 border border-red-200'
                                : user.deleted
                                ? 'bg-gray-100 text-gray-800 border border-gray-200'
                                : 'bg-green-100 text-green-800 border border-green-200'
                            }`}
                          >
                            {user.deleted ? 'Deleted' : user.suspended ? 'Suspended' : 'Active'}
                          </span>
                        </div>
                        <div>
                          <label className="text-xs font-bold text-[#2e4063] block mb-1">Created</label>
                          <p className="text-xs text-[#4b6383]">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      {!user.deleted && (
                        <div className="flex gap-2 pt-2">
                          <button
                            onClick={() => handleSuspend(user.id, !user.suspended)}
                            disabled={actionLoading === user.id || user.id === currentUser.id}
                            className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-colors ${
                              user.suspended
                                ? 'bg-green-500 text-white hover:bg-green-600'
                                : 'bg-yellow-500 text-white hover:bg-yellow-600'
                            } ${
                              actionLoading === user.id || user.id === currentUser.id
                                ? 'opacity-50 cursor-not-allowed'
                                : ''
                            }`}
                          >
                            {user.suspended ? 'Unsuspend' : 'Suspend'}
                          </button>
                          <button
                            onClick={() => handleDelete(user.id)}
                            disabled={actionLoading === user.id || user.id === currentUser.id}
                            className="flex-1 px-3 py-2 rounded-lg text-xs font-bold bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Create User Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-4">
          <div
            className="absolute inset-0 bg-[#2e4063]/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsCreateModalOpen(false)}
          />
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-md z-10 overflow-hidden animate-in fade-in zoom-in duration-200 border border-[#8aa1bf]/30 max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6 border-b border-[#8aa1bf]/30 flex justify-between items-center bg-[#aec4e3]/30">
              <h3 className="text-lg sm:text-xl font-bold text-[#2e4063]">Create New User</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 hover:bg-[#8aa1bf]/50 rounded-full transition-colors text-[#4b6383]"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="p-4 sm:p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#2e4063] mb-2">Email</label>
                <input
                  type="email"
                  value={createEmail}
                  onChange={(e) => setCreateEmail(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#8aa1bf] px-4 py-3 focus:border-[#2e4063] focus:outline-none text-[#2e4063]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#2e4063] mb-2">Password</label>
                <input
                  type="password"
                  value={createPassword}
                  onChange={(e) => setCreatePassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full rounded-xl border border-[#8aa1bf] px-4 py-3 focus:border-[#2e4063] focus:outline-none text-[#2e4063]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#2e4063] mb-2">Username</label>
                <input
                  type="text"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#8aa1bf] px-4 py-3 focus:border-[#2e4063] focus:outline-none text-[#2e4063]"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#2e4063] mb-2">Role</label>
                <select
                  value={createRole}
                  onChange={(e) => setCreateRole(e.target.value)}
                  className="w-full rounded-xl border border-[#8aa1bf] px-4 py-3 focus:border-[#2e4063] focus:outline-none text-[#2e4063]"
                >
                  <option value="player">Player</option>
                  <option value="author">Author</option>
                  <option value="editor">Editor</option>
                  <option value="administrator">Administrator</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1 bg-white border border-[#8aa1bf] text-[#4b6383] py-2.5 rounded-xl font-bold text-sm hover:bg-[#aec4e3]/50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading === 'create'}
                  className="flex-1 bg-[#4b6383] text-white py-2.5 rounded-xl font-bold text-sm hover:bg-[#2e4063] transition-colors disabled:opacity-50 shadow-sm"
                >
                  {actionLoading === 'create' ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminUserManagement

