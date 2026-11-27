import { useEffect, useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import ActiveAvatarBadge from '../components/ActiveAvatarBadge'
import { getApiUrl, getImageUrl } from '../lib/apiConfig'

interface Book {
  id: number;
  name: string;
  minReadingAge: number;
  imageUrl?: string;
  author: { name: string | null; email: string | null };
}

interface Collection {
  id: string;
  name: string;
  genre: string | null;
  books: Book[];
}

const BooksList = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [collections, setCollections] = useState<Collection[]>([])
  const [allBooks, setAllBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [modalData, setModalData] = useState<{ bookId: number; bookName: string; pageIndex: number } | null>(null)

  const observer = useRef<IntersectionObserver | null>(null)
  const lastBookElementRef = useCallback((node: HTMLDivElement | null) => {
    if (loadingMore) return
    if (observer.current) observer.current.disconnect()
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => prevPage + 1)
      }
    })
    if (node) observer.current.observe(node)
  }, [loadingMore, hasMore])

  const fetchLibrary = async (pageNum: number) => {
    try {
      if (pageNum > 1) setLoadingMore(true)
      const response = await fetch(getApiUrl(`/api/getLibrary?page=${pageNum}`), { credentials: 'include' })
      const data = await response.json()
      
      if (pageNum === 1) {
        setCollections(data.collections || [])
        setAllBooks(data.allBooks || [])
      } else {
        setAllBooks(prev => [...prev, ...data.allBooks])
      }
      setHasMore(data.hasMore)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  useEffect(() => {
    fetchLibrary(page)
  }, [page])

  const handleReadBook = async (bookId: number, bookName: string) => {
    if (!user) return
    try {
      const response = await fetch(getApiUrl('/api/startReading'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, bookId, restart: false }),
      })
      const data = await response.json()
      if (data.isResuming) {
        setModalData({ bookId, bookName, pageIndex: data.startPageIndex })
        setShowModal(true)
      } else {
        navigate(`/read/${bookId}?page=${data.startPageIndex}`)
      }
    } catch (error) {
      alert('Error connecting to server')
    }
  }

  const handleRestart = async () => {
    if (!modalData || !user) return
    const response = await fetch(getApiUrl('/api/startReading'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, bookId: modalData.bookId, restart: true }),
    })
    const data = await response.json()
    if (data.success) navigate(`/read/${modalData.bookId}?page=1`)
  }

  const filterList = (list: Book[]) => list.filter(b =>
    (b.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (b.author.name || b.author.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filterCollections = (collections: Collection[]) => {
    if (!searchTerm) return collections
    const searchLower = searchTerm.toLowerCase()
    return collections
      .map(collection => {
        const collectionNameMatch = (collection.name || '').toLowerCase().includes(searchLower)
        const collectionGenreMatch = (collection.genre || '').toLowerCase().includes(searchLower)
        if (collectionNameMatch || collectionGenreMatch) return collection
        const filteredBooks = collection.books.filter(book => {
          const bookName = (book.name || '').toLowerCase()
          const authorName = (book.author.name || book.author.email || '').toLowerCase()
          return bookName.includes(searchLower) || authorName.includes(searchLower)
        })
        if (filteredBooks.length > 0) return { ...collection, books: filteredBooks }
        return null
      })
      .filter((collection): collection is Collection => collection !== null)
  }

  if (loading && page === 1) return (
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
          onClick={() => navigate('/dashboard')}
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
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight">Digital Library</h2>
              <p className="text-[#aec4e3] text-sm sm:text-base md:text-lg font-medium">Explore immersive stories created by our authors</p>
            </div>

            <div className="relative max-w-2xl mx-auto group">
              <div className="absolute -inset-1 bg-gradient-to-r from-[#8aa1bf] to-[#4b6383] rounded-xl sm:rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              <input
                type="text"
                placeholder="Search books, authors, genres..."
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
                  {collection.books.map(book => (
                    <BookCard key={book.id} book={book} onRead={handleReadBook} />
                  ))}
                </div>
              </section>
            ))}

            <section className="space-y-6 sm:space-y-8">
              <div className="flex items-center gap-3 sm:gap-4 border-b border-[#2e4063]/10 pb-3 sm:pb-4">
                <h3 className="text-base sm:text-lg md:text-xl font-black text-[#2e4063] tracking-tight uppercase">
                  Discover All
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 sm:gap-6 md:gap-8">
                {filterList(allBooks).map((book, index) => {
                  const isLast = allBooks.length === index + 1
                  return (
                    <div ref={isLast ? lastBookElementRef : null} key={book.id}>
                      <BookCard book={book} onRead={handleReadBook} isGrid />
                    </div>
                  )
                })}
              </div>

              {loadingMore && (
                <div className="flex justify-center py-8 sm:py-12">
                  <div className="flex space-x-2 animate-bounce">
                    <div className="w-2 h-2 bg-[#2e4063] rounded-full"></div>
                    <div className="w-2 h-2 bg-[#2e4063] rounded-full"></div>
                    <div className="w-2 h-2 bg-[#2e4063] rounded-full"></div>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {showModal && modalData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-[#2e4063]/80 backdrop-blur-md" onClick={() => setShowModal(false)} />
          <div className="bg-white rounded-2xl sm:rounded-3xl md:rounded-[2rem] shadow-2xl max-w-md w-full p-6 sm:p-8 md:p-10 z-10 border border-white/20 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-[#8aa1bf]"></div>
            <h3 className="text-xl sm:text-2xl font-black text-[#2e4063] mb-3 sm:mb-4 tracking-tight">Resume Session?</h3>
            <p className="text-sm sm:text-base text-[#4b6383] mb-6 sm:mb-8 font-medium">
              You were reading <span className="text-[#2e4063] font-bold">"{modalData.bookName}"</span>. Continue from page {modalData.pageIndex}?
            </p>
            <div className="space-y-2 sm:space-y-3">
              <button
                onClick={() => navigate(`/read/${modalData.bookId}?page=${modalData.pageIndex}`)}
                className="w-full py-3 sm:py-4 bg-[#2e4063] text-white rounded-xl sm:rounded-2xl text-sm sm:text-base font-bold hover:bg-[#4b6383] transition-all"
              >
                Continue
              </button>
              <button
                onClick={handleRestart}
                className="w-full py-3 sm:py-4 bg-transparent border-2 border-[#aec4e3] text-[#4b6383] rounded-xl sm:rounded-2xl text-sm sm:text-base font-bold hover:bg-[#aec4e3]/20 transition-all"
              >
                Restart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const BookCard = ({ book, onRead, isGrid = false }: { book: Book, onRead: (id: number, name: string) => void, isGrid?: boolean }) => {
  const getFullImageUrl = (path?: string | null) => {
    if (!path) return null;
    if (path.startsWith('data:') || path.startsWith('blob:') || path.startsWith('http')) return path;
    return getImageUrl(path);
  };

  return (
    <div
      onClick={() => onRead(book.id, book.name)}
      className={`${isGrid ? 'w-full' : 'w-[140px] sm:w-[160px] md:w-[200px] shrink-0 snap-center'} group cursor-pointer`}
    >
      <div className="relative aspect-[3/4.2] w-full rounded-xl sm:rounded-2xl overflow-hidden bg-[#2e4063] shadow-lg transition-all duration-500 group-hover:-translate-y-2 sm:group-hover:-translate-y-3 group-hover:shadow-2xl group-hover:shadow-[#2e4063]/40">
        {book.imageUrl ? (
          <img
            src={getFullImageUrl(book.imageUrl) || ''}
            alt={book.name}
            crossOrigin="use-credentials"
            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-all duration-700"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#4b6383] to-[#2e4063] p-4 sm:p-6 text-center">
            <span className="text-white font-black text-[8px] sm:text-[10px] uppercase tracking-widest line-clamp-4">{book.name || 'Story'}</span>
          </div>
        )}

        <div className="absolute top-2 sm:top-3 right-2 sm:right-3">
          <span className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-black/50 backdrop-blur-md rounded-md sm:rounded-lg text-[8px] sm:text-[9px] text-white font-black">
            {book.minReadingAge || 0}+
          </span>
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3 sm:p-4">
          <div className="w-full py-1.5 sm:py-2 bg-white text-[#2e4063] rounded-lg sm:rounded-xl font-black text-[8px] sm:text-[10px] uppercase text-center shadow-lg">Read</div>
        </div>
      </div>

      <div className="mt-2 sm:mt-3 md:mt-4 px-0.5 sm:px-1">
        <h4 className="font-black text-[#2e4063] text-xs sm:text-sm truncate uppercase tracking-tight">
          {book.name || 'Untitled'}
        </h4>
        <p className="text-[8px] sm:text-[10px] text-[#4b6383] font-bold uppercase tracking-wider opacity-70 truncate">
          By {book.author.name || 'Unknown'}
        </p>
      </div>
    </div>
  )
}

export default BooksList;