self.addEventListener("install", event => {
    event.waitUntil(
        caches.open("Rooms-cache").then(cache => {
            return cache.addAll([
                "index.html",
                "maniefest.json",
                "script.js",
                "style.css",
                "./Images/Logo Rooms-512.png",
                "./Images/Logo Rooms-192.png",
                "./Images/Sala Alfa.jpeg",
                "./Images/Sala Gama.jpeg",
                "./Images/Sala Beta.jpeg",
            ]);
        })
    );
});

self.addEventListener("fetch", event => {
    event.respondWith(
        caches.match(event.request).then(response => response || fetch(event.request))
    );
});