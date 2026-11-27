import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import SnakeGame from '../components/games/SnakeGame'
import TicTacToeGame from '../components/games/TicTacToeGame'
import MemoryGame from '../components/games/MemoryGame'
import { getApiUrl, getImageUrl } from '../lib/apiConfig'

interface PageLink {
  choice: string
  xp: number
  nextPageId: number
  nextPage: { id: number; index: number }
  requiredClasses?: { className: string }[]
  classes?: string[]
}

interface Page {
  id: number
  content: string
  index: number
  nextLinks: PageLink[]
  gameType?: string | null
  gameXP?: number | null
  imageUrl?: string | null
}

type Character = {
  id: number
  key: string
  label: string
  characterClasses?: { className: string }[]
}

type Avatar = {
  id: number
  avatarName: string
  character: Character
}

const BookReader = () => {
  const { bookId } = useParams<{ bookId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [currentPage, setCurrentPage] = useState<Page | null>(null)
  const [avatar, setAvatar] = useState<Avatar | null>(null)
  const [isPageLoading, setIsPageLoading] = useState(true)
  const [isAvatarLoading, setIsAvatarLoading] = useState(true)
  const [pageIndex, setPageIndex] = useState<number>(parseInt(searchParams.get('page') || '1'))
  
  const [gameCompleted, setGameCompleted] = useState(false)
  const [showWinModal, setShowWinModal] = useState(false)
  const [earnedXP, setEarnedXP] = useState(0)

  const getFullImageUrl = (path?: string | null) => {
    if (!path) return null
    if (path.startsWith('data:') || path.startsWith('blob:') || path.startsWith('http')) return path
    return getImageUrl(path)
  }

  useEffect(() => {
    const fetchAvatar = async () => {
      if (!user) { setIsAvatarLoading(false); return }
      try {
        const response = await fetch(getApiUrl('/api/active-avatar'), { credentials: 'include' })
        const data = await response.json()
        if (data.avatar) {
          setAvatar(data.avatar)
        }
      } catch (e) { console.error('Erreur Avatar:', e) } finally { setIsAvatarLoading(false) }
    }
    fetchAvatar()
  }, [user])

  useEffect(() => {
    const fetchPage = async () => {
      if (!bookId) return
      setIsPageLoading(true)
      setGameCompleted(false)
      try {
        const response = await fetch(getApiUrl(`/api/getNeighboursPages/${bookId}/${pageIndex}`))
        const data = await response.json()
        if (data.error) return alert(data.error)
        setCurrentPage(data.currentPage)
      } catch (e) { console.error('Erreur Page:', e) } finally { setIsPageLoading(false) }
    }
    fetchPage()
  }, [bookId, pageIndex])

  const filteredLinks = useMemo(() => {
    if (!currentPage) return []

    if (!avatar) {
      return currentPage.nextLinks.filter(link => {
        const required = [
          ...(link.requiredClasses?.map(r => r.className.toUpperCase().trim()) || []),
          ...(link.classes?.map(c => c.toUpperCase().trim()) || [])
        ]
        const isStandard = required.length === 0 || required.includes('STANDARD') || required.includes('*')
        return isStandard
      })
    }

    const userKey = avatar?.character?.key?.toUpperCase().trim() || "AUCUNE_KEY"
    const userClasses = (avatar?.character?.characterClasses || []).map(c => c.className.toUpperCase().trim())

    return currentPage.nextLinks.filter(link => {
      const required = [
        ...(link.requiredClasses?.map(r => r.className.toUpperCase().trim()) || []),
        ...(link.classes?.map(c => c.toUpperCase().trim()) || [])
      ]

      const isStandard = required.length === 0 || required.includes('STANDARD') || required.includes('*')

      if (isStandard) {
        return true
      }

      const hasAccess = required.some(req => req === userKey || userClasses.includes(req))
      return hasAccess
    })
  }, [currentPage, avatar])

  const handleChoice = async (nextIndex: number) => {
    if (!user || !bookId) return
    try {
      await fetch(getApiUrl('/api/updateReadingProgress'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, bookId: parseInt(bookId), currentPageIndex: nextIndex }),
      })
      setPageIndex(nextIndex)
    } catch (e) { console.error(e) }
  }

  const handleBack = () => navigate(searchParams.get('from') === 'my-readings' ? '/my-readings' : '/books')

  const saveGameScore = async (xpEarned: number, score: number) => {
    if (!user || !currentPage || !currentPage.gameType || xpEarned === 0) return
    
    try {
      const response = await fetch(getApiUrl('/api/saveGameScore'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          pageId: currentPage.id,
          gameType: currentPage.gameType,
          score: score,
          xpEarned: xpEarned
        })
      })
      
      if (!response.ok) {
        const data = await response.json()
        console.error('Erreur lors de la sauvegarde du score:', data.error)
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du score:', error)
    }
  }

  const handleGameComplete = (xp?: number, score?: number) => {
    const xpEarned = xp || 0
    const gameScoreValue = score || 0
    setEarnedXP(xpEarned)
    setShowWinModal(true)
    if (xpEarned > 0) {
      saveGameScore(xpEarned, gameScoreValue)
    }
  }

  if (isPageLoading || isAvatarLoading) return (
    <div className="min-h-screen bg-[#aec4e3] flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#2e4063] border-t-transparent"></div>
    </div>
  )

  if (!currentPage) return null

  const isEndOfStory = !currentPage.nextLinks || currentPage.nextLinks.length === 0

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col items-center">
      {/* Header */}
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-8 shadow-md z-50 shrink-0">
        <h1 className="text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
        <button onClick={handleBack} className="px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold hover:bg-white transition-all">Exit</button>
      </div>

      <main className="flex-1 w-full max-w-4xl p-6 flex flex-col items-center gap-6">
        {/* Page Badge outside */}
        <div className="w-full flex justify-start">
          <span className="px-5 py-2 bg-[#2e4063] text-white rounded-full text-xs font-bold uppercase tracking-widest shadow-lg">
            Page {currentPage.index}
          </span>
        </div>

        {/* Page Card Container */}
        <div className="relative w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden min-h-[500px] flex flex-col border border-white">
          {currentPage.imageUrl && (
            <>
              <img src={getFullImageUrl(currentPage.imageUrl)!} alt="" className="absolute inset-0 w-full h-full object-cover z-0" />
              <div className="absolute inset-0 bg-black/50 z-1"></div>
            </>
          )}

          <div className="relative z-10 flex-1 flex flex-col p-8 sm:p-12 overflow-y-auto custom-scrollbar justify-center">
            {currentPage.gameType && !gameCompleted ? (
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 inline-block shadow-2xl mx-auto">
                {currentPage.gameType === 'snake' && <SnakeGame onComplete={handleGameComplete} onSkip={() => setGameCompleted(true)} />}
                {currentPage.gameType === 'tictactoe' && <TicTacToeGame onComplete={handleGameComplete} onSkip={() => setGameCompleted(true)} gameXP={currentPage.gameXP} />}
                {currentPage.gameType === 'memory' && <MemoryGame onComplete={handleGameComplete} onSkip={() => setGameCompleted(true)} gameXP={currentPage.gameXP} />}
              </div>
            ) : (
              <div 
                className={`max-w-none preview-content font-medium ${currentPage.imageUrl ? 'text-white drop-shadow-md' : 'text-[#1e293b]'}`}
                style={{ textShadow: currentPage.imageUrl ? '0 2px 4px rgba(0,0,0,0.8)' : 'none' }}
                dangerouslySetInnerHTML={{ __html: currentPage.content || '<p class="italic">Empty content</p>' }} 
              />
            )}
          </div>
        </div>

        {/* Choices List */}
        {(!currentPage.gameType || gameCompleted) && (
          <div className="w-full max-w-2xl mx-auto pb-12 mt-4">
            {isEndOfStory ? (
              <div className="text-center p-10 bg-white/40 backdrop-blur-md rounded-3xl border-2 border-dashed border-white/50">
                <h3 className="text-xl font-bold text-[#2e4063] mb-6">You have finished this journey</h3>
                <button onClick={() => handleChoice(1)} className="px-10 py-4 bg-[#2e4063] text-white rounded-2xl font-bold hover:scale-105 transition-transform shadow-xl">Restart story</button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredLinks.length > 0 ? (
                  filteredLinks.map((link, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleChoice(link.nextPage.index)}
                      className="group flex items-center justify-between p-6 bg-white rounded-2xl shadow-sm border-2 border-transparent hover:border-[#2e4063] hover:shadow-xl transition-all text-left"
                    >
                      <span className="font-bold text-[#2e4063] text-lg">{link.choice}</span>
                      <span className="text-xs font-black text-green-600 bg-green-50 px-4 py-1.5 rounded-full">+{link.xp} XP</span>
                    </button>
                  ))
                ) : (
                  <div className="p-10 bg-white/30 backdrop-blur-sm rounded-3xl border-2 border-white/50 text-center">
                    <p className="text-[#2e4063] font-bold opacity-40">No available choices match your class or skills.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {showWinModal && (
        <div className="fixed inset-0 bg-[#2e4063]/80 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full text-center shadow-2xl">
            <h3 className="text-2xl font-bold text-green-600 mb-2">Victory</h3>
            <p className="text-gray-500 mb-6">+{earnedXP} XP earned!</p>
            <button onClick={() => { setShowWinModal(false); setGameCompleted(true); }} className="w-full py-4 bg-[#2e4063] text-white rounded-xl font-bold">Continue story</button>
          </div>
        </div>
      )}

      <style>{`
        .preview-content h1, .preview-content h2, .preview-content h3 { margin: 0.5em 0; color: inherit; }
        .preview-content p { margin: 1em 0; color: inherit; font-size: 1.3em; line-height: 1.6; }
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.1); border-radius: 10px; }
        .prose-invert.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.3); }
      `}</style>
    </div>
  )
}

export default BookReader