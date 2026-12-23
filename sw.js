// Hors ligne : réseau d'abord, copie locale en secours. Changer le numéro de C à chaque grosse mise à jour.
const NOM = "coup-de-feu-devops-", C = NOM + "1";
const F = ["./", "index.html", "style.css", "app.js", "labs.js", "data/docker.js", "data/git.js", "data/cicd.js", "data/k8s.js", "manifest.webmanifest", "icon.png", "icon-192.png", "fonts/passion-one-latin-400-normal.woff2", "fonts/passion-one-latin-700-normal.woff2", "fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(F))); });
// On ne supprime que nos anciens caches : les autres jeux partagent la même adresse.
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith(NOM) && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    try {
      const r = await fetch(e.request);
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch (err) {
      const r = await c.match(e.request, { ignoreSearch: true });
      if (r) return r;
      if (e.request.mode === "navigate") return c.match("index.html");
      throw err;
    }
  })());
});
