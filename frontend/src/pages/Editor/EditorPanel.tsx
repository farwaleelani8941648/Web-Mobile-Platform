import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getApiUrl, getImageUrl } from "../../lib/apiConfig";

interface Collection {
  id: string;
  name: string;
  minAge: number | null;
  genre: string | null;
  imageUrl: string | null;
  _count: {
    books: number;
  };
}

interface Author {
  id: string;
  name: string | null;
  email: string | null;
  status: string | null; 
  booksAuthored: {
    name: string | null;
  }[];
}

const EditorPanel = () => {
  const navigate = useNavigate();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loadingAuthors, setLoadingAuthors] = useState(false);
  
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
    const fetchCollections = async () => {
      try {
        const response = await fetch(getApiUrl("/api/getCollections"), {
            credentials: 'include'
        });
        const result = await response.json();
        if (result.success) {
          setCollections(result.data);
        }
      } catch (error) {
        console.error("Failed to fetch collections", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCollections();
  }, []);

  const fetchAuthors = async (page: number, search: string = "") => {
    setLoadingAuthors(true);
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        search: search
      });

      const response = await fetch(getApiUrl(`/api/getAllAuthors?${queryParams}`), {
        credentials: 'include'
      });
      const result = await response.json();
      if (result.success) {
        setAuthors(result.data);
        setTotalPages(result.meta.totalPages);
        setCurrentPage(result.meta.page);
      }
    } catch (error) {
      console.error("Failed to fetch authors", error);
    } finally {
      setLoadingAuthors(false);
    }
  };

  useEffect(() => {
    if (!isInviteModalOpen) return;

    const delayDebounceFn = setTimeout(() => {
      fetchAuthors(1, searchQuery);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, isInviteModalOpen]);

  const handleDashboard = () => navigate("/dashboard");

  const handleCreateCollection = () => {
    navigate("/collectionCreation");
  };

  const handleInviteAuthor = () => {
    setSearchQuery(""); 
    setIsInviteModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsInviteModalOpen(false);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      fetchAuthors(newPage, searchQuery);
    }
  };

  const sendInvite = async (authorId: string) => {
    try {
      const response = await fetch(getApiUrl("/api/inviteAuthor"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ authorId }),
        credentials: "include",
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setAuthors((prevAuthors) =>
          prevAuthors.map((author) =>
            author.id === authorId ? { ...author, status: "PENDING" } : author
          )
        );
      } else {
        alert(result.error);
      }
    } catch (error) {
      console.error("Network error:", error);
    }
  };

  const handleEditCollection = (id: string) => {
    navigate(`/editCollection/${id}`);
  };

  const handleDeleteCollection = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this collection?")) return;

    try {
      const response = await fetch(getApiUrl(`/api/deleteCollection/${id}`), {
        method: "DELETE",
        credentials: "include",
      });
      
      const result = await response.json();

      if (response.ok && result.success) {
        setCollections((prev) => prev.filter((c) => c.id !== id));
      } else {
        alert(result.error || "Failed to delete collection");
      }
    } catch (error) {
      console.error("Error deleting collection:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col relative selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-8 shadow-md z-10 sticky top-0">
        <h1 className="text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
        <button
          onClick={handleDashboard}
          className="px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold hover:bg-[#aec4e3] transition-colors shadow-sm text-sm"
        >
          Dashboard
        </button>
      </div>
      
      <div className="flex-1 p-8 md:p-12 max-w-7xl mx-auto w-full">
        <div className="space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <button
              onClick={handleCreateCollection}
              className="bg-gradient-to-br from-[#4b6383] to-[#2e4063] rounded-3xl p-8 shadow-xl shadow-[#2e4063]/20 hover:shadow-2xl hover:shadow-[#2e4063]/30 hover:-translate-y-1 transition-all duration-300 text-left group min-h-[180px] flex flex-col justify-between border border-[#2e4063]"
            >
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-white/20 transition-colors backdrop-blur-sm">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-1">New Collection</h3>
                <p className="text-[#aec4e3] font-medium text-sm">Create a new collection</p>
              </div>
            </button>

            <button
              onClick={() => navigate("/editorBooksPanel")}
              className="bg-white rounded-3xl p-8 border border-[#8aa1bf]/30 shadow-lg shadow-[#2e4063]/10 hover:shadow-xl hover:shadow-[#2e4063]/15 hover:-translate-y-1 transition-all duration-300 text-left group min-h-[180px] flex flex-col justify-between"
            >
              <div className="w-12 h-12 bg-[#aec4e3]/20 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-[#aec4e3]/40 transition-colors text-[#4b6383]">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#2e4063] mb-1">Available Books</h3>
                <p className="text-[#4b6383] font-medium text-sm">View and manage books</p>
              </div>
            </button>

            <button
              onClick={handleInviteAuthor}
              className="bg-white rounded-3xl p-8 border border-[#8aa1bf]/30 shadow-lg shadow-[#2e4063]/10 hover:shadow-xl hover:shadow-[#2e4063]/15 hover:-translate-y-1 transition-all duration-300 text-left group min-h-[180px] flex flex-col justify-between"
            >
              <div className="w-12 h-12 bg-[#aec4e3]/20 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-[#aec4e3]/40 transition-colors text-[#4b6383]">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#2e4063] mb-1">Invite Author</h3>
                <p className="text-[#4b6383] font-medium text-sm">Add a writer to your house</p>
              </div>
            </button>
          </div>

          <div>
            <div className="flex items-center gap-4 mb-8">
                <h2 className="text-3xl font-bold text-[#2e4063] tracking-tight">
                    Your Collections
                </h2>
                <span className="bg-white/30 text-[#2e4063] px-3 py-1 rounded-full text-sm font-bold border border-[#8aa1bf]/50 backdrop-blur-sm">
                    {collections.length}
                </span>
            </div>

            {loading ? (
               <div className="text-[#4b6383] font-medium">Loading collections...</div>
            ) : collections.length === 0 ? (
               <div className="text-[#4b6383] font-medium italic p-8 bg-white/50 rounded-3xl text-center border border-[#8aa1bf]/30">No collections found. Start by creating one!</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {collections.map((collection) => (
                        <div
                            key={collection.id}
                            className="bg-white rounded-3xl p-6 border border-[#8aa1bf]/30 shadow-lg shadow-[#2e4063]/10 hover:shadow-xl hover:shadow-[#2e4063]/15 hover:-translate-y-1 transition-all duration-300 relative flex flex-col justify-between group overflow-hidden"
                        >
                            <div className="relative z-10">
                                <div className="flex justify-between items-start mb-3 pr-20">
                                    <h3 className="text-xl font-bold text-[#2e4063] leading-tight line-clamp-1" title={collection.name}>
                                        {collection.name}
                                    </h3>
                                </div>

                                <div className="text-xs font-bold text-[#4b6383] uppercase tracking-wider mb-4 flex items-center flex-wrap gap-2">
                                    <span className="bg-[#f1f5f9] px-2.5 py-1 rounded-lg border border-[#8aa1bf]/20">{collection.minAge ? `${collection.minAge}+ years` : 'All ages'}</span>
                                    <span>•</span>
                                    <span>{collection._count.books} books</span>
                                    <span className="bg-[#aec4e3]/30 px-2.5 py-1 rounded-lg border border-[#8aa1bf]/20 text-[#2e4063]">
                                        {collection.genre || 'General'}
                                    </span>
                                </div>

                                <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-[#8aa1bf]/20 bg-[#f8fafc]">
                                    {collection.imageUrl ? (
                                        <img 
                                            src={getFullImageUrl(collection.imageUrl) || ""} 
                                            alt={collection.name}
                                            crossOrigin="use-credentials"
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-[#8aa1bf]/50">
                                            <span className="font-bold text-xs uppercase tracking-widest">No Cover</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            <div className="absolute top-6 right-6 flex gap-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleEditCollection(collection.id);
                                    }}
                                    className="p-2 bg-white border border-[#8aa1bf] text-[#4b6383] rounded-xl hover:bg-[#2e4063] hover:text-white hover:border-[#2e4063] transition-colors shadow-sm"
                                    title="Edit Collection"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                    </svg>
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteCollection(collection.id);
                                    }}
                                    className="p-2 bg-white border border-red-200 text-red-400 rounded-xl hover:bg-red-50 hover:text-red-600 hover:border-red-300 transition-colors shadow-sm"
                                    title="Delete Collection"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
          </div>
        </div>
      </div>

      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div 
            className="absolute inset-0 bg-[#2e4063]/40 backdrop-blur-sm transition-opacity" 
            onClick={handleCloseModal}
          />
          
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden z-10 flex flex-col animate-in fade-in zoom-in duration-200 border border-[#8aa1bf]/30">
            <div className="p-6 border-b border-[#8aa1bf]/20 flex justify-between items-center bg-[#f8fafc]">
              <h2 className="text-2xl font-bold text-[#2e4063]">Invite Authors</h2>
              <button 
                onClick={handleCloseModal}
                className="p-2 hover:bg-[#aec4e3]/30 rounded-full transition-colors text-[#4b6383]"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="px-6 py-4 bg-white border-b border-[#8aa1bf]/20">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-[#8aa1bf] rounded-xl focus:outline-none focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] transition-colors text-[#2e4063] placeholder:text-gray-400"
                />
                <div className="absolute left-3 top-3.5 text-[#4b6383]">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
            
            <div className="overflow-y-auto p-6 min-h-[400px] bg-[#f8fafc]">
              {loadingAuthors ? (
                <div className="h-full flex items-center justify-center text-[#4b6383] font-medium">Loading authors...</div>
              ) : authors.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-[#4b6383]">
                  <p className="font-medium text-lg">No authors found.</p>
                  {searchQuery && <p className="text-sm mt-1">Try a different search term.</p>}
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#8aa1bf]/20">
                      <th className="py-4 px-4 text-xs font-bold text-[#4b6383] uppercase tracking-wider w-1/4">Name</th>
                      <th className="py-4 px-4 text-xs font-bold text-[#4b6383] uppercase tracking-wider w-1/4">Email</th>
                      <th className="py-4 px-4 text-xs font-bold text-[#4b6383] uppercase tracking-wider w-1/3">Books</th>
                      <th className="py-4 px-4 text-xs font-bold text-[#4b6383] uppercase tracking-wider text-right w-1/6">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#8aa1bf]/10">
                    {authors.map((author, index) => {
                       if (author.status === "ACCEPTED") return null;
                       const isPending = author.status === "PENDING";
                       return (
                        <tr key={author.id || index} className="hover:bg-white transition-colors group">
                            <td className="py-4 px-4 font-bold text-[#2e4063]">{author.name || "Unknown"}</td>
                            <td className="py-4 px-4 text-[#4b6383] font-medium">{author.email}</td>
                            <td className="py-4 px-4">
                            <div className="flex flex-wrap gap-2">
                                {author.booksAuthored.length > 0 ? (
                                author.booksAuthored.map((book, idx) => (
                                    <span key={idx} className="inline-block px-2 py-1 bg-[#aec4e3]/20 text-[#2e4063] text-xs rounded-lg border border-[#8aa1bf]/20 font-bold">
                                    {book.name}
                                    </span>
                                ))
                                ) : (
                                <span className="text-gray-400 text-sm italic">No books</span>
                                )}
                            </div>
                            </td>
                            <td className="py-4 px-4 text-right">
                            <button
                                onClick={() => !isPending && sendInvite(author.id)}
                                disabled={isPending}
                                className={`px-4 py-2 text-sm font-bold rounded-xl transition-all shadow-sm ${
                                    isPending 
                                    ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200" 
                                    : "bg-[#4b6383] text-white hover:bg-[#2e4063] hover:shadow-md"
                                }`}
                            >
                                {isPending ? "Pending" : "Invite"}
                            </button>
                            </td>
                        </tr>
                       );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            <div className="p-4 border-t border-[#8aa1bf]/20 bg-white flex items-center justify-between">
                <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-4 py-2 text-sm font-bold text-[#4b6383] bg-white border border-[#8aa1bf] rounded-xl hover:bg-[#f1f5f9] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    Previous
                </button>
                <span className="text-sm font-medium text-[#4b6383]">
                    Page {currentPage} of {totalPages}
                </span>
                <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 text-sm font-bold text-[#4b6383] bg-white border border-[#8aa1bf] rounded-xl hover:bg-[#f1f5f9] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    Next
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditorPanel;