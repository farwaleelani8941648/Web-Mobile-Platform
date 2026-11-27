import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getApiUrl, getImageUrl } from "../../lib/apiConfig";

interface Book {
  id: number;
  name: string | null;
  imageUrl: string | null;
  minReadingAge: number | null;
  author: {
    name: string | null;
  };
}

const EditorBooksPanel = () => {
  const navigate = useNavigate();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  const getFullImageUrl = (path?: string | null) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return getImageUrl(path);
  };

  const fetchBooks = async (page: number, search: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "12",
        search: search
      });

      const response = await fetch(getApiUrl(`/api/getAvailableBooks?${params}`), {
        credentials: 'include'
      });
      
      const result = await response.json();
      if (result.success) {
        setBooks(result.data);
        setTotalPages(result.meta.totalPages);
        setCurrentPage(result.meta.page);
      }
    } catch (error) {
      console.error("Failed to fetch books", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchBooks(1, searchQuery);
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  useEffect(() => {
    fetchBooks(currentPage, searchQuery);
  }, [currentPage]);

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col relative selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-8 shadow-md z-10 sticky top-0">
        <h1 className="text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
        <button
          onClick={() => navigate("/editorPanel")}
          className="px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold hover:bg-[#aec4e3] transition-colors shadow-sm text-sm"
        >
          Back to Editor Panel
        </button>
      </div>

      <div className="flex-1 p-8 md:p-12 max-w-7xl mx-auto w-full space-y-8">
        <section>
          <div className="flex items-center gap-4 mb-8">
            <h2 className="text-4xl font-bold text-[#2e4063] tracking-tight">Available Books</h2>
          </div>

          <div className="mb-6">
            <div className="relative max-w-md">
              <input
                type="text"
                placeholder="Search by title or author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-[#8aa1bf] rounded-xl focus:outline-none focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] transition-colors text-[#2e4063] bg-white"
              />
              <div className="absolute left-3 top-3.5 text-[#4b6383]">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-[#4b6383] font-medium text-center py-12">Loading books...</div>
          ) : books.length === 0 ? (
            <div className="text-[#4b6383] font-medium italic p-8 bg-white/50 rounded-3xl text-center border border-[#8aa1bf]/30">
              {searchQuery ? "No books found matching your search." : "No books available."}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {books.map((book) => (
                  <div
                    key={book.id}
                    className="bg-white rounded-2xl p-6 border border-[#8aa1bf] shadow-sm hover:shadow-xl hover:shadow-[#2e4063]/10 hover:-translate-y-1 transition-all duration-300 relative flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2 pr-20">
                        <h3 className="text-xl font-bold text-[#2e4063] leading-tight line-clamp-2">
                          {book.name ?? 'Untitled Book'}
                        </h3>
                      </div>

                      {book.author && (
                        <p className="text-xs text-[#4b6383] font-medium mb-2 italic">
                          By {book.author.name ?? 'Unknown Author'}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2 mb-2 items-center">
                        <span className="text-xs font-bold text-[#4b6383] uppercase tracking-wider bg-[#aec4e3]/30 px-2 py-1 rounded-md">
                          Age: {book.minReadingAge ?? 'N/A'}+
                        </span>
                      </div>

                      {book.imageUrl ? (
                        <img 
                          src={getFullImageUrl(book.imageUrl) || ""} 
                          alt={book.name || ""}
                          crossOrigin="use-credentials"
                          className="mt-4 w-full h-40 object-cover rounded-xl border border-[#aec4e3] opacity-90 grayscale-[0.1]"
                        />
                      ) : (
                        <div className="mt-4 w-full h-40 bg-[#aec4e3]/20 rounded-xl border border-[#aec4e3] border-dashed flex items-center justify-center">
                          <span className="text-[#8aa1bf] font-bold text-sm">No cover available</span>
                        </div>
                      )}
                    </div>

                    <div className="absolute top-4 right-4 flex gap-2">
                      <button
                        onClick={() => navigate(`/bookActivity/${book.id}`)}
                        className="p-2 bg-white border border-[#8aa1bf] text-[#4b6383] rounded-lg hover:bg-[#aec4e3]/30 hover:text-[#2e4063] transition-colors shadow-sm"
                        title="View activities"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-8">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 bg-white border border-[#8aa1bf] rounded-xl text-sm font-bold text-[#4b6383] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#aec4e3]/20 transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-sm font-medium text-[#4b6383]">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 bg-white border border-[#8aa1bf] rounded-xl text-sm font-bold text-[#4b6383] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#aec4e3]/20 transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default EditorBooksPanel;