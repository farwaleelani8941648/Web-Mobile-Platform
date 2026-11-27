import { useNavigate } from 'react-router-dom'
import { authClient } from '../lib/auth-client'
import { useAuth } from '../hooks/useAuth'
import { useState, useEffect } from 'react'
import ActiveAvatarBadge from '../components/ActiveAvatarBadge'
import { getApiUrl } from '../lib/apiConfig'

interface EditorInvite {
  id: string;
  editor: {
    name: string | null;
    email: string | null;
  };
  createdAt: string;
}

const Dashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [userRole, setUserRole] = useState<'author' | 'administrator' | 'editor' | 'player'>('player')
  
  const [pendingInvites, setPendingInvites] = useState<EditorInvite[]>([]);
  const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);
  const [isLoadingInvites, setIsLoadingInvites] = useState(false);

  useEffect(() => {
    if (user && (user as any).role) {
      setUserRole((user as any).role)
    }
  }, [user])

  useEffect(() => {
    if (userRole === 'author') {
      fetchInvites();
    }
  }, [userRole]);

  const fetchInvites = async () => {
    try {
      const response = await fetch(getApiUrl("/api/getPendingInvites"), { credentials: 'include' });
      const result = await response.json();
      if (result.success) {
        setPendingInvites(result.data);
      }
    } catch (error) {
      console.error("Error fetching invites", error);
    }
  };

  const handleLogout = async () => {
    try {
      await authClient.signOut()
      navigate('/')
    } catch (error) {
      console.error('Logout error:', error)
      alert('Error during logout')
    }
  }

  const handleAcceptInvite = async (id: string) => {
    setIsLoadingInvites(true);
    try {
        const response = await fetch(getApiUrl(`/api/acceptInvite/${id}`), {
            method: 'POST',
            credentials: 'include'
        });
        if (response.ok) {
            setPendingInvites(prev => prev.filter(invite => invite.id !== id));
        }
    } catch (error) {
        console.error("Error accepting invite", error);
    } finally {
        setIsLoadingInvites(false);
    }
  };

  const handleRefuseInvite = async (id: string) => {
    setIsLoadingInvites(true);
    try {
        const response = await fetch(getApiUrl(`/api/refuseInvite/${id}`), {
            method: 'DELETE',
            credentials: 'include'
        });
        if (response.ok) {
            setPendingInvites(prev => prev.filter(invite => invite.id !== id));
        }
    } catch (error) {
        console.error("Error refusing invite", error);
    } finally {
        setIsLoadingInvites(false);
    }
  };

  const navigateToBooksPanel = () => navigate('/booksPanel')
  const handleMyBooks = () => navigate('/my-readings')
  const handleSearchBook = () => navigate('/books')
  const navigateToPlayer = () => navigate('/player')
  const navigateToAdminPanel = () => navigate('/admin-dashboard')
  const navigateToEditorPanel = () => navigate('/editorPanel')
  const navigateToLadderXp = () => navigate('/ladderxp')

  if (!user) return null

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col relative selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-8 z-10 shadow-md">
        
        <div className="flex items-center gap-6">
            <h1 className="text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
            {userRole === 'player' && (
                <div className="bg-white rounded-full px-4 py-1 shadow-sm bg-opacity-90">
                    <ActiveAvatarBadge />
                </div>
            )}
        </div>
        
        <div className="flex items-center gap-4">
            {userRole === 'author' && (
                <button 
                    onClick={() => setIsNotifModalOpen(true)}
                    className="relative p-2 bg-[#4b6383] rounded-full hover:bg-[#6a81a0] transition-colors shadow-sm border border-[#4b6383]/50"
                >
                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    {pendingInvites.length > 0 && (
                        <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-500 rounded-full border-2 border-[#2e4063]">
                            {pendingInvites.length}
                        </span>
                    )}
                </button>
            )}

            <button
            onClick={handleLogout}
            className="px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold hover:bg-[#aec4e3] transition-colors shadow-sm"
            >
            Logout
            </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-5xl">
          <div className="bg-white rounded-3xl shadow-2xl shadow-[#2e4063]/20 p-10 md:p-12 border border-[#8aa1bf]/30">
            <h2 className="text-4xl font-bold text-[#2e4063] mb-2">
              Welcome, {user.name}!
            </h2>
            <div className="flex items-center gap-3 mb-12">
                <span className="px-3 py-1 bg-[#aec4e3]/50 text-[#2e4063] rounded-full text-sm font-bold uppercase tracking-wider">
                    {userRole}
                </span>
                <p className="text-[#4b6383] font-medium">{user.email}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              {userRole === 'player' && (
                <>
                  <button
                    onClick={handleMyBooks}
                    className="bg-gradient-to-br from-[#6a81a0] to-[#4b6383] rounded-2xl p-8 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left lg:col-span-2"
                  >
                    <h3 className="text-2xl font-bold text-white mb-2">Resume reading</h3>
                    <p className="text-[#aec4e3] font-medium">Continue your story where you left off</p>
                  </button>

                  <button
                    onClick={handleSearchBook}
                    className="bg-gradient-to-br from-[#8aa1bf] to-[#6a81a0] rounded-2xl p-8 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left"
                  >
                    <h3 className="text-2xl font-bold text-[#2e4063] mb-2">Search</h3>
                    <p className="text-[#2e4063]/70 font-medium">Discover new books</p>
                  </button>

                  <button
                    onClick={navigateToPlayer}
                    className="bg-gradient-to-br from-[#aec4e3] to-[#8aa1bf] rounded-2xl p-8 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left"
                  >
                    <h3 className="text-2xl font-bold text-[#2e4063] mb-2">Character</h3>
                    <p className="text-[#2e4063]/70 font-medium">Customize your hero</p>
                  </button>
                </>
              )}

              {userRole === 'author' && (
                <button
                    onClick={navigateToBooksPanel}
                    className="bg-gradient-to-br from-[#4b6383] to-[#2e4063] rounded-2xl p-8 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left lg:col-span-2"
                >
                    <h3 className="text-2xl font-bold text-white mb-2">My Books</h3>
                    <p className="text-[#aec4e3] font-medium">Manage and write your interactive stories</p>
                </button>
              )}

              {userRole === 'editor' && (
                <button
                    onClick={navigateToEditorPanel}
                    className="bg-gradient-to-br from-[#4b6383] to-[#2e4063] rounded-2xl p-8 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left lg:col-span-2"
                >
                    <h3 className="text-2xl font-bold text-white mb-2">Editor Panel</h3>
                    <p className="text-[#aec4e3] font-medium">Oversee collections and authors</p>
                </button>
              )}

              {userRole === 'administrator' && (
                <button
                  onClick={navigateToAdminPanel}
                  className="bg-gradient-to-br from-[#4b6383] to-[#2e4063] rounded-2xl p-8 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left lg:col-span-2 text-white"
                >
                  <h3 className="text-2xl font-bold mb-2">Admin Panel</h3>
                  <p className="opacity-80 font-medium">General system management</p>
                </button>
              )}

              <button
                onClick={navigateToLadderXp}
                className={`bg-gradient-to-br from-[#8aa1bf] to-[#4b6383] rounded-2xl p-8 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left ${userRole !== 'player' ? 'lg:col-span-1' : ''}`}
              >
                <h3 className="text-2xl font-bold text-white mb-2">Ladder XP</h3>
                <p className="text-[#aec4e3] font-medium">Rankings and progression</p>
              </button>

            </div>
          </div>
        </div>
      </div>

      {isNotifModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div 
                className="absolute inset-0 bg-[#2e4063]/40 backdrop-blur-sm transition-opacity"
                onClick={() => setIsNotifModalOpen(false)}
            />
            
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg z-10 overflow-hidden border border-[#8aa1bf]/30">
                <div className="p-6 border-b border-[#8aa1bf]/30 flex justify-between items-center bg-[#aec4e3]/30">
                    <h3 className="text-xl font-bold text-[#2e4063]">Editor Invitations</h3>
                    <button onClick={() => setIsNotifModalOpen(false)} className="p-1 hover:bg-[#8aa1bf]/50 rounded-full transition-colors text-[#4b6383]">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-6 max-h-[60vh] overflow-y-auto">
                    {pendingInvites.length === 0 ? (
                        <div className="text-center py-8 text-[#4b6383] font-medium">
                            <p>No pending invitations.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {pendingInvites.map((invite) => (
                                <div key={invite.id} className="bg-[#aec4e3]/20 border border-[#8aa1bf] rounded-2xl p-5 shadow-sm hover:border-[#4b6383] transition-all">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h4 className="font-bold text-[#2e4063] text-lg">{invite.editor.name || "Unknown Editor"}</h4>
                                            <p className="text-sm text-[#4b6383] font-medium">{invite.editor.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <button onClick={() => handleAcceptInvite(invite.id)} disabled={isLoadingInvites} className="flex-1 bg-[#4b6383] text-white py-2.5 rounded-xl font-bold text-sm hover:bg-[#2e4063] transition-colors disabled:opacity-50 shadow-sm">
                                            Accept
                                        </button>
                                        <button onClick={() => handleRefuseInvite(invite.id)} disabled={isLoadingInvites} className="flex-1 bg-white border border-[#8aa1bf] text-[#4b6383] py-2.5 rounded-xl font-bold text-sm hover:bg-[#aec4e3]/50 transition-colors disabled:opacity-50">
                                            Decline
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard