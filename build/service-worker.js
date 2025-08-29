const CACHE_NAME = "streamlist-cache-v1";
const API_CACHE_NAME = "movie-search-cache-v1";
const API_BASE_URL = "https://api.themoviedb.org/3/search/movie";

const APP_SHELL = [
  "/",
  "/index.html",
  "/manifest.json",
  "/favicon.ico",
  "/logo192.png",
  "/logo512.png"
];

// Install → cache static app shell
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("Service Worker: Pre-caching app shell");
      return cache.addAll(APP_SHELL);
    })
  );
});

// Activate → cleanup old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME && key !== API_CACHE_NAME) {
            return caches.delete(key);
          }
        })
      )
    )
  );
});

// Fetch → handle TMDB API + static assets
self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.url.startsWith(API_BASE_URL)) {
    // Cache TMDB search results
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;

        return fetch(request)
          .then((response) => {
            return caches.open(API_CACHE_NAME).then((cache) => {
              cache.put(request, response.clone());
              return response;
            });
          })
          .catch(() =>
            new Response(
              JSON.stringify({
                results: [],
                message: "Offline: No cached results available"
              }),
              { headers: { "Content-Type": "application/json" } }
            )
          );
      })
    );
  } else {
    // Cache static files
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        return (
          cachedResponse ||
          fetch(request).then((response) => {
            return caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, response.clone());
              return response;
            });
          })
        );
      })
    );
  }
});
