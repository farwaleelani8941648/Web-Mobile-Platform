import { useParams, useNavigate, useLocation } from "react-router-dom";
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

const EditCollection = () => {
  const params = useParams();
  const location = useLocation();
  
  const id = params.id || location.pathname.split("/").pop();
  
  const navigate = useNavigate();
  
  const [collectionBooks, setCollectionBooks] = useState<Book[]>([]);
  const [collectionName, setCollectionName] = useState("");
  
  const [availableBooks, setAvailableBooks] = useState<Book[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  const getFullImageUrl = (path?: string | null) => {
    if (!path) return null;
    if (path.startsWith('data:') || path.startsWith('blob:') || path.startsWith('http')) {
      return path;
    }
    return getImageUrl(path);
  };

  useEffect(() => {
    const fetchCurrentCollection = async () => {
      if (!id) return;
      try {
        const response = await fetch(getApiUrl(`/api/getCollectionBooks/${id}`), { credentials: 'include' });
        const result = await response.json();
        if (result.success) {
          setCollectionName(result.data.name);
          setCollectionBooks(result.data.books || []);
        }
      } catch (error) {
        console.error("Error fetching collection", error);
      }
    };
    fetchCurrentCollection();
  }, [id]);

  const fetchAvailableBooks = async (page: number, search: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: page.toString(), limit: "8", search });
      const response = await fetch(getApiUrl(`/api/getAvailableBooks?${params}`), { credentials: 'include' });
      const result = await response.json();
      if (result.success) {
        setAvailableBooks(result.data);
        setTotalPages(result.meta.totalPages);
        setCurrentPage(result.meta.page);
      }
    } catch (error) {
      console.error("Error fetching books", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchAvailableBooks(1, searchQuery);
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  useEffect(() => {
    fetchAvailableBooks(currentPage, searchQuery);
  }, [currentPage]);

  const handleAddButton = (book: Book) => {
    if (collectionBooks.find(b => b.id === book.id)) return;
    setCollectionBooks([...collectionBooks, book]);
  };

  const handleRemoveBook = (bookId: number) => {
    setCollectionBooks(collectionBooks.filter(b => b.id !== bookId));
  };

  const handleSave = async () => {
    if (!id) return;
    
    setIsSaving(true);
    try {
      const bookIds = collectionBooks.map(b => b.id);
      
      const response = await fetch(getApiUrl(`/api/saveCollection/${id}`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ bookIds }),
        credentials: "include",
      });

      const result = await response.json();

      if (response.ok && result.success) {
        alert("Collection saved successfully!");
      } else {
        alert("Failed to save: " + (result.error || "Unknown error"));
      }
    } catch (error) {
      alert("Network error occurred.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="h-screen bg-[#aec4e3] flex flex-col overflow-hidden selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-8 shadow-md flex-shrink-0 z-20 sticky top-0">
        <h1 className="text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
        <div className="flex gap-4">
            <button
            onClick={() => navigate("/editorPanel")}
            className="px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold text-sm hover:bg-[#aec4e3] transition-colors shadow-sm"
            >
            Back to Editor Panel
            </button>
            <button
            onClick={handleSave}
            disabled={isSaving}
            className={`px-6 py-2 bg-[#4b6383] text-white rounded-full font-bold text-sm transition-colors shadow-sm ${
                isSaving ? "opacity-50 cursor-not-allowed" : "hover:bg-[#6a81a0]"
            }`}
            >
            {isSaving ? "Saving..." : "Save Collection"}
            </button>
        </div>
      </div>

      <div className="flex-1 p-8 max-w-[1600px] mx-auto w-full overflow-hidden">
        <div className="grid grid-cols-12 gap-8 h-full">
            
          <div className="col-span-7 bg-white rounded-3xl shadow-xl shadow-[#2e4063]/10 border border-[#8aa1bf]/30 flex flex-col h-full overflow-hidden">
            <div className="p-6 border-b border-[#8aa1bf]/20 flex justify-between items-center flex-shrink-0 bg-[#f8fafc]">
              <h2 className="text-xl font-bold text-[#2e4063]">Available Books</h2>
              <div className="w-1/2 relative">
                  <input
                  type="text"
                  placeholder="Search authors or titles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-[#8aa1bf] rounded-xl focus:outline-none focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] transition-colors text-[#2e4063] text-sm bg-white"
                  />
                  <div className="absolute left-3 top-2.5 text-[#4b6383]">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
              </div>
            </div>

            <div className="grid grid-cols-12 px-6 py-3 bg-[#aec4e3]/20 text-xs font-bold text-[#4b6383] uppercase border-b border-[#8aa1bf]/20 flex-shrink-0 tracking-wide">
              <div className="col-span-1">Img</div>
              <div className="col-span-4">Title</div>
              <div className="col-span-3">Author</div>
              <div className="col-span-2">Age</div>
              <div className="col-span-2 text-right">Action</div>
            </div>

            <div className="flex-1 overflow-y-auto bg-white">
              {loading ? (
                <div className="p-8 text-center text-[#4b6383] font-medium">Loading...</div>
              ) : (
                availableBooks.map((book) => {
                  const isAlreadyIn = collectionBooks.some(b => b.id === book.id);
                  
                  return (
                    <div
                      key={book.id}
                      className={`grid grid-cols-12 px-6 py-4 items-center border-b border-[#8aa1bf]/10 transition-colors ${
                        isAlreadyIn ? 'opacity-50 bg-[#f1f5f9]' : 'hover:bg-[#f8fafc] bg-white'
                      }`}
                    >
                      <div className="col-span-1">
                        <div className="w-8 h-10 bg-[#aec4e3]/30 rounded overflow-hidden border border-[#8aa1bf]/20">
                          {book.imageUrl && (
                            <img 
                              src={getFullImageUrl(book.imageUrl) || ""} 
                              alt="" 
                              crossOrigin="use-credentials"
                              className="w-full h-full object-cover" 
                            />
                          )}
                        </div>
                      </div>
                      <div className="col-span-4 font-bold text-[#2e4063] truncate pr-2 text-sm">{book.name}</div>
                      <div className="col-span-3 text-[#4b6383] text-sm truncate font-medium">{book.author.name}</div>
                      <div className="col-span-2 text-[#4b6383] text-xs font-bold bg-[#aec4e3]/20 px-2 py-1 rounded w-fit">{book.minReadingAge}+</div>
                      <div className="col-span-2 text-right flex items-center justify-end gap-2">
                        <button
                            onClick={() => navigate(`/bookTreeViewEditor/${book.id}?collectionId=${id}`)}
                            className="text-[#8aa1bf] hover:text-[#2e4063] p-1.5 rounded-lg hover:bg-[#aec4e3]/20 transition-all"
                            title="Preview Book"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </button>

                        {isAlreadyIn ? (
                            <span className="text-xs font-bold text-[#4b6383] bg-[#aec4e3]/30 px-2 py-1 rounded">Added</span>
                        ) : (
                            <button 
                                onClick={() => handleAddButton(book)}
                                className="text-[#2e4063] hover:bg-[#aec4e3]/30 p-1.5 rounded-lg transition-colors"
                                title="Add to collection"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                            </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-4 border-t border-[#8aa1bf]/20 flex justify-between items-center bg-[#f8fafc] rounded-b-3xl flex-shrink-0">
                <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-1.5 bg-white border border-[#8aa1bf] rounded-lg text-sm font-bold text-[#4b6383] disabled:opacity-50 transition-colors hover:bg-[#aec4e3]/20"
                >
                  Prev
                </button>
                <span className="text-xs font-bold text-[#4b6383] uppercase tracking-wide">Page {currentPage} of {totalPages}</span>
                <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-1.5 bg-white border border-[#8aa1bf] rounded-lg text-sm font-bold text-[#4b6383] disabled:opacity-50 transition-colors hover:bg-[#aec4e3]/20"
                >
                  Next
                </button>
            </div>
          </div>

          <div className="col-span-5 h-full flex flex-col overflow-hidden">
            <div className="bg-[#f1f5f9] border-2 border-dashed border-[#8aa1bf]/50 rounded-3xl flex flex-col p-6 h-full overflow-hidden shadow-inner">
              <div className="mb-6 flex justify-between items-end flex-shrink-0">
                <div>
                  <h2 className="text-xl font-bold text-[#2e4063] mb-1">Collection Content</h2>
                  <p className="text-sm text-[#4b6383] font-medium">{collectionName}</p>
                </div>
                <span className="text-xs font-bold text-[#2e4063] bg-white px-3 py-1.5 rounded-lg shadow-sm border border-[#8aa1bf]/20">{collectionBooks.length} books</span>
              </div>

              <div className="flex-1 rounded-2xl transition-colors p-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
                {collectionBooks.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-[#8aa1bf]">
                        <p className="font-medium text-lg mb-1">Collection is empty</p>
                        <p className="text-sm opacity-70">Add books from the left panel</p>
                    </div>
                )}

                {collectionBooks.map((book) => (
                  <div
                    key={`col-${book.id}`}
                    className="bg-white p-4 rounded-xl shadow-sm border border-[#8aa1bf]/20 flex items-center justify-between group hover:border-[#8aa1bf]/50 hover:shadow-md transition-all"
                  >
                    <div className="flex items-center gap-4 overflow-hidden">
                        <div className="w-10 h-12 bg-[#aec4e3]/30 rounded-lg flex-shrink-0 overflow-hidden border border-[#8aa1bf]/10">
                            {book.imageUrl && (
                              <img 
                                src={getFullImageUrl(book.imageUrl) || ""} 
                                alt="" 
                                crossOrigin="use-credentials"
                                className="w-full h-full object-cover" 
                              />
                            )}
                        </div>
                        <div className="min-w-0">
                            <p className="font-bold text-[#2e4063] text-sm truncate">{book.name}</p>
                            <p className="text-xs text-[#4b6383] font-medium truncate">{book.author.name}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => handleRemoveBook(book.id!)}
                            className="text-[#8aa1bf] hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                            title="Remove from collection"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditCollection;