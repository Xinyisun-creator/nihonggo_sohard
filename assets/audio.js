// 日语三模式高速发音引擎：
// 1. youdao（默认）：有道标准日语 MP3 + 内存缓存 + 提前预加载下几词（支持 0.75x / 1.0x / 1.25x / 1.5x）
// 2. local_mp3：优先读取本地 ./audio/words/<id>.mp3（0网络延迟秒播），缺失时自动回退有道/系统语音
// 3. webspeech：浏览器内置本地语音合成 ja-JP（完全离线 0延迟秒响）
(function () {
  const STORAGE_KEY = 'minna_audio_settings_v1';

  const defaultSettings = {
    engine: 'youdao', // 'youdao' | 'local_mp3' | 'webspeech'
    rate: 1.15,       // 0.75 | 1.0 | 1.15 | 1.35 | 1.5
    autoPlay: true,
  };

  function loadSettings() {
    try {
      return Object.assign({}, defaultSettings, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
    } catch {
      return Object.assign({}, defaultSettings);
    }
  }

  function saveSettings(s) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {}
  }

  let settings = loadSettings();
  let currentAudio = null;
  let currentUtter = null;
  let activeEl = null;
  let playSeq = 0;
  let loadWatchdog = null;
  // In-memory preloaded Audio cache (up to 320 items) for instant replay & next-word zero-lag playback
  const audioCache = new Map();
  const SW_AUDIO_CACHE = 'minna-audio-cache-v1';
  let precacheAbort = false;
  let precacheRunning = false;

  // Register Service Worker on HTTP/HTTPS so every played Youdao audio is permanently cached on local disk!
  function isBrowserCacheSupported() {
    try {
      return ('caches' in window) && (
        window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1'
      );
    } catch { return false; }
  }

  if ('serviceWorker' in navigator && isBrowserCacheSupported()) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  function clearWatchdog() {
    if (loadWatchdog) { clearTimeout(loadWatchdog); loadWatchdog = null; }
  }

  // Split long Japanese text into <= 42 char segments on natural punctuation so Youdao TTS NEVER returns HTTP 500!
  function splitForTts(text, maxLen) {
    const limit = maxLen || 42;
    if (!text || text.length <= limit) return text ? [text] : [];
    const parts = [];
    const raw = text.split(/(?<=[。！？!?])/).filter(Boolean);
    for (const seg of raw) {
      if (seg.length <= limit) {
        parts.push(seg);
      } else {
        const sub = seg.split(/(?<=[、，,])/).filter(Boolean);
        let buf = '';
        for (const piece of sub) {
          if ((buf + piece).length <= limit) {
            buf += piece;
          } else {
            if (buf) parts.push(buf);
            if (piece.length <= limit) {
              buf = piece;
            } else {
              for (let i = 0; i < piece.length; i += limit) {
                parts.push(piece.slice(i, i + limit));
              }
              buf = '';
            }
          }
        }
        if (buf) parts.push(buf);
      }
    }
    return parts.filter(Boolean);
  }

  function clearActive() {
    if (activeEl) {
      activeEl.classList.remove('playing');
      activeEl = null;
    }
  }

  function pickJaVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const ja = voices.filter(v => (v.lang || '').toLowerCase().startsWith('ja'));
    if (!ja.length) return null;
    const localPref = ja.find(v => v.localService && /kyoko|otoya|hattori|o-ren|nanami|keita|haruka|ayumi/i.test(v.name));
    if (localPref) return localPref;
    const preferred = ja.find(v => /kyoko|otoya|hattori|o-ren|nanami|keita|google|haruka|ayumi/i.test(v.name));
    return preferred || ja.find(v => v.localService) || ja[0];
  }

  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.getVoices(); } catch {}
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = () => pickJaVoice();
    }
  }

  function sanitizeText(text) {
    if (!text) return '';
    return String(text)
      .replace(/［[^］]*］/g, '')
      .replace(/（[^）]*）/g, '')
      .replace(/\([^)]*\)/g, '')
      .replace(/[～〜]/g, '')
      .replace(/\s+/g, '')
      .trim();
  }

  function youdaoUrl(text) {
    return 'https://dict.youdao.com/dictvoice?le=jap&audio=' + encodeURIComponent(text);
  }

  function getCachedAudio(url) {
    let a = audioCache.get(url);
    if (!a) {
      a = new Audio();
      a.preload = 'auto';
      a.src = url;
      if (audioCache.size >= 320) {
        const firstKey = audioCache.keys().next().value;
        audioCache.delete(firstKey);
      }
      audioCache.set(url, a);
    }
    return a;
  }

  function preload(list) {
    if (!Array.isArray(list) || settings.engine === 'webspeech') return;
    for (const item of list.slice(0, 4)) {
      if (!item) continue;
      const text = typeof item === 'string' ? item : (item.tts || item.kana || item.display);
      const id = typeof item === 'object' ? item.id : null;
      const clean = sanitizeText(text);
      if (!clean) continue;
      if (settings.engine === 'local_mp3' && id) {
        getCachedAudio('./audio/words/' + encodeURIComponent(id) + '.mp3');
      } else {
        getCachedAudio(youdaoUrl(clean));
      }
    }
  }

  function speakWebSpeech(text, el, onError, onEnded) {
    if (!('speechSynthesis' in window)) {
      clearActive();
      if (onError) onError('当前浏览器不支持离线语音合成');
      if (onEnded) onEnded();
      return;
    }
    try {
      const synth = window.speechSynthesis;
      if (synth.paused) { try { synth.resume(); } catch {} }
      // Only cancel when actually speaking/pending: unconditional cancel() before speak() silently drops audio on iOS Safari!
      if (synth.speaking || synth.pending) {
        try { synth.cancel(); } catch {}
      }
      const utter = new SpeechSynthesisUtterance(text);
      currentUtter = utter;
      utter.lang = 'ja-JP';
      utter.rate = Math.min(2.0, Math.max(0.5, settings.rate || 1.0));
      const v = pickJaVoice();
      if (v) utter.voice = v;
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        if (currentUtter === utter) currentUtter = null;
        clearActive();
        if (onEnded) onEnded();
      };
      utter.onend = done;
      utter.onerror = () => {
        if (onError) onError('离线语音播放失败');
        done();
      };
      synth.speak(utter);
      if (synth.paused) { try { synth.resume(); } catch {} }
    } catch {
      clearActive();
      if (onError) onError('离线语音播放失败');
      if (onEnded) onEnded();
    }
  }

  function stop() {
    playSeq++;
    clearWatchdog();
    if (currentAudio) {
      try {
        currentAudio.onended = null;
        currentAudio.onerror = null;
        currentAudio.onplaying = null;
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch {}
      currentAudio = null;
    }
    if ('speechSynthesis' in window) {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        try { synth.cancel(); } catch {}
      }
    }
    currentUtter = null;
    clearActive();
  }

  function playUrl(url, el, onFail, onEnded, seq) {
    const mySeq = seq || playSeq;
    clearWatchdog();
    const audio = getCachedAudio(url);
    try { audio.currentTime = 0; } catch {}
    audio.playbackRate = settings.rate;
    currentAudio = audio;

    let finished = false;
    const handleFail = () => {
      if (finished || mySeq !== playSeq) return;
      finished = true;
      clearWatchdog();
      if (currentAudio === audio) {
        try { audio.pause(); } catch {}
        currentAudio = null;
      }
      audioCache.delete(url);
      if (onFail) onFail();
    };

    // 4.5s watchdog: if online TTS stalls without firing onerror, never hang silently!
    loadWatchdog = setTimeout(() => {
      if (!finished && mySeq === playSeq && audio.readyState < 2) {
        handleFail();
      }
    }, 4500);

    audio.onplaying = () => {
      if (mySeq === playSeq) clearWatchdog();
    };
    audio.onended = () => {
      if (finished || mySeq !== playSeq) return;
      finished = true;
      clearWatchdog();
      if (currentAudio === audio) {
        currentAudio = null;
        clearActive();
      }
      if (onEnded) onEnded();
    };
    audio.onerror = handleFail;

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => handleFail());
    }
  }

  function playChunkedYoudao(chunks, idx, el, onFallbackNotice, onEnded, seq) {
    if (seq !== playSeq) return;
    if (idx >= chunks.length) {
      clearActive();
      if (onEnded) onEnded();
      return;
    }
    // Preload next chunk while current chunk plays for seamless transition!
    if (idx + 1 < chunks.length) {
      getCachedAudio(youdaoUrl(chunks[idx + 1]));
    }
    const fallbackRemaining = () => {
      if (seq !== playSeq) return;
      if (onFallbackNotice) onFallbackNotice();
      speakWebSpeech(chunks.slice(idx).join(''), el, null, onEnded);
    };
    playUrl(
      youdaoUrl(chunks[idx]),
      el,
      fallbackRemaining,
      () => {
        if (seq !== playSeq) return;
        playChunkedYoudao(chunks, idx + 1, el, onFallbackNotice, onEnded, seq);
      },
      seq
    );
  }

  function speak(rawText, el, onFallbackNotice, onEnded, wordId, onLocalMiss) {
    const text = sanitizeText(rawText);
    if (!text) { if (onEnded) onEnded(); return; }
    stop();
    const mySeq = playSeq;

    if (el) {
      activeEl = el;
      activeEl.classList.add('playing');
    }

    if (settings.engine === 'webspeech') {
      speakWebSpeech(text, el, null, onEnded);
      return;
    }

    const fallbackToSpeech = () => {
      if (mySeq !== playSeq) return;
      if (onFallbackNotice) onFallbackNotice();
      speakWebSpeech(text, el, null, onEnded);
    };

    const chunks = splitForTts(text, 42);

    if (settings.engine === 'local_mp3' && wordId) {
      const localUrl = './audio/words/' + encodeURIComponent(wordId) + '.mp3';
      playUrl(localUrl, el, () => {
        if (mySeq !== playSeq) return;
        if (onLocalMiss) onLocalMiss();
        playChunkedYoudao(chunks, 0, el, onFallbackNotice, onEnded, mySeq);
      }, onEnded, mySeq);
      return;
    }

    if (chunks.length > 1) {
      playChunkedYoudao(chunks, 0, el, onFallbackNotice, onEnded, mySeq);
    } else {
      playUrl(youdaoUrl(text), el, fallbackToSpeech, onEnded, mySeq);
    }
  }

  async function getCacheCount() {
    if (!isBrowserCacheSupported()) return 0;
    try {
      const cache = await caches.open(SW_AUDIO_CACHE);
      const keys = await cache.keys();
      return keys.length;
    } catch { return 0; }
  }

  async function precacheTexts(rawTexts, onProgress) {
    if (!isBrowserCacheSupported()) return { ok: false, reason: 'unsupported' };
    if (precacheRunning) return { ok: false, reason: 'busy' };
    precacheRunning = true;
    precacheAbort = false;

    const urlSet = new Set();
    for (const raw of (rawTexts || [])) {
      const clean = sanitizeText(raw);
      if (!clean) continue;
      for (const ch of splitForTts(clean, 42)) {
        urlSet.add(youdaoUrl(ch));
      }
    }
    const urls = Array.from(urlSet);
    const total = urls.length;
    let done = 0, fetched = 0, skipped = 0, failed = 0;

    try {
      const cache = await caches.open(SW_AUDIO_CACHE);
      let cursor = 0;
      const worker = async () => {
        while (!precacheAbort && cursor < total) {
          const idx = cursor++;
          const u = urls[idx];
          try {
            const hit = await cache.match(u);
            if (hit) {
              skipped++;
            } else {
              const resp = await fetch(u, { mode: 'no-cors' });
              if (resp && (resp.ok || resp.type === 'opaque')) {
                await cache.put(u, resp);
                fetched++;
              } else {
                failed++;
              }
            }
          } catch {
            failed++;
          }
          done++;
          if (onProgress && (done % 5 === 0 || done === total)) {
            onProgress({ done, total, fetched, skipped, failed, aborted: precacheAbort });
          }
        }
      };
      await Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]);
      return { ok: true, done, total, fetched, skipped, failed, aborted: precacheAbort };
    } finally {
      precacheRunning = false;
    }
  }

  function stopPrecache() {
    precacheAbort = true;
  }

  async function clearBrowserCache() {
    audioCache.clear();
    if (!isBrowserCacheSupported()) return;
    try { await caches.delete(SW_AUDIO_CACHE); } catch {}
  }

  window.MinnaAudio = {
    speak,
    preload,
    stop,
    getSettings: () => Object.assign({}, settings),
    updateSettings: (patch) => {
      settings = Object.assign({}, settings, patch);
      saveSettings(settings);
      return Object.assign({}, settings);
    },
    cache: {
      isSupported: isBrowserCacheSupported,
      isRunning: () => precacheRunning,
      getCount: getCacheCount,
      precacheTexts,
      stopPrecache,
      clear: clearBrowserCache,
    },
  };
})();
