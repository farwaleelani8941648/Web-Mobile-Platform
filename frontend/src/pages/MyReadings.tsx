import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import ActiveAvatarBadge from '../components/ActiveAvatarBadge'
import { getApiUrl } from '../lib/apiConfig'

interface Reading {
  bookId: number
  bookName: string
  minReadingAge: number
  author: {
    name: string
    email: string
  }
  currentPage: number
  totalPages: number
  progressPercent: number
  completed: boolean
  collection?: {
    id: string
    name: string
    genre: string | null
  } | null
}

interface Collection {
  id: string
  name: string
  genre: string | null
  readings: Reading[]
}

const MyReadings = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [collections, setCollections] = useState<Collection[]>([])
  const [allReadings, setAllReadings] = useState<Reading[]>([])
  const [loading, setLoading] = useState(true)
  const [showRestartModal, setShowRestartModal] = useState(false)
  const [modalData, setModalData] = useState<{ bookId: number; bookName: string } | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const fetchReadings = async () => {
      if (!user) {
        return
      }

      setLoading(true)

      try {
        const response = await fetch(getApiUrl(`/api/getUserReadings/${user.id}`))
        const data = await response.json()
        setCollections(data.collections || [])
        setAllReadings(data.allReadings || [])
      } catch (error) {
        console.error('Error fetching readings:', error)
        alert('Error loading your readings')
      } finally {
        setLoading(false)
      }
    }

    fetchReadings()
  }, [user])

  const handleContinueReading = (bookId: number, currentPage: number) => {
    navigate(`/read/${bookId}?page=${currentPage}&from=my-readings`)
  }

  const handleRestartReading = (bookId: number, bookName: string) => {
    setModalData({ bookId, bookName })
    setShowRestartModal(true)
  }

  const confirmRestart = async () => {
    if (!user || !modalData) return

    try {
      const response = await fetch(getApiUrl('/api/startReading'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          bookId: modalData.bookId,
          restart: true,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setShowRestartModal(false)
        navigate(`/read/${modalData.bookId}?page=1&from=my-readings`)
      } else {
        alert('Error restarting reading')
      }
    } catch (error) {
      console.error('Error restarting reading:', error)
      alert('Server connection error')
    }
  }

  const handleBack = () => {
    navigate('/dashboard')
  }

  const filterList = (list: Reading[]) => list.filter((reading) => {
    const searchLower = searchTerm.toLowerCase()
    const bookName = (reading.bookName || '').toLowerCase()
    const authorName = (reading.author.name || reading.author.email || '').toLowerCase()

    return bookName.includes(searchLower) || authorName.includes(searchLower)
  })

  const filterCollections = (collections: Collection[]) => {
    if (!searchTerm) return collections

    const searchLower = searchTerm.toLowerCase()

    return collections
      .map(collection => {
        const collectionNameMatch = (collection.name || '').toLowerCase().includes(searchLower)
        const collectionGenreMatch = (collection.genre || '').toLowerCase().includes(searchLower)

        if (collectionNameMatch || collectionGenreMatch) {
          return collection
        }

        const filteredReadings = collection.readings.filter(reading => {
          const bookName = (reading.bookName || '').toLowerCase()
          const authorName = (reading.author.name || reading.author.email || '').toLowerCase()
          return bookName.includes(searchLower) || authorName.includes(searchLower)
        })

        if (filteredReadings.length > 0) {
          return { ...collection, readings: filteredReadings }
        }

        return null
      })
      .filter((collection): collection is Collection => collection !== null)
  }

  if (loading) return (
    <div className="min-h-screen bg-[#aec4e3] flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#2e4063]"></div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-12 sm:h-14 md:h-16 bg-[#2e4063] flex items-center justify-between px-3 sm:px-6 md:px-8 z-50 shadow-md sticky top-0">
        <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
          <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3">
            <div className="bg-white rounded-full px-2 sm:px-3 md:px-4 py-0.5 sm:py-1 shadow-sm bg-opacity-90">
              <ActiveAvatarBadge />
            </div>
            <button
              onClick={() => navigate('/ladderxp')}
              className="px-2 sm:px-4 md:px-6 py-1 sm:py-1.5 md:py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full text-xs sm:text-sm md:text-base font-bold hover:bg-[#aec4e3] transition-colors shadow-sm"
            >
              Ladder XP
            </button>
          </div>
        </div>
        <button
          onClick={handleBack}
          className="px-2 sm:px-4 md:px-6 py-1 sm:py-1.5 md:py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full text-xs sm:text-sm md:text-base font-bold hover:bg-[#aec4e3] transition-colors shadow-sm"
        >
          <span className="hidden sm:inline">Back to Dashboard</span>
          <span className="sm:hidden">Back</span>
        </button>
      </div>

      <main className="flex-1 overflow-y-auto">
        <div className="bg-gradient-to-b from-[#2e4063] to-[#aec4e3] pt-6 sm:pt-8 md:pt-12 pb-12 sm:pb-16 md:pb-20 px-4 sm:px-6 md:px-8">
          <div className="max-w-4xl mx-auto text-center space-y-4 sm:space-y-6 md:space-y-8">
            <div className="space-y-1 sm:space-y-2">
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight">My Readings</h2>
              <p className="text-[#aec4e3] text-sm sm:text-base md:text-lg font-medium">Continue your adventures and track your progress</p>
            </div>

            <div className="relative max-w-2xl mx-auto group">
              <div className="absolute -inset-1 bg-gradient-to-r from-[#8aa1bf] to-[#4b6383] rounded-xl sm:rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              <input
                type="text"
                placeholder="Search your readings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="relative w-full px-4 sm:px-6 md:px-8 py-3 sm:py-4 md:py-5 pl-10 sm:pl-12 md:pl-16 rounded-xl sm:rounded-2xl bg-white border-none text-[#2e4063] text-sm sm:text-base md:text-lg focus:outline-none shadow-2xl transition-all"
              />
              <svg className="absolute left-3 sm:left-4 md:left-6 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-[#4b6383]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="max-w-[1600px] mx-auto pb-12 sm:pb-16 md:pb-24 px-4 sm:px-6 md:px-8 lg:px-12 -mt-6 sm:-mt-8 md:-mt-10">
          {allReadings.length === 0 ? (
            <div className="bg-white rounded-2xl sm:rounded-3xl md:rounded-[2rem] shadow-2xl p-8 sm:p-12 md:p-16 text-center border border-white/20">
              <div className="text-4xl sm:text-5xl md:text-6xl mb-4 sm:mb-6">📚</div>
              <h3 className="text-xl sm:text-2xl font-black text-[#2e4063] mb-2 sm:mb-4 tracking-tight">No readings yet</h3>
              <p className="text-sm sm:text-base text-[#4b6383] mb-6 sm:mb-8 font-medium">Start your first adventure in our digital library!</p>
              <button
                onClick={() => navigate('/books')}
                className="px-6 sm:px-8 py-3 sm:py-4 bg-[#2e4063] text-white rounded-xl sm:rounded-2xl text-sm sm:text-base font-bold hover:bg-[#4b6383] transition-all"
              >
                Discover Books
              </button>
            </div>
          ) : (
            <div className="space-y-10 sm:space-y-12 md:space-y-16">
              {filterCollections(collections).map(collection => (
                <section key={collection.id} className="space-y-4 sm:space-y-6">
                  <div className="flex items-center gap-3 sm:gap-4 border-b border-[#2e4063]/10 pb-3 sm:pb-4">
                    <h3 className="text-base sm:text-lg md:text-xl font-black text-[#2e4063] tracking-tight uppercase">
                      {collection.name}
                    </h3>
                    {collection.genre && (
                      <span className="px-2 sm:px-3 py-0.5 bg-[#2e4063] text-white text-[8px] sm:text-[10px] font-black rounded-full uppercase tracking-widest">
                        {collection.genre}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-6 sm:pb-8 md:pb-10 pt-2 sm:pt-4 -mt-2 sm:-mt-4 snap-x scrollbar-hide">
                    {collection.readings.map(reading => (
                      <ReadingCard
                        key={reading.bookId}
                        reading={reading}
                        onContinue={handleContinueReading}
                        onRestart={handleRestartReading}
                      />
                    ))}
                  </div>
                </section>
              ))}

              <section className="space-y-6 sm:space-y-8">
                <div className="flex items-center gap-3 sm:gap-4 border-b border-[#2e4063]/10 pb-3 sm:pb-4">
                  <h3 className="text-base sm:text-lg md:text-xl font-black text-[#2e4063] tracking-tight uppercase">
                    All My Readings
                  </h3>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 sm:gap-6 md:gap-8">
                  {filterList(allReadings).map(reading => (
                    <ReadingCard
                      key={reading.bookId}
                      reading={reading}
                      onContinue={handleContinueReading}
                      onRestart={handleRestartReading}
                      isGrid
                    />
                  ))}
                </div>

                {filterList(allReadings).length === 0 && (
                  <div className="bg-white rounded-2xl sm:rounded-3xl md:rounded-[2rem] shadow-2xl p-8 sm:p-12 md:p-16 text-center border border-white/20">
                    <div className="text-4xl sm:text-5xl md:text-6xl mb-4 sm:mb-6">🔍</div>
                    <h3 className="text-xl sm:text-2xl font-black text-[#2e4063] mb-2 sm:mb-4 tracking-tight">No results</h3>
                    <p className="text-sm sm:text-base text-[#4b6383] font-medium">No readings match "{searchTerm}"</p>
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </main>

      {showRestartModal && modalData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-[#2e4063]/80 backdrop-blur-md" onClick={() => setShowRestartModal(false)} />
          <div className="bg-white rounded-2xl sm:rounded-3xl md:rounded-[2rem] shadow-2xl max-w-md w-full p-6 sm:p-8 md:p-10 z-10 border border-white/20 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-[#8aa1bf]"></div>
            <h3 className="text-xl sm:text-2xl font-black text-[#2e4063] mb-3 sm:mb-4 tracking-tight">Restart Reading?</h3>
            <p className="text-sm sm:text-base text-[#4b6383] mb-2 font-medium">
              Are you sure you want to restart <span className="text-[#2e4063] font-bold">"{modalData.bookName}"</span>?
            </p>
            <p className="text-xs sm:text-sm text-[#8aa1bf] mb-6 sm:mb-8 font-medium">
              Your current progress will be lost.
            </p>
            <div className="space-y-2 sm:space-y-3">
              <button
                onClick={confirmRestart}
                className="w-full py-3 sm:py-4 bg-[#2e4063] text-white rounded-xl sm:rounded-2xl text-sm sm:text-base font-bold hover:bg-[#4b6383] transition-all"
              >
                Yes, restart
              </button>
              <button
                onClick={() => setShowRestartModal(false)}
                className="w-full py-3 sm:py-4 bg-transparent border-2 border-[#aec4e3] text-[#4b6383] rounded-xl sm:rounded-2xl text-sm sm:text-base font-bold hover:bg-[#aec4e3]/20 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const ReadingCard = ({
  reading,
  onContinue,
  onRestart,
  isGrid = false
}: {
  reading: Reading
  onContinue: (bookId: number, currentPage: number) => void
  onRestart: (bookId: number, bookName: string) => void
  isGrid?: boolean
}) => {
  const [showActions, setShowActions] = useState(false)

  return (
    <div
      className={`${isGrid ? 'w-full' : 'min-w-[140px] sm:min-w-[160px] md:min-w-[180px] snap-center'} group cursor-pointer`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      onClick={() => onContinue(reading.bookId, reading.currentPage)}
    >
      <div className="relative aspect-[3/4.2] rounded-xl sm:rounded-2xl overflow-hidden bg-gradient-to-br from-[#4b6383] to-[#2e4063] shadow-lg transition-all duration-500 group-hover:-translate-y-2 sm:group-hover:-translate-y-3 group-hover:shadow-2xl group-hover:shadow-[#2e4063]/40">
        <div className="w-full h-full flex items-center justify-center p-4 sm:p-6 text-center">
          <span className="text-white font-black text-[8px] sm:text-[10px] uppercase tracking-widest line-clamp-4">{reading.bookName || 'Story'}</span>
        </div>

        <div className="absolute top-2 sm:top-3 right-2 sm:right-3">
          <span className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-black/50 backdrop-blur-md rounded-md sm:rounded-lg text-[8px] sm:text-[9px] text-white font-black">
            {reading.minReadingAge || 0}+
          </span>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1.5 sm:h-2 bg-gray-300">
          <div
            className={`h-full ${reading.completed ? 'bg-green-500' : 'bg-blue-500'} transition-all duration-300`}
            style={{ width: '100%' }}
          />
        </div>

        <div className={`absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent transition-opacity ${showActions ? 'opacity-100' : 'opacity-0'} flex flex-col items-center justify-end p-2 sm:p-3 md:p-4 gap-1.5 sm:gap-2`}>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onContinue(reading.bookId, reading.completed ? 1 : reading.currentPage)
            }}
            className="w-full py-1.5 sm:py-2 bg-white text-[#2e4063] rounded-lg sm:rounded-xl font-black text-[8px] sm:text-[10px] uppercase hover:bg-[#aec4e3] transition-all"
          >
            {reading.completed ? 'Read Again' : 'Continue'}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onRestart(reading.bookId, reading.bookName)
            }}
            className="w-full py-1.5 sm:py-2 bg-transparent border border-white sm:border-2 text-white rounded-lg sm:rounded-xl font-black text-[8px] sm:text-[10px] uppercase hover:bg-white/20 transition-all"
          >
            Restart
          </button>
        </div>
      </div>

      <div className="mt-2 sm:mt-3 md:mt-4 px-0.5 sm:px-1">
        <h4 className="font-black text-[#2e4063] text-xs sm:text-sm truncate uppercase tracking-tight">
          {reading.bookName || 'Untitled'}
        </h4>
        <p className="text-[8px] sm:text-[10px] text-[#4b6383] font-bold uppercase tracking-wider opacity-70 truncate">
          By {reading.author.name || reading.author.email}
        </p>
      </div>
    </div>
  )
}

export default MyReadings
