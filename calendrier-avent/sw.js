/* Service worker du calendrier : reçoit les notifications et les affiche,
   même quand l'appli est fermée. */

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

function afficher(data) {
  const jour = data.day || "";
  return self.registration.showNotification(data.title || "🎁 Ta case du jour est ouverte !", {
    body: data.body || "Viens vite découvrir ton cadeau du jour ✨",
    icon: "img/icone-192.png",
    badge: "img/badge-96.png",
    image: data.image || (jour ? `img/jour-${jour}.png` : undefined),
    tag: "avent-" + jour,
    renotify: true,
    vibrate: [120, 60, 120, 60, 240],
    actions: [{ action: "ouvrir", title: "Ouvrir ma case 🎁" }],
    data: { url: data.url || (jour ? `./?jour=${jour}` : "./") }
  });
}

self.addEventListener("push", e => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) { data = { body: e.data && e.data.text() }; }
  e.waitUntil(afficher(data));
});

/* la page peut demander une notification de test */
self.addEventListener("message", e => {
  if (e.data && e.data.type === "test") e.waitUntil(afficher(e.data.payload || {}));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL(e.notification.data && e.notification.data.url || "./", self.registration.scope).href;
  e.waitUntil((async () => {
    const fenetres = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of fenetres) {
      if (c.url.startsWith(self.registration.scope)) {
        await c.focus();
        return c.navigate ? c.navigate(url) : undefined;
      }
    }
    return self.clients.openWindow(url);
  })());
});
