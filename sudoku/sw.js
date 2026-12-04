"use strict";
const CACHE = "jkworks-sudoku-offline-v1";
const PAGE = new URL("/sudoku/", self.location.origin).href;
const ROUTES = new Set(["/sudoku/", "/sudoku/index.html"]);
const MARKER = '<meta name="jkworks-sudoku-offline" content="v1">';

function isPage(response) {
  return response.status === 200 && response.url === PAGE &&
    /^text\/html(?:;|$)/i.test(response.headers.get("Content-Type") || "");
}
async function isOfflinePage(response) {
  return isPage(response) && (await response.clone().text()).includes(MARKER);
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
async function savedPage() {
  try {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(PAGE);
    return saved && await isOfflinePage(saved) ? saved : undefined;
  } catch (_) { return undefined; }
}
async function retire() {
  // Retire only this Sudoku cache and registration, never other JK Works apps.
  await Promise.allSettled([caches.delete(CACHE), self.registration.unregister()]);
}
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const response = await fetchPage();
    if (!await isOfflinePage(response)) throw new Error("Sudoku offline page unavailable");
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
    let response;
    try { response = await fetchPage(); } catch (_) {
      return await savedPage() || new Response("Open Sudoku eerst een keer met internet.", {status: 503, headers: {"Content-Type": "text/plain; charset=utf-8"}});
    }
    if (await isOfflinePage(response)) {
      try { await (await caches.open(CACHE)).put(PAGE, response.clone()); } catch (_) { /* Keep online play available. */ }
    } else if (isPage(response) || response.status === 404 || response.status === 410) {
      // A rollback or removal must not be overwritten by the old offline page.
      await retire();
    } else if (response.status >= 500) {
      const saved = await savedPage();
      if (saved) return saved;
    }
    return response;
  })());
});
