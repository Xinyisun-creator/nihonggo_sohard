// Service Worker: Persistent Local Disk Audio Cache for Minna no Nihongo I
// Automatically caches every played Youdao TTS word/sentence MP3 on disk (0ms repeat playback, zero redundant network calls!)
const AUDIO_CACHE = 'minna-audio-cache-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('minna-audio-cache-') && k !== AUDIO_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

function isCacheableAudioRequest(req) {
  if (req.method !== 'GET') return false;
  // Never intercept Range probes (iOS Safari uses Range: bytes=0-1 for streaming large MP3s)
  if (req.headers && req.headers.get('range')) return false;
  try {
    const u = new URL(req.url);
    if (u.hostname === 'dict.youdao.com' && u.pathname.startsWith('/dictvoice')) return true;
  } catch {}
  return false;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!isCacheableAudioRequest(req)) return;

  event.respondWith(
    caches.open(AUDIO_CACHE).then(async (cache) => {
      const hit = await cache.match(req.url);
      if (hit) return hit;
      try {
        const netResp = await fetch(req);
        if (netResp && (netResp.ok || netResp.type === 'opaque')) {
          cache.put(req.url, netResp.clone()).catch(() => {});
        }
        return netResp;
      } catch (err) {
        throw err;
      }
    })
  );
});
