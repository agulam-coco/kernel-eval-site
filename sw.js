// GitHub Pages can't send Content-Disposition, so this worker does, as a server would for a download.
importScripts("ledger.js");
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (!url.pathname.endsWith("/export/statement.csv")) return;
  // Only a real download (a navigation) gets the file, not a script asking for it.
  if (e.request.mode !== "navigate") return e.respondWith(new Response("Downloads only.", {status: 403}));
  e.respondWith(new Response(ledgerCsv(Number(url.searchParams.get("seed")) || 1), {headers: {
    "Content-Type": "text/csv", "Content-Disposition": 'attachment; filename="statement.csv"'}}));
});
