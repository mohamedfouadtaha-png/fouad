// البرنامج القديم اتشال من الويب: الـ Service Worker ده بيمسح نفسه وكاشه من أجهزة الزوار،
// عشان اللي سطّب البرنامج كتطبيق ويب يشوف صفحة التوجيه بدل النسخة القديمة.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("seerah-")).map(k => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: "window" });
    clients.forEach(c => c.navigate(c.url));
  })());
});
