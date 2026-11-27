import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getApiUrl } from '../lib/apiConfig'

type BookActivity = {
  id: number
  log: string | null
  createdAt: string | null
}

type Book = {
  id: number
  name: string | null
}

const BookActivity = () => {
  const { bookId } = useParams<{ bookId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [book, setBook] = useState<Book | null>(null)
  const [activities, setActivities] = useState<BookActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!bookId) return

    const fetchBookActivities = async () => {
      setLoading(true)
      setErrorMessage(null)

      try {
        const response = await fetch(
          getApiUrl(`/api/bookActivities/${bookId}`),
          { credentials: 'include' }
        )
        
        if (!response.ok) {
          if (response.status === 403) {
            throw new Error('Vous n\'êtes pas autorisé à consulter les activités de ce livre.')
          }
          if (response.status === 404) {
            throw new Error('Livre introuvable.')
          }
          throw new Error('Impossible de charger les activités.')
        }

        const data = await response.json()
        setBook(data.book)
        const sortedActivities = data.activities?.sort(
          (a: BookActivity, b: BookActivity) =>
            new Date(b.createdAt ?? 0).getTime() -
            new Date(a.createdAt ?? 0).getTime(),
        ) ?? []
        setActivities(sortedActivities)
      } catch (error) {
        console.error('Book activities error:', error)
        setErrorMessage(
          error instanceof Error ? error.message : 'Impossible de charger les activités.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchBookActivities()
  }, [bookId])

  const formatDate = (date: string | null) => {
    if (!date) return 'Date inconnue'
    return new Date(date).toLocaleString('fr-FR')
  }

  const getBackPath = () => {
    if (user?.role === 'author') return '/booksPanel'
    if (user?.role === 'editor') return '/editorBooksPanel'
    return '/dashboard'
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col relative selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-4 sm:px-6 md:px-8 z-10 shadow-md">
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
        <button
          onClick={() => navigate(getBackPath())}
          className="px-3 sm:px-4 md:px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full text-xs sm:text-sm md:text-base font-bold hover:bg-[#aec4e3] transition-colors shadow-sm"
        >
          <span className="hidden sm:inline">Retour</span>
          <span className="sm:hidden">Retour</span>
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-4xl">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl shadow-[#2e4063]/20 p-4 sm:p-6 md:p-10 lg:p-12 border border-[#8aa1bf]/30">
            <div className="mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#2e4063] mb-2">
                Activités du livre
              </h2>
              {book && (
                <p className="text-lg sm:text-xl text-[#4b6383] font-medium">
                  {book.name ?? 'Livre sans titre'}
                </p>
              )}
            </div>

            {errorMessage && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                {errorMessage}
              </div>
            )}

            {loading ? (
              <div className="text-center py-8 text-[#4b6383] font-medium">
                Chargement des activités...
              </div>
            ) : (
              <div className="rounded-xl sm:rounded-2xl border border-[#8aa1bf]/30 bg-[#aec4e3]/10 p-3 sm:p-4">
                {activities.length === 0 ? (
                  <p className="text-xs sm:text-sm text-[#4b6383] text-center py-8">
                    Aucune activité enregistrée pour ce livre.
                  </p>
                ) : (
                  <div className="space-y-2 sm:space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {activities.map((activity) => (
                      <div
                        key={activity.id}
                        className="rounded-lg sm:rounded-xl border border-[#8aa1bf]/30 bg-white px-3 sm:px-4 py-2 sm:py-3 shadow-sm"
                      >
                        <p className="text-xs sm:text-sm text-[#4b6383] mb-1">
                          {formatDate(activity.createdAt)}
                        </p>
                        <p className="text-sm sm:text-base text-[#2e4063] break-words">
                          {activity.log ?? 'Aucun contenu de log.'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookActivity

