self.addEventListener("install", event => {
    event.waitUntil(
        caches.open("Rooms-cache").then(cache => {
            return cache.addAll([
                "index.html",
                "maniefest.json",
                "script.js",
                "style.css",
                "./images/Logo Rooms-512.png",
                "./images/Logo Rooms-192.png",
                "./images/Sala Alfa.jpeg",
                "./images/Sala Gama.jpeg",
                "./images/Sala Beta.jpeg",
                "./images/Logo Rooms-1024.png"
            ]);
        })
    );
});

self.addEventListener("fetch", event => {
    event.respondWith(
        caches.match(event.request).then(response => response || fetch(event.request))
    );
});