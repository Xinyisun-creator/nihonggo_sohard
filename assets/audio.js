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
  // In-memory preloaded Audio cache (up to 80 items) for instant replay & next-word zero-lag playback
  const audioCache = new Map();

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
      if (audioCache.size >= 80) {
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
    if (currentAudio) {
      try {
        currentAudio.onended = null;
        currentAudio.onerror = null;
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

  function playUrl(url, el, onFail, onEnded) {
    const audio = getCachedAudio(url);
    try { audio.currentTime = 0; } catch {}
    audio.playbackRate = settings.rate;
    currentAudio = audio;

    let failed = false;
    const handleFail = () => {
      if (failed) return;
      failed = true;
      if (currentAudio === audio) currentAudio = null;
      audioCache.delete(url);
      if (onFail) onFail();
    };

    audio.onended = () => {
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

  function speak(rawText, el, onFallbackNotice, onEnded, wordId, onLocalMiss) {
    const text = sanitizeText(rawText);
    if (!text) { if (onEnded) onEnded(); return; }
    stop();

    if (el) {
      activeEl = el;
      activeEl.classList.add('playing');
    }

    if (settings.engine === 'webspeech') {
      speakWebSpeech(text, el, null, onEnded);
      return;
    }

    const fallbackToSpeech = () => {
      if (onFallbackNotice) onFallbackNotice();
      speakWebSpeech(text, el, null, onEnded);
    };

    if (settings.engine === 'local_mp3' && wordId) {
      const localUrl = './audio/words/' + encodeURIComponent(wordId) + '.mp3';
      playUrl(localUrl, el, () => {
        if (onLocalMiss) onLocalMiss();
        playUrl(youdaoUrl(text), el, fallbackToSpeech, onEnded);
      }, onEnded);
      return;
    }

    playUrl(youdaoUrl(text), el, fallbackToSpeech, onEnded);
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
  };
})();
