import { type FormEvent, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { getApiUrl } from '../lib/apiConfig'

type BookSummary = {
  id: number
  name: string | null
  author?: {
    name: string | null
    email: string | null
  } | null
}

type BookActivity = {
  id: number
  log: string | null
  createdAt: string | null
}

const AdminBookActivity = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [searchBy, setSearchBy] = useState<'all' | 'title' | 'author'>('all')
  const [books, setBooks] = useState<BookSummary[]>([])
  const [booksLoading, setBooksLoading] = useState(false)
  const [selectedBook, setSelectedBook] = useState<BookSummary | null>(null)
  const [activities, setActivities] = useState<BookActivity[]>([])
  const [activitiesLoading, setActivitiesLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  if (!user) return null

  const handleSearchBooks = async (event: FormEvent) => {
    event.preventDefault()
    setErrorMessage(null)
    setSelectedBook(null)
    setActivities([])

    if (!query.trim()) {
      setBooks([])
      return
    }

    setBooksLoading(true)
    try {
      const searchParams = new URLSearchParams({
        q: query.trim(),
        by: searchBy,
      })
      const response = await fetch(
        getApiUrl(`/api/searchBooks?${searchParams.toString()}`),
      )
      if (!response.ok) {
        throw new Error('Failed to fetch books')
      }
      const data = await response.json()
      setBooks(data)
    } catch (error) {
      console.error('Book search error:', error)
      setErrorMessage('Unable to search books right now.')
    } finally {
      setBooksLoading(false)
    }
  }

  const fetchBookActivities = async (book: BookSummary) => {
    setSelectedBook(book)
    setActivities([])
    setActivitiesLoading(true)
    setErrorMessage(null)

    try {
      const response = await fetch(
        getApiUrl(`/api/bookActivities/${book.id}`),
      )
      if (!response.ok) {
        throw new Error('Failed to fetch activities')
      }
      const data = await response.json()
      const sortedActivities =
        data.activities?.sort(
          (a: BookActivity, b: BookActivity) =>
            new Date(b.createdAt ?? 0).getTime() -
            new Date(a.createdAt ?? 0).getTime(),
        ) ?? []
      setActivities(sortedActivities)
    } catch (error) {
      console.error('Book activities error:', error)
      setErrorMessage('Unable to load book activities.')
    } finally {
      setActivitiesLoading(false)
    }
  }

  const formatDate = (date: string | null) => {
    if (!date) return 'Unknown date'
    return new Date(date).toLocaleString()
  }

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col relative selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-4 sm:px-6 md:px-8 z-10 shadow-md">
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
        <button
          onClick={() => navigate('/admin-dashboard')}
          className="px-3 sm:px-4 md:px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full text-xs sm:text-sm md:text-base font-bold hover:bg-[#aec4e3] transition-colors shadow-sm"
        >
          <span className="hidden sm:inline">Back to admin panel</span>
          <span className="sm:hidden">Back</span>
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-6xl">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl shadow-[#2e4063]/20 p-4 sm:p-6 md:p-10 lg:p-12 border border-[#8aa1bf]/30">
            <div className="mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#2e4063] mb-2">Book Activity</h2>
              <p className="text-sm sm:text-base text-[#4b6383] font-medium">
                Search a title or author email to inspect its latest edits.
              </p>
            </div>

            <form
              onSubmit={handleSearchBooks}
              className="flex flex-col gap-3 mb-4 sm:mb-6 md:flex-row"
            >
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by title or author email..."
                className="flex-1 rounded-xl border border-[#8aa1bf] px-4 py-2 sm:py-3 focus:border-[#2e4063] focus:outline-none text-sm sm:text-base text-[#2e4063] placeholder:text-[#4b6383]/50"
              />
              <select
                value={searchBy}
                onChange={(event) =>
                  setSearchBy(event.target.value as 'all' | 'title' | 'author')
                }
                className="rounded-xl border border-[#8aa1bf] px-4 py-2 sm:py-3 text-sm sm:text-base text-[#2e4063] focus:border-[#2e4063] focus:outline-none"
              >
                <option value="all">Title or author email</option>
                <option value="title">Title only</option>
                <option value="author">Author email only</option>
              </select>
              <button
                type="submit"
                className="px-4 sm:px-6 py-2 sm:py-3 bg-[#4b6383] text-white rounded-xl text-sm sm:text-base font-bold hover:bg-[#2e4063] transition-colors shadow-sm disabled:opacity-50"
                disabled={booksLoading}
              >
                {booksLoading ? 'Searching...' : 'Search'}
              </button>
            </form>

            {errorMessage && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                {errorMessage}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
              <div className="rounded-xl sm:rounded-2xl border border-[#8aa1bf]/30 bg-[#aec4e3]/10 p-3 sm:p-4">
                <h2 className="text-lg sm:text-xl font-bold text-[#2e4063] mb-3 sm:mb-4">
                  Results
                </h2>
                <div className="space-y-2 sm:space-y-3 max-h-[300px] sm:max-h-[420px] overflow-y-auto pr-1">
                  {books.length === 0 && (
                    <p className="text-xs sm:text-sm text-[#4b6383]">
                      {query
                        ? 'No books match this search.'
                        : 'Search for a book to get started.'}
                    </p>
                  )}

                  {books.map((book) => (
                    <button
                      key={book.id}
                      className={`w-full text-left rounded-lg sm:rounded-xl border px-3 sm:px-4 py-2 sm:py-3 transition-colors ${
                        selectedBook?.id === book.id
                          ? 'border-[#2e4063] bg-[#2e4063]/10'
                          : 'border-[#8aa1bf] hover:border-[#4b6383] hover:bg-[#aec4e3]/20'
                      }`}
                      onClick={() => fetchBookActivities(book)}
                    >
                      <p className="text-sm sm:text-base font-bold text-[#2e4063]">
                        {book.name ?? 'Untitled book'}
                      </p>
                      <p className="text-xs sm:text-sm text-[#4b6383]">
                        {book.author?.name ?? book.author?.email ?? 'Unknown author'}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-2 rounded-xl sm:rounded-2xl border border-[#8aa1bf]/30 bg-[#aec4e3]/10 p-3 sm:p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 sm:mb-4 gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-[#2e4063] break-words">
                    {selectedBook
                      ? `Activity · ${selectedBook.name ?? 'Untitled book'}`
                      : 'Book activity'}
                  </h2>
                  {activitiesLoading && (
                    <span className="text-xs sm:text-sm text-[#4b6383]">
                      Loading activities...
                    </span>
                  )}
                </div>

                {!selectedBook && (
                  <p className="text-xs sm:text-sm text-[#4b6383]">
                    Select a book to inspect its latest activities.
                  </p>
                )}

                {selectedBook && !activitiesLoading && activities.length === 0 && (
                  <p className="text-xs sm:text-sm text-[#4b6383]">
                    No activity yet for this book.
                  </p>
                )}

                <div className="space-y-2 sm:space-y-3 max-h-[300px] sm:max-h-[420px] overflow-y-auto pr-1">
                  {activities.map((activity) => (
                    <div
                      key={activity.id}
                      className="rounded-lg sm:rounded-xl border border-[#8aa1bf]/30 bg-white px-3 sm:px-4 py-2 sm:py-3 shadow-sm"
                    >
                      <p className="text-xs sm:text-sm text-[#4b6383] mb-1">
                        {formatDate(activity.createdAt)}
                      </p>
                      <p className="text-sm sm:text-base text-[#2e4063] break-words">{activity.log ?? 'No log content.'}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminBookActivity

