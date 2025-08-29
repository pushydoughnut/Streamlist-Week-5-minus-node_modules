import React, { useState, useEffect } from "react";

function MovieResults({ query }) {
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | online | offline

  useEffect(() => {
    if (!query) return;

    const fetchMovies = async () => {
      setStatus("loading");

      try {
        const response = await fetch(
          `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(
            query
          )}&api_key=cf7774327cd011f8c30c65be80f76af6`
        );

        if (!response.ok) throw new Error("Network error");

        const data = await response.json();
        setMovies(data.results || []);
        setStatus("online");
      } catch (error) {
        console.warn("Falling back to cached results:", error);

        try {
          const cache = await caches.open("movie-search-cache-v1");
          const cachedResponse = await cache.match(
            `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(
              query
            )}&api_key=cf7774327cd011f8c30c65be80f76af6`
          );

          if (cachedResponse) {
            const cachedData = await cachedResponse.json();
            setMovies(cachedData.results || []);
            setStatus("offline");
          } else {
            setMovies([]);
            setStatus("offline");
          }
        } catch {
          setMovies([]);
          setStatus("offline");
        }
      }
    };

    fetchMovies();
  }, [query]);

  return (
    <div className="movie-results">
      {status === "loading" && <p>Loading movies...</p>}

      {status === "offline" && (
        <p className="text-yellow-600">
          Showing last cached results (Offline)
        </p>
      )}

      {movies.length > 0 ? (
        <ul className="space-y-2">
          {movies.map((movie) => (
            <li key={movie.id} className="border p-2 rounded-lg">
              {movie.title}
            </li>
          ))}
        </ul>
      ) : (
        status !== "loading" && <p>No movies found.</p>
      )}
    </div>
  );
}

export default MovieResults;
