import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { getApiUrl } from "../../lib/apiConfig";

const GENRES = [
  "Fantasy", "Science Fiction", "Mystery", "Thriller", "Romance", 
  "Horror", "Historical Fiction", "Biography", "Self-Help", 
  "Young Adult", "Children's", "Poetry"
];

export default function CreateCollection() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [values, setValues] = useState({
    title: "",
    minAge: "",
    genre: ""
  });
  
  const [image, setImage] = useState<File | null>(null);

  const handleBack = () => navigate(-1);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setValues(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("title", values.title);
    formData.append("minAge", values.minAge);
    formData.append("genre", values.genre);
    if (image) formData.append("image", image);

    try {
      const response = await fetch(getApiUrl("/api/createCollection"), {
        method: "POST",
        body: formData,
        credentials: "include"
      });

      if (!response.ok) {
        throw new Error("Failed to create collection");
      }

      navigate("/editorPanel");
    } catch (err) {
      setError("An error occurred while creating the collection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col pb-12 selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-8 shadow-md z-10 sticky top-0">
        <h1 className="text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
        <button
          onClick={handleBack}
          type="button"
          className="px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold text-sm hover:bg-[#aec4e3] transition-colors shadow-sm"
        >
          Back to Editor Panel
        </button>
      </div>

      <div className="w-full p-8 pt-10 flex-1 flex items-center justify-center">
        <div className="max-w-xl w-full">
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-10 border border-[#8aa1bf]/30 shadow-xl shadow-[#2e4063]/10 flex flex-col gap-8">
            <div>
                <h2 className="text-3xl font-bold text-[#2e4063] mb-2 tracking-tight">Create Collection</h2>
                <p className="text-[#4b6383] font-medium text-sm">Curate a new set of interactive stories.</p>
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#4b6383] mb-2 uppercase tracking-wide">Collection Title</label>
              <input
                type="text"
                name="title"
                required
                value={values.title}
                onChange={handleChange}
                className="w-full px-5 py-3 bg-[#f8fafc] border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] outline-none transition-all text-[#2e4063] placeholder:text-gray-400"
                placeholder="e.g. The Lost Chronicles"
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-[#4b6383] mb-2 uppercase tracking-wide">Min Age</label>
                <input
                  type="number"
                  name="minAge"
                  min="0"
                  max="99"
                  required
                  value={values.minAge}
                  onChange={handleChange}
                  className="w-full px-5 py-3 bg-[#f8fafc] border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] outline-none transition-all text-[#2e4063] placeholder:text-gray-400"
                  placeholder="12"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4b6383] mb-2 uppercase tracking-wide">Genre</label>
                <div className="relative">
                    <select
                    name="genre"
                    required
                    value={values.genre}
                    onChange={handleChange}
                    className="w-full px-5 py-3 bg-[#f8fafc] border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] outline-none transition-all text-[#2e4063] appearance-none cursor-pointer"
                    >
                    <option value="">Select Genre</option>
                    {GENRES.map(genre => (
                        <option key={genre} value={genre}>{genre}</option>
                    ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#4b6383]">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4b6383] mb-2 uppercase tracking-wide">Cover Image</label>
              <label className={`w-full flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 group ${image ? 'bg-[#f8fafc] border-[#2e4063]' : 'bg-white border-[#8aa1bf]/50 hover:border-[#2e4063] hover:bg-[#f8fafc]'}`}>
                {image ? (
                   <div className="flex items-center gap-2 text-[#2e4063]">
                       <svg className="w-5 h-5 text-[#4b6383]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                       <span className="font-bold text-sm truncate max-w-[200px]">{image.name}</span>
                   </div>
                ) : (
                  <div className="flex flex-col items-center text-[#4b6383] group-hover:text-[#2e4063] transition-colors">
                    <svg className="w-8 h-8 mb-2 opacity-50 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="font-bold text-sm">Click to upload cover</span>
                    <span className="text-xs opacity-60 mt-1">PNG, JPG up to 5MB</span>
                  </div>
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#4b6383] text-white rounded-xl font-bold text-lg hover:bg-[#2e4063] transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Creating..." : "Create Collection"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}