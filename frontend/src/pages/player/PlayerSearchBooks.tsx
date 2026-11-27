import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

export default function PlayerSearchBooks() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const inputCls =
    "w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-gray-800 focus:outline-none transition-colors";

  function onSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const query = q.trim();
    if (!query) {
      // If empty, just open the books panel
      navigate("/booksPanel");
      return;
    }
    navigate(`/booksPanel?q=${encodeURIComponent(query)}`);
  }

  return (
    <div>
      <h3 className="text-2xl font-bold text-gray-800 mb-6">Explore Books</h3>

      <form
        onSubmit={onSearchSubmit}
        className="flex flex-col md:flex-row gap-3"
      >
        <input
          className={inputCls}
          placeholder="Search books…"
          aria-label="Search books"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />

        <button
          className="px-6 py-3 bg-gray-800 text-white rounded-xl font-semibold hover:bg-gray-700 transition-colors"
          type="submit"
        >
          Search
        </button>

        <button
          type="button"
          onClick={() => navigate("/booksPanel")}
          className="px-6 py-3 bg-white border-2 border-gray-800 text-gray-800 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
        >
          Open Books Panel
        </button>
      </form>

      <p className="text-gray-500 mt-4">
        Use search to jump into our catalog or open the books panel to browse.
      </p>
    </div>
  );
}
