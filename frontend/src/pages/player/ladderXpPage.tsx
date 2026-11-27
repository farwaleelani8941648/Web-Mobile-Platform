import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { getApiUrl } from '../../lib/apiConfig'

interface LeaderboardEntry {
  id: number
  avatarName: string
  xp: number
  userId: string
  userName: string
  characterName: string
  rank: number
}

interface LeaderboardData {
  top10: LeaderboardEntry[]
  userAvatar: LeaderboardEntry | null
}

const LadderXp = () => {
  const navigate = useNavigate()
  const { user: _user } = useAuth()
  const [leaderboard, setLeaderboard] = useState<LeaderboardData>({ top10: [], userAvatar: null })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch(getApiUrl('/api/getLeaderboard'), {
          credentials: 'include',
        })
        
        if (!response.ok) {
          throw new Error('Failed to fetch leaderboard')
        }
        
        const data = await response.json()
        setLeaderboard(data)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching leaderboard:', error)
        setLoading(false)
      }
    }

    fetchLeaderboard()
  }, [])

  const getRankBg = (rank: number) => {
    if (rank === 1) return "bg-gradient-to-r from-yellow-100 to-amber-100 border-yellow-400"
    if (rank === 2) return "bg-gradient-to-r from-gray-100 to-slate-100 border-gray-400"
    if (rank === 3) return "bg-gradient-to-r from-orange-100 to-amber-100 border-orange-400"
    return "bg-white border-[#8aa1bf]"
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return "🥇"
    if (rank === 2) return "🥈"
    if (rank === 3) return "🥉"
    return null
  }

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col relative selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-8 z-10 shadow-md">
        <h1 className="text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold hover:bg-[#aec4e3] transition-colors shadow-sm"
        >
          Dashboard
        </button>
      </div>

      <div className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
        <div className="max-w-5xl mx-auto">
          <div className="mb-6 sm:mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#2e4063] mb-2">XP Leaderboard</h2>
            <p className="text-sm sm:text-base text-[#4b6383]">Top 10 players by experience points</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="bg-white rounded-3xl shadow-2xl shadow-[#2e4063]/20 p-12 border border-[#8aa1bf]/30">
                <div className="flex flex-col items-center gap-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#8aa1bf] border-t-[#2e4063]"></div>
                  <p className="text-[#2e4063] font-semibold text-lg">Loading leaderboard...</p>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Top 10 Leaderboard */}
              <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl shadow-[#2e4063]/20 overflow-hidden border border-[#8aa1bf]/30 mb-6">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-[#2e4063] to-[#4b6383]">
                      <tr>
                        <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-white uppercase tracking-wider w-20 sm:w-24">
                          Rank
                        </th>
                        <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                          Avatar
                        </th>
                        <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                          Player
                        </th>
                        <th className="px-4 sm:px-6 py-3 sm:py-4 text-right text-xs font-bold text-white uppercase tracking-wider">
                          XP
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#8aa1bf]/20">
                      {leaderboard.top10.map((entry) => {
                        const rankIcon = getRankIcon(entry.rank)
                        return (
                          <tr
                            key={entry.id}
                            className={`transition-colors hover:bg-[#aec4e3]/20 border-l-4 ${getRankBg(entry.rank)}`}
                          >
                            <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                {rankIcon && <span className="text-xl">{rankIcon}</span>}
                                <span className="text-base sm:text-lg font-bold text-[#2e4063]">
                                  #{entry.rank}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                              <div>
                                <div className="text-sm sm:text-base font-semibold text-[#2e4063]">
                                  {entry.avatarName || entry.characterName}
                                </div>
                                {entry.characterName && entry.avatarName && entry.characterName !== entry.avatarName && (
                                  <div className="text-xs text-[#4b6383] mt-0.5">
                                    {entry.characterName}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                              <div className="text-xs sm:text-sm text-[#4b6383]">
                                {entry.userName}
                              </div>
                            </td>
                            <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-right">
                              <div className="text-sm sm:text-base font-bold text-[#2e4063]">
                                {entry.xp.toLocaleString('en-US')}
                                <span className="text-xs sm:text-sm text-[#4b6383] ml-1">XP</span>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {leaderboard.top10.length === 0 && !loading && (
                  <div className="text-center py-12 text-[#4b6383]">
                    No avatars found
                  </div>
                )}
              </div>

              {/* User's Avatar (if not in top 10) */}
              {leaderboard.userAvatar && (
                <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl shadow-[#2e4063]/20 overflow-hidden border-2 border-[#8aa1bf]">
                  <div className="bg-gradient-to-r from-[#8aa1bf] to-[#aec4e3] px-4 sm:px-6 py-3">
                    <h3 className="text-sm sm:text-base font-bold text-[#2e4063]">Your Rank</h3>
                  </div>
                  <div className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xl sm:text-2xl font-bold text-[#2e4063]">
                            #{leaderboard.userAvatar.rank}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm sm:text-base font-semibold text-[#2e4063]">
                            {leaderboard.userAvatar.avatarName || leaderboard.userAvatar.characterName}
                          </div>
                          {leaderboard.userAvatar.characterName && leaderboard.userAvatar.avatarName && leaderboard.userAvatar.characterName !== leaderboard.userAvatar.avatarName && (
                            <div className="text-xs text-[#4b6383] mt-0.5">
                              {leaderboard.userAvatar.characterName}
                            </div>
                          )}
                          <div className="text-xs sm:text-sm text-[#4b6383] mt-1">
                            {leaderboard.userAvatar.userName}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-base sm:text-lg font-bold text-[#2e4063]">
                          {leaderboard.userAvatar.xp.toLocaleString('en-US')}
                          <span className="text-xs sm:text-sm text-[#4b6383] ml-1">XP</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default LadderXp