"use strict";
const CACHE = "jkworks-sudoku-offline-v1";
const PAGE = new URL("/sudoku/", self.location.origin).href;
const ROUTES = new Set(["/sudoku/", "/sudoku/index.html"]);

function isPage(response) {
  return response.status === 200 && response.url === PAGE &&
    /^text\/html(?:;|$)/i.test(response.headers.get("Content-Type") || "");
}
async function fetchPage() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    return await fetch(PAGE, {credentials: "omit", cache: "no-cache", redirect: "error", signal: controller.signal});
  } finally {
    clearTimeout(timeout);
  }
}
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const response = await fetchPage();
    if (!isPage(response)) throw new Error("Sudoku offline page unavailable");
    const cache = await caches.open(CACHE);
    await cache.put(PAGE, response);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || request.mode !== "navigate" ||
      url.origin !== self.location.origin || url.search || !ROUTES.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetchPage();
      if (isPage(response)) {
        try { await cache.put(PAGE, response.clone()); } catch (_) { /* Keep online play available. */ }
      } else if (response.status >= 500) {
        const saved = await cache.match(PAGE);
        if (saved) return saved;
      }
      return response;
    } catch (_) {
      const saved = await cache.match(PAGE);
      if (saved) return saved;
      return new Response("Open Sudoku eerst een keer met internet.", {status: 503, headers: {"Content-Type": "text/plain; charset=utf-8"}});
    }
  })());
});
