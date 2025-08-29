import React, { useState } from "react";
import MovieResults from "./MovieResults";
import InstallButton from "./InstallButton";

function App() {
  const [query, setQuery] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = e.target.elements.search.value.trim();
    if (value) {
      setQuery(value);
    }
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-4 text-center">🎬 StreamList</h1>
      <InstallButton />

      <form onSubmit={handleSubmit} className="flex gap-2 my-4">
        <input
          name="search"
          type="text"
          placeholder="Search movies..."
          className="flex-1 border p-2 rounded-lg"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
        >
          Search
        </button>
      </form>

      <MovieResults query={query} />
    </div>
  );
}

export default App;
