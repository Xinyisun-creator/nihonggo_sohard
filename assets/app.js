(function () {
  'use strict';

  const PROGRESS_KEY = 'minna_progress_v1';
  const DAILY_LOGS_KEY = 'minna_daily_logs_v1';
  const SYNC_META_KEY = 'minna_sync_meta_v1';
  const THEME_KEY = 'minna_theme_v1';

  const VOCAB = window.MINNA_VOCAB || [];
  const EXTRA_SCENARIOS = window.MINNA_EXTRA_SCENARIOS || [];
  const EXTRA_SCENARIO_MAP = Object.fromEntries(EXTRA_SCENARIOS.map(s => [s.id, s]));
  const EXTRA_WORDS = EXTRA_SCENARIOS.flatMap(s => (s.words || []).map(w => Object.assign({ scenario: s.id, extra: true }, w)));
  const ALL_WORDS = VOCAB.concat(EXTRA_WORDS);
  const VOCAB_BY_ID = Object.fromEntries(ALL_WORDS.map(w => [w.id, w]));

  const TOPICS = window.MINNA_TOPICS || [];
  const TOPIC_MAP = Object.fromEntries(TOPICS.map(t => [t.id, t]));
  const REF = window.MINNA_REFERENCE || { conjugationChapters: [], counterGroups: [], particles: [], particleQuiz: [] };
  const LESSONS = window.MINNA_LESSONS || [];
  const LESSON_MAP = Object.fromEntries(LESSONS.map(l => [l.lesson, l]));
  const MONDAI_MAP = window.MINNA_LESSONS_MONDAI || {};
  const N3_PACK = window.MINNA_N3_PACK || { podcasts: [], passages: [] };

  const ICONS = {
    speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    starFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>',
  };

  const VERB_FORM_META = [
    { key: 'dict', label: '原形 (辞书形)' },
    { key: 'masu', label: 'ます形' },
    { key: 'te',   label: 'て形' },
    { key: 'nai',  label: 'ない形' },
    { key: 'ta',   label: 'た形' },
  ];

  const VERB_COLS = [
    { key: 'zh',    label: '中文释义' },
    { key: 'group', label: '分类' },
    { key: 'dict',  label: '原形' },
    { key: 'masu',  label: 'ます形' },
    { key: 'te',    label: 'て形' },
    { key: 'nai',   label: 'ない形' },
    { key: 'ta',    label: 'た形' },
  ];

  const ALL_POS = ['动词', '名词', 'い形容词', 'な形容词', '副词', '量词', '代词', '助词', '连词', '寒暄语', '短语', '专有名词'];

  // ---------- Surgical Zero-False-Positive Vocabulary Surface Matcher ----------

  const SKIP_PHRASES = [
    'ありがとうございました', 'ありがとうございます', 'おはようございます', 'どういたしまして',
    'どう いたしまして', 'いらっしゃいませ', 'ごちそうさまでした', 'じゃありません', 'ではありません',
    'すみませんが', 'すみません', 'いただきます', 'おねがいします', 'お願いします',
    'しつれいします', '失礼します', 'ありがとう', 'おはよう', 'こんにちは', 'こんばんは',
    'いらっしゃい', 'よろしく', 'ください', 'ありません', 'いいえ', 'いくら', 'いくつ',
    'おめでとう', 'ただいま', 'おかえりなさい', 'お帰りなさい', 'お大事に', 'ごめんください'
  ].sort((a, b) => b.length - a.length);

  const SURFACE_IGNORE = new Set([
    'はい', 'いいえ', 'ええ', 'あの', 'この', 'その', 'どの', 'これ', 'それ', 'あれ',
    'ここ', 'そこ', 'あそこ', 'どこ', 'わたし', 'あなた', 'だれ', 'なに', 'なん',
    'いつ', 'どう', 'から', 'まで', 'では', 'じゃ', 'また', 'もう', 'まだ', 'ちょっと',
    'どうぞ', 'どうも', 'います', 'あります', 'します', 'して', 'した', 'ない', 'ある', 'いる', 'する',
    'いました', 'いません', 'ありました', 'ありません', 'しました', 'しません', 'いた', 'きて', 'きた', 'きます', 'いく',
    'こと', 'もの', 'ひと', '人', '日', '月', '年', '時', '分', '円', '回', '本', '方', 'いい', 'よい',
    '日本', '東京', '大阪', 'アメリカ', 'ミラー', '山田', '佐藤', '木村', 'サントス', 'マリア', 'カリナ', 'ワン', 'ワット'
  ]);

  const KANJI_ALIASES = {
    'おもしろい': '面白い', 'おいしい': '美味しい', 'たのしい': '楽しい', 'いそがしい': '忙しい',
    'むずかしい': '難しい', 'うれしい': '嬉しい', 'さびしい': '寂しい', 'ほしい': '欲しい',
    'きれい［な］': '綺麗', 'すてき［な］': '素敵', 'しずか［な］': '静か', 'にぎやか［な］': '賑やか',
    'だいじょうぶ［な］': '大丈夫', 'いっしょに': '一緒に', 'いちばん': '一番', 'いろいろ［な］': '色々',
    'ともだち': '友達', 'こども': '子ども', 'おとな': '大人', 'でんわばんごう': '電話番号',
    'おみやげ': 'お土産', 'おさけ': 'お酒', 'おちゃ': 'お茶', 'おかね': 'お金', 'おふろ': 'お風呂'
  };

  const BOUNDARY_BEFORE = /^$|^[\s、。「」（）—…？！・はがをにでへとものやをご]$/;

  function buildSurfaceIndex() {
    const map = new Map();
    const register = (surf, word) => {
      if (!surf) return;
      const s = surf.replace(/\s+/g, '').trim();
      if (s.length < 2 || SURFACE_IGNORE.has(s)) return;
      if (/^[ぁ-ん]{2}$/.test(s)) return;
      if (!map.has(s)) map.set(s, word);
    };

    for (const w of ALL_WORDS) {
      const hasKanji = !!(w.kanji && /[\u4E00-\u9FFF]/.test(w.kanji));
      if (w.verbGroup && w.forms) {
        const f = w.forms;
        const masuStemJ = f.masu.text.endsWith('ます') ? f.masu.text.slice(0, -2) : '';
        const candidates = [f.dict.text, f.masu.text, f.te.text, f.nai.text, f.ta.text];
        if (masuStemJ) {
          candidates.push(masuStemJ + 'ました', masuStemJ + 'ません', masuStemJ + 'ませんでした', masuStemJ + 'ましょう', masuStemJ + 'ませんか', masuStemJ + 'たい', masuStemJ + 'たくない', masuStemJ + 'たかった');
        }
        if (f.te.text) candidates.push(f.te.text + 'います', f.te.text + 'いる', f.te.text + 'いました', f.te.text + 'いません', f.te.text + 'ください', f.te.text + 'も', f.te.text + 'から');
        if (f.ta.text) candidates.push(f.ta.text + 'ら', f.ta.text + 'り');
        if (f.nai.text && f.nai.text.endsWith('ない')) {
          const ns = f.nai.text.slice(0, -2);
          candidates.push(ns + 'ないで', ns + 'なければ', ns + 'なくても');
        }
        if (!hasKanji) {
          candidates.push(f.dict.kana, f.masu.kana, f.te.kana, f.nai.kana, f.ta.kana);
        }
        for (const c of candidates) register(c, w);
      } else if (w.pos === 'い形容词') {
        const bases = [w.kanji || w.kana || ''];
        if (KANJI_ALIASES[w.kana]) bases.push(KANJI_ALIASES[w.kana]);
        for (const raw of bases) {
          const base = raw.replace(/［[^］]*］/g, '').replace(/（[^）]*）/g, '').trim();
          if (base.endsWith('い') && base.length >= 2) {
            const stem = base.slice(0, -1);
            register(base, w); register(stem + 'くない', w); register(stem + 'かった', w); register(stem + 'くなかった', w); register(stem + 'くて', w);
          }
        }
      } else if (w.pos === 'な形容词' || w.pos === '名词' || w.pos === '副词') {
        const cleanJ = (w.kanji || '').replace(/［[^］]*］/g, '').replace(/（[^）]*）/g, '').replace(/～/g, '').trim();
        const cleanK = (w.kana || '').replace(/［[^］]*］/g, '').replace(/（[^）]*）/g, '').replace(/～/g, '').trim();
        if (cleanJ && !cleanJ.includes('／') && !cleanJ.includes('、')) register(cleanJ, w);
        if (KANJI_ALIASES[w.kana]) register(KANJI_ALIASES[w.kana], w);
        if (!hasKanji && cleanK && cleanK.length >= 3 && !cleanK.includes('／') && !cleanK.includes('、')) register(cleanK, w);
      }
    }
    return map;
  }

  const SURFACE_MAP = buildSurfaceIndex();
  const SURFACE_KEYS_SORTED = Array.from(SURFACE_MAP.keys()).sort((a, b) => b.length - a.length);
  const EXTRA_LOOKUP = {};

  function highlightJapaneseText(jpText, extraGlossary, enabled) {
    if (!enabled || !jpText) return esc(jpText);
    const localMap = new Map();
    if (Array.isArray(extraGlossary)) {
      for (const g of extraGlossary) {
        if (g.surface) {
          const key = 'extra:' + g.surface + ':' + (g.display || '');
          EXTRA_LOOKUP[key] = g;
          localMap.set(g.surface, { key, word: g });
        }
      }
    }
    const localKeys = Array.from(localMap.keys()).sort((a, b) => b.length - a.length);

    let out = '';
    let i = 0;
    const len = jpText.length;
    while (i < len) {
      let matched = null;
      // 1. Check passage-specific glossary first
      for (const k of localKeys) {
        if (jpText.startsWith(k, i)) {
          matched = { text: k, ref: localMap.get(k).key, isVerb: !!localMap.get(k).word.verbGroup };
          break;
        }
      }
      // 2. Skip fixed boilerplate expressions atomically so sub-strings never mis-highlight
      if (!matched) {
        let skipped = null;
        for (const sp of SKIP_PHRASES) {
          if (jpText.startsWith(sp, i)) { skipped = sp; break; }
        }
        if (skipped) {
          out += esc(skipped);
          i += skipped.length;
          continue;
        }
      }
      // 3. Match global vocab with strict kana & kanji compound boundary checks
      if (!matched) {
        const ch = jpText[i];
        const prev = i > 0 ? jpText[i - 1] : '';
        if (!/[\s。、？！・「」（）—…\dA-Za-z]/.test(ch)) {
          for (const k of SURFACE_KEYS_SORTED) {
            if (k[0] === ch && jpText.startsWith(k, i)) {
              if (/^[ぁ-ん]+$/.test(k) && !BOUNDARY_BEFORE.test(prev)) continue;
              if (/^[\u4E00-\u9FFF]/.test(k) && /[\u4E00-\u9FFF]/.test(prev) && k.length <= 2) continue;
              const w = SURFACE_MAP.get(k);
              matched = { text: k, ref: w.id, isVerb: !!w.verbGroup };
              break;
            }
          }
        }
      }
      if (matched) {
        out += `<span class="hl-word ${matched.isVerb ? 'hl-verb' : ''}" role="button" tabindex="0" data-word-detail="${esc(matched.ref)}" title="点击查看词汇详情与变形">${esc(matched.text)}</span>`;
        i += matched.text.length;
      } else {
        out += esc(jpText[i]);
        i++;
      }
    }
    return out;
  }

  // ---------- Persistence & Cloud Sync Bridge ----------

  let suppressCloudPush = false;

  function loadSyncMeta() {
    try {
      const m = JSON.parse(localStorage.getItem(SYNC_META_KEY) || '{}') || {};
      return {
        globalResetAt: m.globalResetAt || 0,
        deletedLogIds: (m.deletedLogIds && typeof m.deletedLogIds === 'object') ? m.deletedLogIds : {},
      };
    } catch {
      return { globalResetAt: 0, deletedLogIds: {} };
    }
  }
  function saveSyncMeta(meta) {
    try { localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta)); } catch {}
  }

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}') || {}; } catch { return {}; }
  }
  function saveProgress(p) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch {}
    if (!suppressCloudPush && window.MinnaCloudSync) {
      window.MinnaCloudSync.schedulePush(getCloudLocalPayload, applyCloudMergedPayload);
    }
  }
  function loadDailyLogs() {
    try {
      const arr = JSON.parse(localStorage.getItem(DAILY_LOGS_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }
  function saveDailyLogs(logs) {
    try { localStorage.setItem(DAILY_LOGS_KEY, JSON.stringify(logs)); } catch {}
    if (!suppressCloudPush && window.MinnaCloudSync) {
      window.MinnaCloudSync.schedulePush(getCloudLocalPayload, applyCloudMergedPayload);
    }
  }
  function loadTheme() {
    try { const t = localStorage.getItem(THEME_KEY); if (t === 'dark' || t === 'light') return t; } catch {}
    return 'light';
  }

  function getCloudLocalPayload() {
    return {
      version: 3,
      updatedAt: Date.now(),
      globalResetAt: state.syncMeta.globalResetAt || 0,
      deletedLogIds: state.syncMeta.deletedLogIds || {},
      progress: state.progress || {},
      dailyLogs: state.dailyLogs || [],
    };
  }

  function applyCloudMergedPayload(merged) {
    if (!merged || typeof merged !== 'object') return;
    suppressCloudPush = true;
    try {
      state.progress = merged.progress || {};
      state.dailyLogs = Array.isArray(merged.dailyLogs) ? merged.dailyLogs : [];
      state.syncMeta = {
        globalResetAt: merged.globalResetAt || 0,
        deletedLogIds: merged.deletedLogIds || {},
      };
      saveProgress(state.progress);
      saveDailyLogs(state.dailyLogs);
      saveSyncMeta(state.syncMeta);
    } finally {
      suppressCloudPush = false;
    }
    if (state.view === 'review') {
      buildReviewQueue(state.reviewQueueMode);
    }
    render();
  }

  // ---------- Dictation Timers & Canvas Runtime ----------

  let dictCountdownTimer = null;
  let dictRepeatTimer = null;
  let seqReadTimer = null;
  let seqReadActive = null; // { sectionKey, index }
  let currentStrokes = []; // strokes for current dictation item on canvas

  function stopSeqRead() {
    if (seqReadTimer) { clearTimeout(seqReadTimer); seqReadTimer = null; }
    seqReadActive = null;
    document.querySelectorAll('.script-line.is-reading').forEach(el => el.classList.remove('is-reading'));
  }

  function clearDictTimers() {
    if (dictCountdownTimer) { clearInterval(dictCountdownTimer); dictCountdownTimer = null; }
    if (dictRepeatTimer) { clearTimeout(dictRepeatTimer); dictRepeatTimer = null; }
    stopSeqRead();
  }

  // ---------- State ----------

  const state = {
    view: 'review', // default home: review | verbs | dictation | listening | topics | lessons | rules | quiz | study
    theme: loadTheme(),
    progress: loadProgress(),
    dailyLogs: loadDailyLogs(),
    syncMeta: loadSyncMeta(),
    mondaiShowAns: {},       // key `${lesson}:${num}` -> true (or 'all')

    // Topics & Scenarios
    activeTopicId: null,
    activeScenarioId: null,
    topicSearch: '',
    topicFilter: 'all',
    showGrammar: true,

    // Study
    studyScope: 'all',
    studyMode: 'jp2zh',
    studyShowKana: true,
    studyShowRomaji: false,
    studyQueue: [],
    studyIndex: 0,
    studyFlipped: false,
    studySessionDone: 0,

    // Dictation (NEW!)
    dictScope: 'lesson:1',
    dictPosSelected: [],     // multi-select POS filter for dictation!
    dictCount: 15,
    dictRepeats: 2,          // 1 | 2 | 3
    dictInterval: 8,         // 0 (manual) | 5 | 8 | 12 seconds
    dictShowZhHint: false,   // false = pure blind audio, true = show Chinese meaning while listening
    dictPaperMode: 'canvas', // 'canvas' | 'keyboard' | 'physical'
    dictSession: null,       // { items, index, phase, paused, peek, results:{idx:true/false}, drawings:{idx:dataUrl}, typed:{idx:str} }

    // Verbs + Dictation Masking + Red Error Highlighting
    verbGroupFilter: 'all',
    verbLessonFilter: 'all',
    verbIncludeExtra: false,
    verbSearch: '',
    verbColsVisible: { zh: true, group: true, dict: true, masu: true, te: true, nai: true, ta: true },
    verbRevealedCells: {},
    verbMarkedCells: {},         // key: `${id}:${col}` -> true (red highlight!)
    verbSessionTouched: {},      // wordId -> true (ONLY words user actually interacted with this session!)
    verbSessionDotClicked: {},   // wordId -> true (avoid double-counting or reversing manual dot click on pass)
    verbApplyCurveOnPass: true,  // auto settle Ebbinghaus curve on "今日已过"
    verbCustomIds: null,         // optional array of word IDs when re-drilling a daily log's wrong words
    verbCustomLabel: '',

    // Rules
    rulesSubtab: 'conj',

    // Listening + Local Download & Source Switch
    listenSubtab: 'textbook',
    listenLesson: 1,
    listenTrackIdx: 0,
    listenSource: 'online', // 'online' | 'local' | 'custom'
    listenCustomUrl: '',
    listenCustomName: '',
    listenAudioError: false,
    listenRate: 1.0,
    listenLoop: false,
    listenHideJp: false,
    listenHideZh: false,
    listenShowKana: true,
    listenHighlight: true,
    activeN3PassageId: (N3_PACK.passages[0] && N3_PACK.passages[0].id) || null,
    activePodcastId: (N3_PACK.podcasts[0] && N3_PACK.podcasts[0].id) || null,

    // Lessons (Multi-select POS)
    activeLesson: 1,
    lessonSearch: '',
    lessonPosSelected: [],
    lessonOnlyStarred: false,
    collapsedVerbIds: {},        // verbs default to expanded 5-form view; click to collapse

    // Quiz
    quizScope: 'all',
    quizType: 'jp2zh',
    quizCount: 15,
    quizSession: null,

    // Review & Error Words Center (Multi-Modal + Daily History Logs!)
    reviewSubtab: 'session',        // 'session' | 'browse' | 'logs'
    reviewCarryMode: 'batch_table', // default to same verb-table layout as 「动词变形」!
    reviewBrowseFilter: 'err',      // 'err' | 'due' | 'learning' | 'mastered' | 'untouched'
    reviewSearch: '',
    reviewQueueMode: 'due',         // 'due' | 'err' | 'learning'
    reviewQueue: [],
    reviewIndex: 0,
    reviewFlipped: false,
    reviewSessionDone: 0,
    reviewBatchCols: { zh: true, group: false, dict: false, masu: false, te: false, nai: false, ta: false },
    reviewBatchPosMode: 'all',      // 'all' | 'verbs' | 'nonverbs' (shown when mixed)
    reviewBatchRevealed: {},        // key: `${id}:${col}` -> true
    reviewBatchMarked: {},          // key: `${id}:${col}` -> true (red highlight!)
    reviewBatchTouched: {},         // wordId -> true (ONLY words interacted with in batch review!)
    reviewBatchDotClicked: {},      // wordId -> true (avoid double-counting manual dot click on pass)
    batchSelectedIds: {},           // wordId -> true (checkbox multi-select for batch management)
    batchManageScope: 'verbs_all',  // quick scope clear dropdown in Review Browse
    logOnlyErrors: false,           // filter in daily logs view
    customDictIds: null,            // optional word IDs when dictating a specific daily log's wrong words

    // Modals
    showSettings: false,
    showDownloadCenter: false,
    cacheCount: null,        // live browser CacheStorage audio count
    cacheProgress: null,     // { label, done, total, fetched, skipped, failed }
    showGlobalSearch: false,
    globalSearchQuery: '',
    detailWord: null,
    toastTimer: null,
    fallbackNoticed: false,
    localMissNoticed: false,
  };

  // ---------- Helpers ----------

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function getRecord(id) {
    const raw = state.progress[id];
    if (!raw) return { err: 0, gold: 0, touched: false, lv: 0, due: 0, reviews: 0, star: false };
    // Migrate legacy records cleanly if err/gold/touched are missing
    const hasNew = typeof raw.err === 'number' && typeof raw.gold === 'number' && typeof raw.touched === 'boolean';
    if (hasNew) return raw;
    const lv = raw.lv || 0;
    const touched = lv > 0 || (raw.reviews || 0) > 0;
    const err = lv === 1 ? 1 : 0;
    const gold = lv === 3 ? 4 : (lv === 2 ? 1 : 0);
    return {
      err,
      gold,
      touched,
      lv,
      due: raw.due || 0,
      reviews: raw.reviews || 0,
      star: !!raw.star,
    };
  }

  function computeEbbinghaus(err, gold) {
    const DAY = 24 * 60 * 60 * 1000;
    // 上班族友好曲线：最低间隔为 1 天（错词明天统一过一遍，按灰点数从高到低排序）
    if (err >= 1) return { ms: 1 * DAY, label: '1 天后' };
    if (gold === 0) return { ms: 1 * DAY, label: '1 天后' };
    if (gold === 1) return { ms: 2 * DAY, label: '2 天后' };
    if (gold === 2) return { ms: 4 * DAY, label: '4 天后' };
    if (gold === 3) return { ms: 7 * DAY, label: '7 天后' };
    return { ms: 30 * DAY, label: '30 天后抽查' };
  }

  function syncLvFromDots(rec) {
    if (!rec.touched) return 0;
    if (rec.err > 0) return 1;
    if (rec.gold >= 4) return 3;
    return 2;
  }

  function addErrorDot(id) {
    if (!id) return null;
    const rec = Object.assign({}, getRecord(id));
    const wasMax = rec.err >= 4;
    rec.touched = true;
    rec.gold = 0;
    rec.err = Math.min(4, rec.err + 1);
    rec.reviews = (rec.reviews || 0) + 1;
    rec.lv = syncLvFromDots(rec);
    const eb = computeEbbinghaus(rec.err, rec.gold);
    rec.due = Date.now() + eb.ms;
    rec.updatedAt = Date.now();
    state.progress[id] = rec;
    saveProgress(state.progress);
    return { rec, eb, wasMax };
  }

  function passReview(id) {
    if (!id) return null;
    const rec = Object.assign({}, getRecord(id));
    rec.touched = true;
    rec.reviews = (rec.reviews || 0) + 1;
    let event = 'add_gold';
    if (rec.err > 0) {
      rec.err = rec.err - 1;
      event = rec.err === 0 ? 'cleared_all_err' : 'clear_err';
    } else {
      rec.gold = Math.min(4, rec.gold + 1);
      event = rec.gold >= 4 ? 'mastered' : 'add_gold';
    }
    rec.lv = syncLvFromDots(rec);
    const eb = computeEbbinghaus(rec.err, rec.gold);
    rec.due = Date.now() + eb.ms;
    rec.updatedAt = Date.now();
    state.progress[id] = rec;
    saveProgress(state.progress);
    return { rec, eb, event };
  }

  function markFuzzy(id) {
    if (!id) return null;
    const rec = Object.assign({}, getRecord(id));
    rec.touched = true;
    rec.reviews = (rec.reviews || 0) + 1;
    rec.lv = syncLvFromDots(rec);
    rec.due = Date.now() + 24 * 3600 * 1000; // 1 day minimum threshold
    rec.updatedAt = Date.now();
    state.progress[id] = rec;
    saveProgress(state.progress);
    return { rec };
  }

  function resetWordMemory(id) {
    if (!id) return;
    const rec = Object.assign({}, getRecord(id));
    rec.err = 0;
    rec.gold = 0;
    rec.touched = false;
    rec.lv = 0;
    rec.due = 0;
    rec.updatedAt = Date.now();
    state.progress[id] = rec;
    saveProgress(state.progress);
  }

  function setMastery(id, lv) {
    if (!id) return;
    if (lv === 0) { resetWordMemory(id); return; }
    if (lv === 1) { addErrorDot(id); return; }
    if (lv === 2) { markFuzzy(id); return; }
    if (lv === 3) { passReview(id); return; }
  }

  function formatDueText(rec) {
    if (!rec.touched) return { text: '还没背', cls: 'is-later' };
    const now = Date.now();
    if (rec.err === 0 && rec.gold >= 4) {
      return rec.due && rec.due <= now
        ? { text: '已记牢 · 可抽查', cls: 'is-mastered' }
        : { text: '已记牢 (4黄点)', cls: 'is-mastered' };
    }
    if (!rec.due || rec.due <= now) return { text: '已到期 · 应复习', cls: 'is-due' };
    const diff = rec.due - now;
    const mins = Math.round(diff / 60000);
    if (mins < 60) return { text: `${Math.max(1, mins)} 分钟后复习`, cls: 'is-later' };
    const hrs = Math.round(diff / 3600000);
    if (hrs < 24) return { text: `${hrs} 小时后复习`, cls: 'is-later' };
    const days = Math.round(diff / 86400000);
    return { text: `${days} 天后复习`, cls: 'is-later' };
  }

  function renderDotWidget(id, opts) {
    const o = opts || {};
    const rec = getRecord(id);
    const isErr = rec.err > 0;
    const isMastered = !isErr && rec.gold >= 4;
    const isGold = !isErr && rec.gold > 0 && rec.gold < 4;
    const stateCls = isErr ? 'state-err' : isMastered ? 'state-mastered' : isGold ? 'state-gold' : '';
    const sizeCls = o.large ? 'dot-widget-lg' : '';

    let dotsHtml = '';
    for (let i = 0; i < 4; i++) {
      let cls = 'dot-slot';
      if (isErr && i < rec.err) cls += ' dot-err';
      else if (!isErr && i < rec.gold) cls += ' dot-gold';
      dotsHtml += `<span class="${cls}"></span>`;
    }

    let tagText = '未背';
    if (isErr) tagText = `错${rec.err}`;
    else if (isMastered) tagText = '记牢';
    else if (isGold) tagText = `牢${rec.gold}`;
    else if (rec.touched) tagText = '巩固';

    const tip = isErr
      ? `错误点 ${rec.err}/4（左键 +1 错误点｜PC右键或手机长按重置）`
      : isMastered
      ? '已集满 4 个小黄点（记牢）｜左键记错 +1｜PC右键或手机长按重置'
      : isGold
      ? `记牢点 ${rec.gold}/4（左键记错 +1｜PC右键或手机长按重置）`
      : rec.touched
      ? '已清零错误点，下次复习记牢点 +1（左键 +1｜PC右键或手机长按重置）'
      : '还没背（左键点 +1 错误点｜PC右键或手机长按重置）';

    return `<button class="dot-widget ${stateCls} ${sizeCls}" type="button" data-dot-word="${esc(id)}" title="${esc(tip)}">
      ${dotsHtml}
      ${o.showTag !== false ? `<span class="dot-tag mono">${tagText}</span>` : ''}
    </button>`;
  }

  const COL_LABELS = {
    zh: '中文释义', group: '动词分类', dict: '原形', masu: 'ます形', te: 'て形', nai: 'ない形', ta: 'た形',
    jp: '日文原词', kana: '假名读音', conj: '动词变形', audio: '听写拼写',
  };

  function formatDotSummary(err, gold, touched) {
    if (err > 0) return `错${err}(灰)`;
    if (gold >= 4) return '记牢(4黄)';
    if (gold > 0) return `牢${gold}(黄)`;
    return touched ? '巩固(0灰)' : '未背';
  }

  function recordDailyPass({ modeLabel, scopeLabel, words, redCellsMap, explicitWrongIds, manualDotIds, applyCurve }) {
    if (!words || !words.length) return null;
    const now = new Date();
    const pad2 = n => String(n).padStart(2, '0');
    const dateKey = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
    const dateLabel = `${now.getMonth() + 1}月${now.getDate()}日 ${pad2(now.getHours())}:${pad2(now.getMinutes())}`;

    const wrongSet = new Set(explicitWrongIds || []);
    const manualDotSet = new Set(manualDotIds || []);
    const items = [];
    let errorWordCount = 0;

    for (const w of words) {
      const before = Object.assign({}, getRecord(w.id));
      const wrongForms = [];
      if (redCellsMap) {
        for (const key of Object.keys(redCellsMap)) {
          if (redCellsMap[key] && key.startsWith(w.id + ':')) {
            const col = key.slice(w.id.length + 1);
            wrongForms.push(COL_LABELS[col] || col);
          }
        }
      }
      const hadManualDot = manualDotSet.has(w.id);
      const hadError = wrongForms.length > 0 || wrongSet.has(w.id) || (hadManualDot && before.err > 0);
      if (applyCurve) {
        if (wrongForms.length > 0 || wrongSet.has(w.id)) addErrorDot(w.id);
        else if (!hadManualDot) passReview(w.id);
      }
      const after = getRecord(w.id);
      if (hadError || after.err > 0) errorWordCount++;
      items.push({
        id: w.id,
        display: w.display,
        kana: w.kana || '',
        zh: w.zh || '',
        wrongForms,
        errBefore: before.err,
        goldBefore: before.gold,
        touchedBefore: before.touched,
        dueBefore: before.due || 0,
        errAfter: after.err,
        goldAfter: after.gold,
        touchedAfter: after.touched,
        hadError,
      });
    }

    const logEntry = {
      id: 'log-' + Date.now(),
      dateKey,
      dateLabel,
      mode: modeLabel,
      scopeLabel,
      total: items.length,
      errorWordCount,
      appliedCurve: !!applyCurve,
      items,
    };
    state.dailyLogs = [logEntry, ...state.dailyLogs].slice(0, 120);
    saveDailyLogs(state.dailyLogs);
    return logEntry;
  }

  function undoDailyLog(logId) {
    const log = state.dailyLogs.find(x => x.id === logId);
    if (!log) return null;
    const nowTs = Date.now();
    for (const it of (log.items || [])) {
      if (!it || !it.id) continue;
      const rec = Object.assign({}, getRecord(it.id));
      rec.err = typeof it.errBefore === 'number' ? it.errBefore : 0;
      rec.gold = typeof it.goldBefore === 'number' ? it.goldBefore : 0;
      rec.touched = !!it.touchedBefore;
      rec.lv = syncLvFromDots(rec);
      if (!rec.touched) {
        rec.due = 0;
      } else if (typeof it.dueBefore === 'number') {
        rec.due = it.dueBefore;
      } else {
        rec.due = nowTs + computeEbbinghaus(rec.err, rec.gold).ms;
      }
      rec.updatedAt = nowTs;
      state.progress[it.id] = rec;
    }
    state.syncMeta.deletedLogIds[logId] = nowTs;
    saveSyncMeta(state.syncMeta);
    saveProgress(state.progress);
    state.dailyLogs = state.dailyLogs.filter(x => x.id !== logId);
    saveDailyLogs(state.dailyLogs);
    return log;
  }

  function getBatchManageWords(scope) {
    if (scope === 'all_plus_extra') return ALL_WORDS.slice();
    if (scope === 'verbs_all') return ALL_WORDS.filter(w => !!w.verbGroup);
    if (scope === 'verbs') return VOCAB.filter(w => !!w.verbGroup);
    if (scope === 'err_words') return ALL_WORDS.filter(w => getRecord(w.id).err > 0);
    if (scope === 'learning') return ALL_WORDS.filter(w => { const r = getRecord(w.id); return r.touched && r.err === 0 && r.gold < 4; });
    if (scope === 'mastered') return ALL_WORDS.filter(w => { const r = getRecord(w.id); return r.touched && r.err === 0 && r.gold >= 4; });
    if (scope === 'touched_all') return ALL_WORDS.filter(w => getRecord(w.id).touched);
    if (scope === 'extra_all') return EXTRA_WORDS.slice();
    if (scope && scope.startsWith('lesson:')) return VOCAB.filter(w => w.lesson === parseInt(scope.slice(7), 10));
    if (scope && scope.startsWith('topic:')) return VOCAB.filter(w => w.topic === scope.slice(6));
    return [];
  }

  function batchApplyDotAction(ids, action) {
    if (!ids || !ids.length) return 0;
    const now = Date.now();
    let count = 0;
    for (const id of ids) {
      if (!id || !VOCAB_BY_ID[id]) continue;
      const rec = Object.assign({}, getRecord(id));
      if (action === 'reset') {
        rec.err = 0; rec.gold = 0; rec.touched = false; rec.lv = 0; rec.due = 0;
      } else if (action === 'clear_err') {
        if (rec.err > 0) {
          rec.err = 0;
          rec.touched = true;
          rec.lv = syncLvFromDots(rec);
          rec.due = now + computeEbbinghaus(0, rec.gold).ms;
        }
      } else if (action === 'master') {
        rec.err = 0; rec.gold = 4; rec.touched = true; rec.lv = 3;
        rec.due = now + computeEbbinghaus(0, 4).ms;
      } else if (action === 'add_err') {
        rec.err = Math.min(4, rec.err + 1);
        rec.gold = 0; rec.touched = true; rec.lv = 1;
        rec.due = now + computeEbbinghaus(rec.err, 0).ms;
      }
      rec.updatedAt = now;
      state.progress[id] = rec;
      count++;
    }
    saveProgress(state.progress);
    return count;
  }

  function getReviewBrowseList() {
    const now = Date.now();
    let list = ALL_WORDS.filter(w => {
      const r = getRecord(w.id);
      if (state.reviewBrowseFilter === 'err') return r.err > 0;
      if (state.reviewBrowseFilter === 'due') return r.touched && r.due && r.due <= now && !(r.err === 0 && r.gold >= 4);
      if (state.reviewBrowseFilter === 'learning') return r.touched && r.err === 0 && r.gold < 4;
      if (state.reviewBrowseFilter === 'mastered') return r.touched && r.err === 0 && r.gold >= 4;
      if (state.reviewBrowseFilter === 'untouched') return !r.touched;
      return true;
    });
    if (state.reviewBrowseFilter === 'err') list.sort((a, b) => getRecord(b.id).err - getRecord(a.id).err);
    else if (state.reviewBrowseFilter === 'due') list.sort((a, b) => (getRecord(a.id).due || 0) - (getRecord(b.id).due || 0));
    const q = state.reviewSearch.trim().toLowerCase();
    if (q) list = list.filter(w => (w.display || '').toLowerCase().includes(q) || (w.kana || '').toLowerCase().includes(q) || (w.zh || '').toLowerCase().includes(q));
    return list;
  }

  function toggleStar(id) {
    if (!id) return;
    const rec = Object.assign({}, getRecord(id));
    rec.star = !rec.star;
    rec.updatedAt = Date.now();
    state.progress[id] = rec;
    saveProgress(state.progress);
  }

  function showToast(msg) {
    let el = document.getElementById('app-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'app-toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2800);
  }

  function speakText(text, btnEl, onEnded, wordId) {
    if (!window.MinnaAudio) { if (onEnded) onEnded(); return; }
    window.MinnaAudio.speak(text, btnEl, () => {
      if (!state.fallbackNoticed) {
        state.fallbackNoticed = true;
        showToast('在线发音暂不可用，已自动切换为系统离线语音');
      }
    }, onEnded, wordId, () => {
      if (!state.localMissNoticed) {
        state.localMissNoticed = true;
        showToast('本地 ./audio/words/ 单词包尚未下载，已自动回退在线；点顶栏「离线下载」可一键下载');
      }
    });
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function verbGroupBadge(g) {
    if (g === 1) return '<span class="badge badge-g1">一类 · 五段</span>';
    if (g === 2) return '<span class="badge badge-g2">二类 · 一段</span>';
    if (g === 3) return '<span class="badge badge-g3">三类 · 变格</span>';
    return '';
  }

  function masteryBadge(lv) {
    if (lv === 3) return { cls: 'lv3', text: '熟', title: '已掌握（点击切换）' };
    if (lv === 2) return { cls: 'lv2', text: '模', title: '模糊（点击切换）' };
    if (lv === 1) return { cls: 'lv1', text: '生', title: '不认识（点击切换）' };
    return { cls: '', text: '新', title: '未学（点击标记）' };
  }

  function computeStats() {
    const now = Date.now();
    let mastered = 0, due = 0, starred = 0, verbTotal = 0, verbMastered = 0, extraMastered = 0;
    let errCount = 0, learningCount = 0, untouchedCount = 0, allMastered = 0;
    for (const w of VOCAB) {
      const r = getRecord(w.id);
      if (!r.touched) untouchedCount++;
      else if (r.err > 0) errCount++;
      else if (r.gold >= 4) { mastered++; allMastered++; }
      else learningCount++;
      if (r.touched && r.due && r.due <= now && !(r.err === 0 && r.gold >= 4)) due++;
      if (r.star) starred++;
      if (w.verbGroup) { verbTotal++; if (r.err === 0 && r.gold >= 4) verbMastered++; }
    }
    for (const w of EXTRA_WORDS) {
      const r = getRecord(w.id);
      if (!r.touched) untouchedCount++;
      else if (r.err > 0) errCount++;
      else if (r.gold >= 4) { extraMastered++; allMastered++; }
      else learningCount++;
      if (r.touched && r.due && r.due <= now && !(r.err === 0 && r.gold >= 4)) due++;
      if (r.star) starred++;
    }
    return {
      total: VOCAB.length,
      grandTotal: ALL_WORDS.length,
      mastered,
      allMastered,
      due,
      errCount,
      learningCount,
      untouchedCount,
      starred,
      verbTotal,
      verbMastered,
      extraTotal: EXTRA_WORDS.length,
      extraMastered,
    };
  }

  function getWordsByScope(scope) {
    const now = Date.now();
    if (scope === 'all') return VOCAB.slice();
    if (scope === 'all_plus_extra') return ALL_WORDS.slice();
    if (scope === 'extra_all') return EXTRA_WORDS.slice();
    if (scope === 'err_words') return ALL_WORDS.filter(w => getRecord(w.id).err > 0);
    if (scope === 'untouched') return ALL_WORDS.filter(w => !getRecord(w.id).touched);
    if (scope === 'unmastered') return ALL_WORDS.filter(w => !(getRecord(w.id).err === 0 && getRecord(w.id).gold >= 4));
    if (scope === 'due') {
      const d = ALL_WORDS.filter(w => { const r = getRecord(w.id); return r.touched && r.due && r.due <= now && !(r.err === 0 && r.gold >= 4); });
      return d.length ? d : ALL_WORDS.filter(w => getRecord(w.id).err > 0);
    }
    if (scope === 'starred') return ALL_WORDS.filter(w => getRecord(w.id).star);
    if (scope === 'verbs') return VOCAB.filter(w => !!w.verbGroup);
    if (scope === 'verbs_all') return ALL_WORDS.filter(w => !!w.verbGroup);
    if (scope.startsWith('topic:')) return VOCAB.filter(w => w.topic === scope.slice(6));
    if (scope.startsWith('scenario:')) return EXTRA_WORDS.filter(w => w.scenario === scope.slice(9));
    if (scope.startsWith('lesson:')) return VOCAB.filter(w => w.lesson === parseInt(scope.slice(7), 10));
    return VOCAB.slice();
  }

  function buildStudyQueue(scope, doShuffle) {
    let list = getWordsByScope(scope);
    if (!list.length) {
      state.studyQueue = []; state.studyIndex = 0; state.studyFlipped = false; return;
    }
    if (doShuffle) list = shuffle(list);
    else {
      list.sort((a, b) => {
        const la = getRecord(a.id).lv, lb = getRecord(b.id).lv;
        if (la !== lb) return la - lb;
        return (a.lesson || 99) - (b.lesson || 99);
      });
    }
    state.studyQueue = list;
    state.studyIndex = 0;
    state.studyFlipped = false;
    state.studySessionDone = 0;
  }

  function startStudyScope(scope, doShuffle) {
    clearDictTimers();
    state.studyScope = scope;
    state.view = 'study';
    buildStudyQueue(scope, !!doShuffle);
    render();
    autoSpeakCurrentCard();
  }

  function autoSpeakCurrentCard() {
    if (state.view !== 'study') return;
    const w = state.studyQueue[state.studyIndex];
    if (!w) return;
    // Preload next 3 cards in background for instant 0ms playback!
    if (window.MinnaAudio && window.MinnaAudio.preload) {
      window.MinnaAudio.preload(state.studyQueue.slice(state.studyIndex, state.studyIndex + 4));
    }
    const audioCfg = window.MinnaAudio.getSettings();
    if (!audioCfg.autoPlay) return;
    if (state.studyMode === 'zh2jp' && !state.studyFlipped) return;
    setTimeout(() => speakText(w.tts || w.kana, document.getElementById('flashcard-speak-btn'), null, w.id), 80);
  }

  // ---------- Partials ----------

  function renderConjStrip(w) {
    if (!w.forms) return '';
    return `<div class="conj-strip">
      ${VERB_FORM_META.map(m => {
        const f = w.forms[m.key];
        if (!f) return '';
        const ttsVal = (f.kana || f.text).replace(/\s+/g, '');
        return `<button class="conj-cell" type="button" data-speak="${esc(ttsVal)}" ${w.id ? `data-speak-id="${esc(w.id + '_' + m.key)}"` : ''} title="点击朗读 ${esc(m.label)}">
          <span class="conj-label"><span>${esc(m.label)}</span><span style="opacity:.6">▶</span></span>
          <span class="conj-form jp">${esc(f.text)}</span>
          <span class="conj-kana jp">${esc(f.kana)}</span>
        </button>`;
      }).join('')}
    </div>`;
  }

  function renderStandardVerbTable(words) {
    return `<div class="verb-table-wrap">
      <table class="verb-table">
        <thead>
          <tr>
            <th style="width:44px">听</th>
            <th>中文释义 / 来源</th>
            <th>分类</th>
            <th>原形 (辞书形)</th>
            <th>ます形</th>
            <th>て形</th>
            <th>ない形</th>
            <th>た形</th>
            <th style="width:128px">错误/记牢</th>
          </tr>
        </thead>
        <tbody>
          ${words.map(w => {
            const rec = getRecord(w.id);
            return `<tr>
              <td><button class="speak-btn sm" type="button" data-speak="${esc(w.forms.masu.kana)}" data-speak-id="${esc(w.id)}" title="听ます形发音">${ICONS.speaker}</button></td>
              <td>
                <button class="cell-clickable" type="button" data-word-detail="${esc(w.id)}" title="查看词条详情">
                  <span style="font-weight:600">${esc(w.zh)}</span>
                  <span style="font-size:11px;color:var(--ink-muted)" class="mono">${w.lesson ? 'L' + String(w.lesson).padStart(2, '0') : '情景拓展'}</span>
                </button>
              </td>
              <td>${verbGroupBadge(w.verbGroup)}</td>
              ${VERB_FORM_META.map(m => {
                const f = w.forms[m.key];
                const ttsVal = (f.kana || f.text).replace(/\s+/g, '');
                return `<td>
                  <button class="verb-cell-btn" type="button" data-speak="${esc(ttsVal)}" data-speak-id="${esc(w.id + '_' + m.key)}" title="点击朗读 ${esc(m.label)}">
                    <span class="verb-cell-main jp">${esc(f.text)}</span>
                    <span class="verb-cell-kana jp">${esc(f.kana)}</span>
                  </button>
                </td>`;
              }).join('')}
              <td>
                <div style="display:flex;align-items:center;gap:4px">
                  <button class="star-btn ${rec.star ? 'starred' : ''}" type="button" data-star="${esc(w.id)}" title="${rec.star ? '取消收藏' : '加入收藏'}">${rec.star ? ICONS.starFill : ICONS.star}</button>
                  ${renderDotWidget(w.id, { showTag: false })}
                </div>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
  }

  function renderWordRow(w, alwaysShowConj, showDuePill, withCheckbox) {
    const rec = getRecord(w.id);
    const isExpanded = alwaysShowConj || (!!w.forms && !state.collapsedVerbIds[w.id]);
    const hasKanjiDiff = w.kanji && w.kanji !== w.kana;
    const tagBadge = w.lesson
      ? `<span class="badge badge-neutral mono">L${String(w.lesson).padStart(2, '0')}</span>`
      : `<span class="badge badge-amber">情景拓展</span>`;
    const dueInfo = showDuePill ? formatDueText(rec) : null;
    const checked = withCheckbox && !!state.batchSelectedIds[w.id];

    return `<div class="word-row" data-word-id="${esc(w.id)}" style="${checked ? 'border-color:var(--brand);background:var(--brand-soft)' : ''}">
      <div class="word-row-main">
        <div style="display:flex;align-items:center;gap:6px">
          ${withCheckbox ? `<input type="checkbox" data-batch-check="${esc(w.id)}" ${checked ? 'checked' : ''} aria-label="选中 ${esc(w.display)}" style="width:16px;height:16px;cursor:pointer;accent-color:var(--brand)">` : ''}
          <button class="speak-btn" type="button" data-speak="${esc(w.tts || w.kana)}" data-speak-id="${esc(w.id)}" title="点击发音">${ICONS.speaker}</button>
        </div>
        <div>
          <div class="word-jp-main jp">${esc(w.display)}</div>
          ${hasKanjiDiff ? `<div class="word-kana-sub jp">${esc(w.kana)}</div>` : (w.romaji ? `<div class="word-kana-sub">${esc(w.romaji)}</div>` : '')}
        </div>
        <div>
          <div class="word-zh-main">${esc(w.zh)}</div>
          ${w.note ? `<div class="word-note-sub">${esc(w.note)}</div>` : ''}
        </div>
        <div class="word-meta">
          ${w.verbGroup ? verbGroupBadge(w.verbGroup) : `<span class="badge badge-neutral">${esc(w.pos)}</span>`}
          ${tagBadge}
          ${dueInfo ? `<span class="due-pill ${dueInfo.cls}">${esc(dueInfo.text)}</span>` : ''}
          ${w.forms && !alwaysShowConj ? `<button class="btn btn-sm" type="button" data-toggle-conj="${esc(w.id)}">${isExpanded ? '收起变形' : '5态变形'}</button>` : ''}
        </div>
        <div class="word-actions">
          <button class="star-btn ${rec.star ? 'starred' : ''}" type="button" data-star="${esc(w.id)}" title="${rec.star ? '取消收藏' : '加入收藏'}">${rec.star ? ICONS.starFill : ICONS.star}</button>
          ${renderDotWidget(w.id)}
        </div>
      </div>
      ${w.forms && isExpanded ? renderConjStrip(w) : ''}
    </div>`;
  }

  function renderScopeOptions(selected) {
    const opts = [
      { v: 'all', label: `大家的日本语全书 (${VOCAB.length})` },
      { v: 'all_plus_extra', label: `全书 + 实用情景拓展 (${ALL_WORDS.length})` },
      { v: 'err_words', label: '错词（带小灰点）' },
      { v: 'due', label: '记忆曲线到期应复习' },
      { v: 'untouched', label: '还没背（未交互词）' },
      { v: 'unmastered', label: '未记牢（不足 4 黄点）' },
      { v: 'starred', label: '已收藏词' },
      { v: 'verbs', label: '课本全部动词' },
      { v: 'verbs_all', label: '全部动词（含情景拓展）' },
      { v: 'extra_all', label: `全部实用情景拓展词 (${EXTRA_WORDS.length})` },
    ];
    let html = opts.map(o => `<option value="${o.v}" ${selected === o.v ? 'selected' : ''}>${esc(o.label)}</option>`).join('');
    html += '<optgroup label="实用情景拓展（生活/出行/职场）">';
    for (const s of EXTRA_SCENARIOS) {
      const val = 'scenario:' + s.id;
      html += `<option value="${val}" ${selected === val ? 'selected' : ''}>${s.code} ${esc(s.name)} (${(s.words || []).length})</option>`;
    }
    html += '</optgroup><optgroup label="按专题（大家的日本语）">';
    for (const t of TOPICS) {
      const val = 'topic:' + t.id;
      const cnt = VOCAB.filter(w => w.topic === t.id).length;
      html += `<option value="${val}" ${selected === val ? 'selected' : ''}>${t.code} ${esc(t.name)} (${cnt})</option>`;
    }
    html += '</optgroup><optgroup label="按课次 (L01–L25)">';
    for (let i = 1; i <= 25; i++) {
      const val = 'lesson:' + i;
      const cnt = VOCAB.filter(w => w.lesson === i).length;
      html += `<option value="${val}" ${selected === val ? 'selected' : ''}>第 ${i} 课 (${cnt})</option>`;
    }
    html += '</optgroup>';
    return html;
  }

  // ---------- View 1: Topics + Practical Scenarios ----------

  function renderTopicsView() {
    if (state.activeTopicId && TOPIC_MAP[state.activeTopicId]) {
      return renderTopicDetail(TOPIC_MAP[state.activeTopicId]);
    }
    if (state.activeScenarioId && EXTRA_SCENARIO_MAP[state.activeScenarioId]) {
      return renderScenarioDetail(EXTRA_SCENARIO_MAP[state.activeScenarioId]);
    }
    const stats = computeStats();
    const pct = stats.total ? Math.round((stats.mastered / stats.total) * 100) : 0;
    const vPct = stats.verbTotal ? Math.round((stats.verbMastered / stats.verbTotal) * 100) : 0;

    return `
      <section class="stats-strip">
        <div class="stat-card">
          <div class="stat-label">初级1核心词库</div>
          <div class="stat-value mono">${stats.mastered}<span class="stat-unit">/ ${stats.total} 已掌握 (${pct}%)</span></div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="stat-card">
          <div class="stat-label">核心动词掌握</div>
          <div class="stat-value mono">${stats.verbMastered}<span class="stat-unit">/ ${stats.verbTotal} 动词 (${vPct}%)</span></div>
          <div class="progress-bar"><div class="progress-fill" style="width:${vPct}%"></div></div>
        </div>
        <div class="stat-card">
          <div class="stat-label">情景拓展词库</div>
          <div class="stat-value mono">${stats.extraMastered}<span class="stat-unit">/ ${stats.extraTotal} 生活词</span></div>
          <div style="margin-top:8px"><button class="btn btn-sm" type="button" data-start-dict="extra_all">听写情景拓展</button></div>
        </div>
        <div class="stat-card">
          <div class="stat-label">错词 & 到期复习</div>
          <div class="stat-value mono">${stats.due}<span class="stat-unit">到期 · ${stats.errCount} 错词</span></div>
          <div style="margin-top:8px"><button class="btn btn-sm btn-primary" type="button" data-nav="review">进入复习与错词</button></div>
        </div>
      </section>

      <div class="section-head">
        <div>
          <div class="section-kicker">MINNA NO NIHONGO I · 12 TOPICS</div>
          <h1 class="section-title">《大家的日本语》12 大核心专题</h1>
          <p class="section-desc">按专题打包初级1核心语法、例句与单词；向下滑动还可进入「实用情景拓展词库」。</p>
        </div>
        <div class="chip-row">
          <button class="btn btn-primary" type="button" data-nav="listening">25课听力课文</button>
          <button class="btn" type="button" data-nav="dictation">开始听写练习</button>
          <button class="btn" type="button" data-nav="verbs">动词遮罩默写</button>
        </div>
      </div>

      <div class="topic-grid">
        ${TOPICS.map(t => {
          const words = VOCAB.filter(w => w.topic === t.id);
          const done = words.filter(w => getRecord(w.id).lv === 3).length;
          const vcnt = words.filter(w => !!w.verbGroup).length;
          const p = words.length ? Math.round((done / words.length) * 100) : 0;
          return `<button class="topic-card" type="button" data-open-topic="${esc(t.id)}">
            <div class="topic-card-top">
              <span class="topic-code mono">TOPIC ${t.code}</span>
              <span class="topic-count mono">${words.length} 词${vcnt ? ` · ${vcnt} 动词` : ''}</span>
            </div>
            <h2 class="topic-name">${esc(t.name)} <span class="topic-jp jp">${esc(t.jp)}</span></h2>
            <p class="topic-sub">${esc(t.subtitle)}</p>
            <div class="topic-footer">
              <div class="topic-mini-bar"><div style="width:${p}%"></div></div>
              <span class="mono">${done}/${words.length}</span>
            </div>
          </button>`;
        }).join('')}
      </div>

      ${EXTRA_SCENARIOS.length ? `
        <div class="scenario-divider">
          <div class="section-head">
            <div>
              <div class="section-kicker">REAL-LIFE EXPANSION · ${EXTRA_WORDS.length} PRACTICAL WORDS</div>
              <h2 class="section-title">实用情景拓展词库（超越课本的真实日常）</h2>
              <p class="section-desc">补充《大家的日本语》未覆盖但日本旅行、生活、手机数码、职场聊天每天都会用到的高频情景词与动词变形。</p>
            </div>
            <div class="chip-row">
              <button class="btn btn-primary" type="button" data-start-dict="extra_all">听写全部情景词</button>
              <button class="btn" type="button" data-start-study="extra_all">闪卡模式</button>
            </div>
          </div>

          <div class="topic-grid">
            ${EXTRA_SCENARIOS.map(sc => {
              const words = sc.words || [];
              const done = words.filter(w => getRecord(w.id).lv === 3).length;
              const vcnt = words.filter(w => !!w.verbGroup).length;
              const p = words.length ? Math.round((done / words.length) * 100) : 0;
              return `<button class="topic-card" type="button" data-open-scenario="${esc(sc.id)}">
                <div class="topic-card-top">
                  <span class="badge badge-amber mono">${esc(sc.code)} 情景拓展</span>
                  <span class="topic-count mono">${words.length} 词${vcnt ? ` · ${vcnt} 动词` : ''}</span>
                </div>
                <h3 class="topic-name">${esc(sc.name)} <span class="topic-jp jp">${esc(sc.jp)}</span></h3>
                <p class="topic-sub">${esc(sc.subtitle)}</p>
                <div class="topic-footer">
                  <div class="topic-mini-bar"><div style="width:${p}%"></div></div>
                  <span class="mono">${done}/${words.length}</span>
                </div>
              </button>`;
            }).join('')}
          </div>
        </div>
      ` : ''}
    `;
  }

  function renderScenarioDetail(sc) {
    let words = (sc.words || []).map(w => Object.assign({ scenario: sc.id, extra: true }, w));
    const totalCount = words.length;
    const masteredCount = words.filter(w => getRecord(w.id).lv === 3).length;
    if (state.topicFilter === 'unmastered') words = words.filter(w => getRecord(w.id).lv < 3);
    else if (state.topicFilter === 'verbs') words = words.filter(w => !!w.verbGroup);
    else if (state.topicFilter === 'starred') words = words.filter(w => getRecord(w.id).star);

    const q = state.topicSearch.trim().toLowerCase();
    if (q) {
      words = words.filter(w =>
        (w.display || '').toLowerCase().includes(q) ||
        (w.kana || '').toLowerCase().includes(q) ||
        (w.zh || '').toLowerCase().includes(q)
      );
    }

    return `
      <button class="back-link" type="button" data-close-topic="1">${ICONS.back} 返回专题与情景总览</button>
      <div class="section-head">
        <div>
          <div class="section-kicker mono">REAL-LIFE SCENARIO ${esc(sc.code)}</div>
          <h1 class="section-title">${esc(sc.name)} <span class="jp" style="font-size:15px;font-weight:400;color:var(--ink-secondary);margin-left:6px">${esc(sc.jp)}</span></h1>
          <p class="section-desc">${esc(sc.subtitle)}</p>
        </div>
        <div class="chip-row">
          <button class="btn btn-primary" type="button" data-start-dict="scenario:${esc(sc.id)}">本场景听写 (${totalCount})</button>
          ${(sc.words || []).some(w => !!w.verbGroup) ? `<button class="btn" type="button" data-drill-scenario-verbs="${esc(sc.id)}">遮罩默写情景动词</button>` : ''}
          <button class="btn" type="button" data-start-quiz="scenario:${esc(sc.id)}">测验</button>
          <button class="btn" type="button" data-start-study="scenario:${esc(sc.id)}">闪卡</button>
        </div>
      </div>

      ${sc.phrases && sc.phrases.length ? `<section class="grammar-panel">
        <div class="grammar-panel-head">
          <div><span class="badge badge-amber">真实场景高频表达</span> <span style="font-size:13px;color:var(--ink-secondary);margin-left:8px">声音 + 情景跟读，点击高亮词查详情</span></div>
          <div class="chip-row">
            <button class="pos-chip ${state.listenHideJp ? 'active' : ''}" type="button" data-listen-toggle="hideJp">${state.listenHideJp ? '日文已遮罩' : '盲听遮罩'}</button>
            <button class="btn btn-sm btn-primary" type="button" data-seq-read="scenario_phrases">${ICONS.speaker} 连读全部情景句</button>
          </div>
        </div>
        <div class="script-list">
          ${sc.phrases.map((ph, idx) => `<div class="script-line" data-seq-line="scenario_phrases:${idx}">
            <button class="speak-btn sm" type="button" data-speak="${esc(ph.kana || ph.jp)}">${ICONS.speaker}</button>
            <div class="mono" style="font-size:12px;color:var(--ink-muted);padding-top:4px">${idx + 1}.</div>
            <div class="script-body">
              <div class="script-jp jp ${state.listenHideJp ? 'blind-hidden' : ''}" data-peek-toggle="1">${highlightJapaneseText(ph.jp, null, true)}</div>
              <div class="script-kana jp ${state.listenHideJp ? 'blind-hidden' : ''}" data-peek-toggle="1">${esc(ph.kana)}</div>
              <div class="script-zh">${esc(ph.zh)}</div>
            </div>
          </div>`).join('')}
        </div>
      </section>` : ''}

      <div class="toolbar">
        <div class="chip-row">
          <button class="chip ${state.topicFilter === 'all' ? 'active' : ''}" type="button" data-topic-filter="all">全部 (${totalCount})</button>
          <button class="chip ${state.topicFilter === 'unmastered' ? 'active' : ''}" type="button" data-topic-filter="unmastered">未掌握 (${totalCount - masteredCount})</button>
          <button class="chip ${state.topicFilter === 'verbs' ? 'active' : ''}" type="button" data-topic-filter="verbs">仅动词</button>
          <button class="chip ${state.topicFilter === 'starred' ? 'active' : ''}" type="button" data-topic-filter="starred">已收藏</button>
        </div>
        <input class="search-input" id="topic-search-input" type="search" placeholder="搜索场景词汇..." value="${esc(state.topicSearch)}">
      </div>

      ${words.length
        ? (words.every(w => !!w.forms) ? renderStandardVerbTable(words) : `<div class="word-list">${words.map(w => renderWordRow(w, false)).join('')}</div>`)
        : '<div class="empty-box">没有匹配的场景词汇</div>'}
    `;
  }

  function renderTopicDetail(topic) {
    let words = VOCAB.filter(w => w.topic === topic.id);
    const totalCount = words.length;
    const masteredCount = words.filter(w => getRecord(w.id).lv === 3).length;
    if (state.topicFilter === 'unmastered') words = words.filter(w => getRecord(w.id).lv < 3);
    else if (state.topicFilter === 'verbs') words = words.filter(w => !!w.verbGroup);
    else if (state.topicFilter === 'starred') words = words.filter(w => getRecord(w.id).star);

    const q = state.topicSearch.trim().toLowerCase();
    if (q) {
      words = words.filter(w =>
        (w.display || '').toLowerCase().includes(q) ||
        (w.kana || '').toLowerCase().includes(q) ||
        (w.romaji || '').toLowerCase().includes(q) ||
        (w.zh || '').toLowerCase().includes(q)
      );
    }

    return `
      <button class="back-link" type="button" data-close-topic="1">${ICONS.back} 返回全部专题</button>
      <div class="section-head">
        <div>
          <div class="section-kicker mono">TOPIC ${topic.code} · 关联课次 L${topic.lessons.join(', L')}</div>
          <h1 class="section-title">${esc(topic.name)} <span class="jp" style="font-size:15px;font-weight:400;color:var(--ink-secondary);margin-left:6px">${esc(topic.jp)}</span></h1>
          <p class="section-desc">${esc(topic.summary)}</p>
        </div>
        <div class="chip-row">
          <button class="btn btn-primary" type="button" data-start-dict="topic:${esc(topic.id)}">本专题听写 (${totalCount})</button>
          ${VOCAB.some(w => w.topic === topic.id && w.verbGroup) ? `<button class="btn" type="button" data-drill-topic-verbs="${esc(topic.id)}">遮罩默写本专题动词</button>` : ''}
          <button class="btn" type="button" data-start-quiz="topic:${esc(topic.id)}">测验</button>
          <button class="btn" type="button" data-start-study="topic:${esc(topic.id)}">闪卡</button>
        </div>
      </div>

      <section class="grammar-panel">
        <div class="grammar-panel-head">
          <div>
            <span class="badge badge-amber">本专题核心语法</span>
            <span style="font-size:13px;color:var(--ink-secondary);margin-left:8px">点击例句左侧按钮朗读，点击高亮词查看释义与变形</span>
          </div>
          <button class="btn btn-sm" type="button" data-toggle-grammar="1">${state.showGrammar ? '收起语法卡片' : '展开语法卡片'}</button>
        </div>
        ${state.showGrammar ? `<div class="grammar-grid">
          ${topic.grammar.map(g => `<div class="grammar-card">
            <h3 class="grammar-title">${esc(g.title)}</h3>
            <div class="grammar-pattern jp">${esc(g.pattern)}</div>
            <p class="grammar-explain">${esc(g.explain)}</p>
            <div class="grammar-examples">
              ${g.examples.map(ex => `<div class="example-row">
                <button class="speak-btn sm" type="button" data-speak="${esc(ex.kana || ex.jp)}" title="朗读例句">${ICONS.speaker}</button>
                <div>
                  <div class="example-jp jp">${highlightJapaneseText(ex.jp, null, true)}</div>
                  <div class="example-zh">${esc(ex.zh)}</div>
                </div>
              </div>`).join('')}
            </div>
          </div>`).join('')}
        </div>` : ''}
      </section>

      <div class="toolbar">
        <div class="chip-row">
          <button class="chip ${state.topicFilter === 'all' ? 'active' : ''}" type="button" data-topic-filter="all">全部 (${totalCount})</button>
          <button class="chip ${state.topicFilter === 'unmastered' ? 'active' : ''}" type="button" data-topic-filter="unmastered">未掌握 (${totalCount - masteredCount})</button>
          <button class="chip ${state.topicFilter === 'verbs' ? 'active' : ''}" type="button" data-topic-filter="verbs">仅动词</button>
          <button class="chip ${state.topicFilter === 'starred' ? 'active' : ''}" type="button" data-topic-filter="starred">已收藏</button>
        </div>
        <input class="search-input" id="topic-search-input" type="search" placeholder="在本专题内搜索日文 / 假名 / 中文..." value="${esc(state.topicSearch)}">
      </div>

      ${words.length
        ? (words.every(w => !!w.forms) ? renderStandardVerbTable(words) : `<div class="word-list">${words.map(w => renderWordRow(w, false)).join('')}</div>`)
        : '<div class="empty-box">当前筛选条件下没有匹配的单词</div>'}
    `;
  }

  // ---------- View 2: Flashcards ----------

  function renderStudyView() {
    if (!state.studyQueue.length && state.studySessionDone === 0) buildStudyQueue(state.studyScope, false);
    const w = state.studyQueue[state.studyIndex];
    const total = state.studyQueue.length;
    const progressPct = total ? Math.round((state.studyIndex / total) * 100) : 100;

    let cardHtml = '';
    if (!w) {
      cardHtml = `<div class="empty-box">
        <h3 style="margin:0 0 8px;color:var(--ink)">本组单词已全部刷完</h3>
        <p style="margin:0 0 18px">本次已完成 ${state.studySessionDone} 次记忆评分，可切换其它专题或打乱重新复习。</p>
        <div class="chip-row" style="justify-content:center">
          <button class="btn btn-primary" type="button" data-study-reset="1">重新打乱复习本组</button>
          <button class="btn" type="button" data-nav="topics">返回专题列表</button>
        </div>
      </div>`;
    } else {
      const rec = getRecord(w.id);
      const topicObj = w.topic && TOPIC_MAP[w.topic];
      const scObj = w.scenario && EXTRA_SCENARIO_MAP[w.scenario];
      const audioOnlyFront = state.studyMode === 'audio2zh' && !state.studyFlipped;
      const zhFront = state.studyMode === 'zh2jp' && !state.studyFlipped;
      const hasKanjiDiff = w.kanji && w.kanji !== w.kana;

      cardHtml = `<div class="flashcard">
        <div class="flashcard-top">
          <div class="chip-row">
            ${w.lesson ? `<span class="badge badge-neutral mono">L${String(w.lesson).padStart(2, '0')}</span>` : '<span class="badge badge-amber">情景拓展</span>'}
            ${topicObj ? `<span class="badge badge-amber">${esc(topicObj.name)}</span>` : (scObj ? `<span class="badge badge-amber">${esc(scObj.name)}</span>` : '')}
            ${w.verbGroup ? verbGroupBadge(w.verbGroup) : `<span class="badge badge-neutral">${esc(w.pos)}</span>`}
          </div>
          <div class="chip-row">
            ${renderDotWidget(w.id)}
            <span class="mono" style="font-size:12px;color:var(--ink-muted)">${state.studyIndex + 1} / ${total}</span>
            <button class="star-btn ${rec.star ? 'starred' : ''}" type="button" data-star="${esc(w.id)}" title="收藏 (S)">${rec.star ? ICONS.starFill : ICONS.star}</button>
          </div>
        </div>

        <div class="flashcard-center" data-flip-card="1">
          ${audioOnlyFront ? `
            <div class="flashcard-kana">听音辨词模式 · 点击卡片或按空格显示答案</div>
            <div style="margin:22px 0">
              <button class="btn btn-primary" id="flashcard-speak-btn" type="button" data-speak="${esc(w.tts || w.kana)}" style="height:46px;padding:0 24px">
                ${ICONS.speaker} 播放发音 (R)
              </button>
            </div>
          ` : zhFront ? `
            <div class="flashcard-kana">请回忆对应的日语说法与读音</div>
            <h2 class="flashcard-word">${esc(w.zh)}</h2>
            ${w.note ? `<div class="flashcard-romaji">${esc(w.note)}</div>` : ''}
          ` : `
            <div class="flashcard-kana jp">${state.studyShowKana && hasKanjiDiff ? esc(w.kana) : ''}</div>
            <h2 class="flashcard-word jp">${esc(w.display)}</h2>
            ${state.studyShowRomaji && w.romaji ? `<div class="flashcard-romaji">${esc(w.romaji)}</div>` : ''}
            <div class="flashcard-audio-row">
              <button class="btn btn-sm" id="flashcard-speak-btn" type="button" data-speak="${esc(w.tts || w.kana)}">
                ${ICONS.speaker} 发音 (R)
              </button>
              ${!state.studyFlipped ? '<span style="font-size:12px;color:var(--ink-muted)">点击卡片或按 Space 查看释义</span>' : ''}
            </div>
          `}
        </div>

        ${state.studyFlipped ? `
          <div class="flashcard-answer">
            ${zhFront ? `
              <div style="text-align:center;margin-bottom:12px">
                <div class="jp" style="font-size:30px;font-weight:600">${esc(w.display)}</div>
                ${hasKanjiDiff ? `<div class="jp" style="font-size:15px;color:var(--ink-secondary)">${esc(w.kana)}</div>` : ''}
                <div style="margin-top:8px">
                  <button class="btn btn-sm" id="flashcard-speak-btn" type="button" data-speak="${esc(w.tts || w.kana)}">${ICONS.speaker} 播放发音 (R)</button>
                </div>
              </div>
            ` : `
              <div class="flashcard-zh">${esc(w.zh)}</div>
              ${w.en ? `<div class="flashcard-en">${esc(w.en)}</div>` : ''}
              ${w.note ? `<div class="flashcard-note">${esc(w.note)}</div>` : ''}
            `}
            ${w.forms ? `
              <div style="margin-top:12px">
                <div style="font-size:12px;color:var(--ink-secondary);margin-bottom:6px;display:flex;justify-content:space-between">
                  <span>动词 5 态变形（点击任意形态听对应发音）</span>
                  <span>${verbGroupBadge(w.verbGroup)}</span>
                </div>
                ${renderConjStrip(w)}
              </div>
            ` : ''}
            <div class="rate-bar">
              <button class="rate-btn bad" type="button" data-rate="1">不认识 <span>按键 1 · 错误点 +1（1 天后复习）</span></button>
              <button class="rate-btn warn" type="button" data-rate="2">模糊 <span>按键 2 · 1 天后复习</span></button>
              <button class="rate-btn ok" type="button" data-rate="3">认识 <span>按键 3 · 消灰点 / 加小黄点</span></button>
            </div>
          </div>
        ` : `
          <div style="text-align:center;padding-top:10px">
            <button class="btn btn-primary" type="button" data-flip-card="1" style="min-width:180px">显示答案 (Space)</button>
          </div>
        `}
      </div>
      <div class="kbd-hint">
        <span><kbd>Space</kbd> 翻卡</span><span><kbd>R</kbd> 发音</span><span><kbd>1</kbd> 不认识</span><span><kbd>2</kbd> 模糊</span><span><kbd>3</kbd> 认识</span><span><kbd>S</kbd> 收藏</span>
      </div>`;
    }

    return `<div class="study-shell">
      <div class="study-controls">
        <div class="chip-row">
          <select class="select-input" id="study-scope-select">${renderScopeOptions(state.studyScope)}</select>
          <select class="select-input" id="study-mode-select">
            <option value="jp2zh" ${state.studyMode === 'jp2zh' ? 'selected' : ''}>看日文 → 想中文</option>
            <option value="audio2zh" ${state.studyMode === 'audio2zh' ? 'selected' : ''}>听发音 → 想词义</option>
            <option value="zh2jp" ${state.studyMode === 'zh2jp' ? 'selected' : ''}>看中文 → 想日文</option>
          </select>
        </div>
        <div class="chip-row">
          <button class="chip ${state.studyShowKana ? 'active' : ''}" type="button" data-toggle-kana="1">假名</button>
          <button class="chip ${state.studyShowRomaji ? 'active' : ''}" type="button" data-toggle-romaji="1">罗马音</button>
          <button class="btn btn-sm" type="button" data-study-shuffle="1">${ICONS.shuffle} 打乱</button>
        </div>
      </div>
      <div class="progress-bar" style="margin:0 0 16px"><div class="progress-fill" style="width:${progressPct}%"></div></div>
      ${cardHtml}
    </div>`;
  }

  // ---------- View 3: Dictation Paper & Auto-Play Engine (NEW!) ----------

  function saveCurrentDictationWork() {
    const ds = state.dictSession;
    if (!ds || ds.phase === 'done') return;
    if (state.dictPaperMode === 'canvas') {
      const canvas = document.getElementById('dict-canvas');
      if (canvas && currentStrokes.length > 0) {
        try { ds.drawings[ds.index] = canvas.toDataURL('image/png'); } catch {}
      }
    } else if (state.dictPaperMode === 'keyboard') {
      const inp = document.getElementById('dict-type-input');
      if (inp) ds.typed[ds.index] = inp.value;
    }
  }

  function updateDictStatusDOM(text) {
    const el = document.getElementById('dict-status-line');
    if (el) el.textContent = text;
  }

  function getFilteredDictationPool() {
    let pool = Array.isArray(state.customDictIds) && state.customDictIds.length
      ? state.customDictIds.map(id => VOCAB_BY_ID[id]).filter(Boolean)
      : getWordsByScope(state.dictScope);
    if (state.dictPosSelected.length > 0) {
      const sel = new Set(state.dictPosSelected);
      pool = pool.filter(w => sel.has(w.pos));
    }
    return pool;
  }

  function startDictationSession() {
    clearDictTimers();
    const pool = getFilteredDictationPool();
    if (!pool.length) {
      showToast('当前范围与词性组合下没有可听写的词条，请调整筛选');
      return;
    }
    const items = shuffle(pool).slice(0, state.dictCount === 999 ? pool.length : Math.min(state.dictCount, pool.length));
    currentStrokes = [];
    state.dictSession = {
      items,
      index: 0,
      phase: 'active', // active | done
      paused: false,
      peek: false,
      results: {},
      drawings: {},
      typed: {},
    };
    if (window.MinnaAudio && window.MinnaAudio.preload) {
      window.MinnaAudio.preload(items.slice(0, 4));
    }
    render();
    runDictationPlayback();
  }

  function runDictationPlayback() {
    clearDictTimers();
    const ds = state.dictSession;
    if (!ds || ds.phase !== 'active' || ds.paused) return;
    const item = ds.items[ds.index];
    if (!item) return;

    // Preload upcoming words in background so next question speaks instantly!
    if (window.MinnaAudio && window.MinnaAudio.preload) {
      window.MinnaAudio.preload(ds.items.slice(ds.index, ds.index + 4));
    }

    let rep = 1;
    const totalRep = state.dictRepeats;
    const ttsText = item.tts || item.kana || item.display;

    const playOne = () => {
      if (!state.dictSession || state.dictSession.phase !== 'active' || state.dictSession.paused) return;
      updateDictStatusDOM(`正在播报第 ${rep} / ${totalRep} 遍……请在下方稿纸或本子上写下单词`);
      speakText(ttsText, document.getElementById('dict-replay-btn'), () => {
        if (!state.dictSession || state.dictSession.phase !== 'active' || state.dictSession.paused) return;
        if (rep < totalRep) {
          rep++;
          dictRepeatTimer = setTimeout(playOne, 900);
        } else {
          startDictationWait();
        }
      }, item.id);
    };
    playOne();
  }

  function startDictationWait() {
    clearDictTimers();
    const ds = state.dictSession;
    if (!ds || ds.phase !== 'active' || ds.paused) return;
    if (state.dictInterval === 0) {
      updateDictStatusDOM('播报完成 · 写完后点击「下一题」或按 Enter 继续');
      return;
    }
    let left = state.dictInterval;
    updateDictStatusDOM(`书写时间 · ${left} 秒后自动播报下一题`);
    dictCountdownTimer = setInterval(() => {
      if (!state.dictSession || state.dictSession.phase !== 'active' || state.dictSession.paused) {
        clearDictTimers(); return;
      }
      left--;
      if (left <= 0) {
        clearDictTimers();
        advanceDictation(1);
      } else {
        updateDictStatusDOM(`书写时间 · ${left} 秒后自动播报下一题`);
      }
    }, 1000);
  }

  function advanceDictation(delta) {
    const ds = state.dictSession;
    if (!ds) return;
    clearDictTimers();
    saveCurrentDictationWork();
    const next = ds.index + delta;
    if (next < 0) return;
    if (next >= ds.items.length) {
      ds.phase = 'done';
      // Auto-grade keyboard answers if typed
      if (state.dictPaperMode === 'keyboard') {
        ds.items.forEach((w, idx) => {
          const t = (ds.typed[idx] || '').replace(/\s+/g, '');
          if (!t) return;
          const cleanDisp = (w.display || '').replace(/［[^］]*］/g, '').replace(/（[^）]*）/g, '').replace(/\s+/g, '');
          const cleanKana = (w.kana || '').replace(/［[^］]*］/g, '').replace(/（[^）]*）/g, '').replace(/\s+/g, '');
          if (t === cleanDisp || t === cleanKana) ds.results[idx] = true;
        });
      }
      render();
      return;
    }
    ds.index = next;
    ds.peek = false;
    currentStrokes = [];
    render();
    if (!ds.paused) runDictationPlayback();
  }

  function mountDictationCanvas() {
    const canvas = document.getElementById('dict-canvas');
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const inkColor = state.theme === 'dark' ? '#F0EDE6' : '#262522';

    const redraw = () => {
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const stroke of currentStrokes) {
        if (stroke.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(stroke[0][0], stroke[0][1]);
        for (let i = 1; i < stroke.length; i++) ctx.lineTo(stroke[i][0], stroke[i][1]);
        ctx.stroke();
      }
    };
    redraw();

    let drawing = false;
    let activeStroke = null;
    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };

    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      drawing = true;
      activeStroke = [getPos(e)];
      currentStrokes.push(activeStroke);
    };
    canvas.onpointermove = (e) => {
      if (!drawing || !activeStroke) return;
      const pt = getPos(e);
      const prev = activeStroke[activeStroke.length - 1];
      activeStroke.push(pt);
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(prev[0], prev[1]);
      ctx.lineTo(pt[0], pt[1]);
      ctx.stroke();
    };
    const endDraw = () => { drawing = false; activeStroke = null; };
    canvas.onpointerup = endDraw;
    canvas.onpointercancel = endDraw;
  }

  function renderDictationView() {
    const ds = state.dictSession;
    const audioCfg = window.MinnaAudio.getSettings();
    if (!ds) {
      const hasCustom = Array.isArray(state.customDictIds) && state.customDictIds.length > 0;
      const scopePool = hasCustom
        ? state.customDictIds.map(id => VOCAB_BY_ID[id]).filter(Boolean)
        : getWordsByScope(state.dictScope);
      const posCounts = {};
      for (const w of scopePool) posCounts[w.pos] = (posCounts[w.pos] || 0) + 1;
      const filteredPool = getFilteredDictationPool();

      return `<div class="dict-shell">
        <div class="quiz-card" style="max-width:none">
          <div class="section-kicker mono">AUDIO DICTATION STUDIO</div>
          <h1 class="section-title" style="margin-bottom:6px">日语听写练习（支持按词性多选 + 极速发音 + 原稿手写纸）</h1>
          <p class="section-desc" style="margin-bottom:18px">觉得在线语音有等待延迟？直接把下方发音源切为「系统本地语音 (0延迟)」或点右上角「离线下载」下载本地单词包即可秒播。</p>

          ${hasCustom ? `<div class="audio-offline-warn" style="margin:0 0 12px;background:var(--amber-bg);color:var(--amber)">
            <span>当前已载入专属错词/复习听写列表（共 ${scopePool.length} 词）</span>
            <button class="btn btn-sm" type="button" data-dict-clear-custom="1">切回自由选课听写</button>
          </div>` : ''}

          <div class="setting-row">
            <div><div class="setting-title">听写范围</div><div class="setting-desc">支持按课次、专题、动词或实用情景拓展词听写</div></div>
            <select class="select-input" id="dict-scope-select">${renderScopeOptions(state.dictScope)}</select>
          </div>

          <div style="padding:12px 0;border-bottom:1px solid var(--hairline)">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
              <div class="setting-title">按词性筛选听写（支持多选）</div>
              <span class="mono" style="font-size:12px;color:var(--ink-secondary)">当前匹配 ${filteredPool.length} 词</span>
            </div>
            <div class="chip-row">
              <button class="pos-chip ${state.dictPosSelected.length === 0 ? 'active' : ''}" type="button" data-dict-pos-clear="1">
                全部词性 <span class="pos-chip-cnt mono">${scopePool.length}</span>
              </button>
              ${ALL_POS.filter(p => posCounts[p] > 0).map(p => {
                const active = state.dictPosSelected.includes(p);
                return `<button class="pos-chip ${active ? 'active' : ''}" type="button" data-dict-pos-toggle="${esc(p)}">
                  ${active ? '✓ ' : ''}${esc(p)} <span class="pos-chip-cnt mono">${posCounts[p]}</span>
                </button>`;
              }).join('')}
            </div>
          </div>

          <div class="setting-row">
            <div><div class="setting-title">发音引擎 & 朗读语速</div><div class="setting-desc">本地语音/本地MP3 为 0 延迟秒响；在线有道已开启自动预加载</div></div>
            <div class="chip-row">
              <select class="select-input" id="quick-audio-engine">
                <option value="webspeech" ${audioCfg.engine === 'webspeech' ? 'selected' : ''}>系统本地语音（0延迟最流畅）</option>
                <option value="local_mp3" ${audioCfg.engine === 'local_mp3' ? 'selected' : ''}>本地离线单词MP3（0延迟标准音）</option>
                <option value="youdao" ${audioCfg.engine === 'youdao' ? 'selected' : ''}>有道在线发音（已开预加载）</option>
              </select>
              <select class="select-input" id="quick-audio-rate">
                ${[0.75, 1.0, 1.15, 1.35, 1.5].map(r => `<option value="${r}" ${audioCfg.rate === r ? 'selected' : ''}>${r}× 语速</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="setting-row">
            <div><div class="setting-title">本轮题量</div></div>
            <select class="select-input" id="dict-count-select">
              <option value="10" ${state.dictCount === 10 ? 'selected' : ''}>10 词</option>
              <option value="15" ${state.dictCount === 15 ? 'selected' : ''}>15 词</option>
              <option value="20" ${state.dictCount === 20 ? 'selected' : ''}>20 词</option>
              <option value="30" ${state.dictCount === 30 ? 'selected' : ''}>30 词</option>
              <option value="999" ${state.dictCount === 999 ? 'selected' : ''}>该筛选全部词 (${filteredPool.length})</option>
            </select>
          </div>
          <div class="setting-row">
            <div><div class="setting-title">书写载体</div><div class="setting-desc">选「电子原稿纸」可手写留存缩略图，结束时直接对照批改</div></div>
            <select class="select-input" id="dict-paper-select">
              <option value="canvas" ${state.dictPaperMode === 'canvas' ? 'selected' : ''}>电子原稿手写纸（鼠标 / 触控笔）</option>
              <option value="keyboard" ${state.dictPaperMode === 'keyboard' ? 'selected' : ''}>键盘输入假名/汉字（自动判分）</option>
              <option value="physical" ${state.dictPaperMode === 'physical' ? 'selected' : ''}>仅用身边真纸笔（极简报听写）</option>
            </select>
          </div>
          <div class="setting-row">
            <div><div class="setting-title">每题朗读遍数 & 书写间隔</div><div class="setting-desc">自动倒计时切题适合连贯在纸上默写</div></div>
            <div class="chip-row">
              <select class="select-input" id="dict-repeats-select">
                <option value="1" ${state.dictRepeats === 1 ? 'selected' : ''}>读 1 遍</option>
                <option value="2" ${state.dictRepeats === 2 ? 'selected' : ''}>读 2 遍</option>
                <option value="3" ${state.dictRepeats === 3 ? 'selected' : ''}>读 3 遍</option>
              </select>
              <select class="select-input" id="dict-interval-select">
                <option value="0" ${state.dictInterval === 0 ? 'selected' : ''}>手动切下一题</option>
                <option value="5" ${state.dictInterval === 5 ? 'selected' : ''}>写字间隔 5 秒</option>
                <option value="8" ${state.dictInterval === 8 ? 'selected' : ''}>写字间隔 8 秒</option>
                <option value="12" ${state.dictInterval === 12 ? 'selected' : ''}>写字间隔 12 秒</option>
              </select>
            </div>
          </div>
          <div class="setting-row">
            <div><div class="setting-title">听写时同时显示中文释义</div><div class="setting-desc">开启后可辅助区分同音词（如 起きます vs 置きます）</div></div>
            <button class="chip ${state.dictShowZhHint ? 'active' : ''}" type="button" data-dict-toggle-zh="1">${state.dictShowZhHint ? '已开启提示' : '纯盲听模式'}</button>
          </div>

          <div style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn btn-primary" type="button" data-dict-start="1" style="flex:1;height:44px" ${filteredPool.length === 0 ? 'disabled' : ''}>开始报听写（可抽 ${filteredPool.length} 词）</button>
            <button class="btn" type="button" data-open-download="1" style="height:44px">${ICONS.download} 下载本地语音包</button>
          </div>
        </div>
      </div>`;
    }

    // Grading / Answer Sheet Phase
    if (ds.phase === 'done') {
      const rightCount = Object.values(ds.results).filter(v => v === true).length;
      const wrongCount = Object.values(ds.results).filter(v => v === false).length;
      return `<div class="dict-shell">
        <div class="section-head">
          <div>
            <div class="section-kicker mono">DICTATION ANSWER SHEET</div>
            <h1 class="section-title">听写核对与批改清单（共 ${ds.items.length} 词）</h1>
            <p class="section-desc">对照你在纸上或手写板上的答案逐一勾选对错；标为「写错」的词将自动记录为生词。</p>
          </div>
          <div class="chip-row">
            <span class="badge badge-ok mono">已标对 ${rightCount}</span>
            <span class="badge badge-bad mono">已标错 ${wrongCount}</span>
            <button class="btn btn-sm btn-pass-today" type="button" data-dict-save-log="1">✓ 今日已过·存档日志</button>
            ${ds.items.some((w, idx) => ds.results[idx] === false && w.verbGroup) ? `<button class="btn btn-sm btn-primary" type="button" data-dict-wrongs-to-verbs="1">错动词进遮罩默写</button>` : ''}
            <button class="btn btn-sm" type="button" data-dict-star-wrongs="1">收藏全部写错词</button>
            <button class="btn btn-primary btn-sm" type="button" data-dict-start="1">再来一轮</button>
            <button class="btn btn-sm" type="button" data-dict-exit="1">更改设置</button>
          </div>
        </div>

        <div class="word-list">
          ${ds.items.map((w, idx) => {
            const res = ds.results[idx];
            const thumb = ds.drawings[idx];
            const typed = ds.typed[idx];
            return `<div class="dict-review-card">
              <button class="speak-btn sm" type="button" data-speak="${esc(w.tts || w.kana)}" data-speak-id="${esc(w.id)}">${ICONS.speaker}</button>
              <div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                  <span class="mono" style="font-size:12px;color:var(--ink-muted)">#${idx + 1}</span>
                  <span class="jp" style="font-size:18px;font-weight:700">${esc(w.display)}</span>
                  ${w.verbGroup ? verbGroupBadge(w.verbGroup) : `<span class="badge badge-neutral">${esc(w.pos)}</span>`}
                </div>
                <div class="jp" style="font-size:13px;color:var(--ink-secondary)">${esc(w.kana)} · ${esc(w.zh)}</div>
              </div>
              <div>
                ${thumb ? `<img class="dict-thumb" src="${thumb}" alt="手写记录">` : (typed ? `<div style="font-size:13px;color:var(--ink-secondary)">你的输入：<strong class="jp" style="color:var(--ink)">${esc(typed)}</strong></div>` : '<span style="font-size:12px;color:var(--ink-muted)">纸笔听写，请对照本子核对</span>')}
              </div>
              <div class="chip-row">
                ${renderDotWidget(w.id)}
                <button class="pos-chip ${res === true ? 'active' : ''}" type="button" data-dict-mark="${idx}:ok">✓ 写对</button>
                <button class="pos-chip ${res === false ? 'active' : ''}" style="${res === false ? 'background:var(--bad);border-color:var(--bad)' : ''}" type="button" data-dict-mark="${idx}:wrong">✗ 写错</button>
                <button class="btn btn-sm" type="button" data-word-detail="${esc(w.id)}">详情</button>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
    }

    // Active Dictation Stage
    const cur = ds.items[ds.index];
    const pct = Math.round((ds.index / ds.items.length) * 100);

    return `<div class="dict-shell">
      <div class="dict-stage">
        <div class="dict-banner">
          <div class="chip-row">
            <span class="badge badge-amber mono">第 ${ds.index + 1} / ${ds.items.length} 题</span>
            <span class="badge badge-neutral">${esc(cur.pos)}</span>
            ${cur.verbGroup ? verbGroupBadge(cur.verbGroup) : ''}
          </div>
          <div class="chip-row">
            ${[0.75, 1.0, 1.15, 1.35, 1.5].map(r => `<button class="pos-chip ${audioCfg.rate === r ? 'active' : ''}" type="button" data-quick-rate="${r}">${r}×</button>`).join('')}
            <button class="btn btn-sm" type="button" data-dict-pause="1">${ds.paused ? '继续播报' : '暂停'}</button>
            <button class="btn btn-sm" type="button" data-dict-finish-now="1">提前交卷核对</button>
            <button class="btn btn-sm" type="button" data-dict-exit="1">退出</button>
          </div>
        </div>

        <div class="progress-bar dict-progress-bar" style="margin:0 0 18px"><div class="progress-fill" style="width:${pct}%"></div></div>

        <div class="dict-workspace">
          <div class="dict-prompt-box">
            <div class="dict-status-line" id="dict-status-line">${ds.paused ? '已暂停' : '准备播报……'}</div>
            ${state.dictShowZhHint ? `<div class="dict-zh-hint">${esc(cur.zh)}</div>` : ''}
            <div class="chip-row" style="justify-content:center;margin-top:10px">
              <button class="btn btn-primary" id="dict-replay-btn" type="button" data-dict-replay="1">${ICONS.speaker} 重听本题 (R)</button>
              <button class="btn" type="button" data-dict-peek="1">${ds.peek ? '隐藏答案' : '偷看答案'}</button>
            </div>
            ${ds.peek ? `<div class="dict-peek-box" style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--hairline)">
              <div class="jp" style="font-size:22px;font-weight:700">${esc(cur.display)}</div>
              <div class="jp" style="font-size:13px;color:var(--ink-secondary)">${esc(cur.kana)} · ${esc(cur.zh)}</div>
            </div>` : ''}
          </div>

          <div class="dict-paper-col">
            ${state.dictPaperMode === 'canvas' ? `
              <div class="dict-paper-toolbar">
                <span class="dict-paper-hint" style="font-size:12px;color:var(--ink-secondary)">和纸原稿手写区（触控笔/手指手写，切题自动存笔迹）</span>
                <div class="chip-row">
                  <button class="btn btn-sm" type="button" data-canvas-undo="1">撤销一笔</button>
                  <button class="btn btn-sm" type="button" data-canvas-clear="1">清空稿纸</button>
                </div>
              </div>
              <div class="dict-paper-wrap">
                <canvas id="dict-canvas" class="dict-canvas"></canvas>
              </div>
            ` : state.dictPaperMode === 'keyboard' ? `
              <div style="margin:10px 0">
                <input class="dict-type-input jp" id="dict-type-input" type="text" autocomplete="off" placeholder="输入听到的假名或汉字，按 Enter 切下一题..." value="${esc(ds.typed[ds.index] || '')}">
              </div>
            ` : `
              <div class="empty-box" style="padding:24px">
                <div style="font-size:15px;font-weight:600;color:var(--ink);margin-bottom:4px">实体纸笔听写模式</div>
                <div>请直接在身边的笔记本上写下第 ${ds.index + 1} 题的假名与汉字，全部结束后点击核对清单统一批改。</div>
              </div>
            `}
          </div>

          <div class="dict-nav-bar">
            <button class="btn" type="button" data-dict-prev="1" ${ds.index === 0 ? 'disabled' : ''}>← 上一题</button>
            <button class="btn btn-primary" type="button" data-dict-next="1" style="min-width:148px">
              ${ds.index + 1 === ds.items.length ? '完成并核对答案 →' : '下一题 (Enter) →'}
            </button>
          </div>
        </div>
      </div>
    </div>`;
  }

  // ---------- View 4: Verbs Hub + 3-State Dictation Masking + Red Highlight + "今日已过" ----------

  function isVerbCellVisible(wordId, colKey) {
    return !!state.verbColsVisible[colKey] || !!state.verbRevealedCells[`${wordId}:${colKey}`];
  }

  function getFilteredVerbsList() {
    if (Array.isArray(state.verbCustomIds) && state.verbCustomIds.length) {
      return state.verbCustomIds.map(id => VOCAB_BY_ID[id]).filter(w => w && w.verbGroup);
    }
    const srcPool = state.verbIncludeExtra ? ALL_WORDS : VOCAB;
    let list = srcPool.filter(w => !!w.verbGroup);
    if (state.verbGroupFilter !== 'all') list = list.filter(w => String(w.verbGroup) === String(state.verbGroupFilter));
    if (state.verbLessonFilter !== 'all') {
      if (state.verbLessonFilter === 'extra') list = list.filter(w => !!w.extra);
      else list = list.filter(w => String(w.lesson) === String(state.verbLessonFilter));
    }
    const q = state.verbSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(w =>
        (w.display || '').toLowerCase().includes(q) ||
        (w.kana || '').toLowerCase().includes(q) ||
        (w.zh || '').toLowerCase().includes(q) ||
        (w.forms && Object.values(w.forms).some(f => f.text.includes(q) || f.kana.includes(q)))
      );
    }
    return list;
  }

  function renderVerbsView() {
    const srcPool = state.verbIncludeExtra ? ALL_WORDS : VOCAB;
    const allVerbs = srcPool.filter(w => !!w.verbGroup);
    const g1 = allVerbs.filter(w => w.verbGroup === 1).length;
    const g2 = allVerbs.filter(w => w.verbGroup === 2).length;
    const g3 = allVerbs.filter(w => w.verbGroup === 3).length;
    const list = getFilteredVerbsList();
    const listIdSet = new Set(list.map(w => w.id));

    const anyHidden = VERB_COLS.some(c => !state.verbColsVisible[c.key]);
    const markedKeys = Object.keys(state.verbMarkedCells).filter(k => state.verbMarkedCells[k] && listIdSet.has(k.split(':')[0]));
    const markedWordCount = new Set(markedKeys.map(k => k.split(':')[0])).size;
    const touchedWords = list.filter(w => !!state.verbSessionTouched[w.id]);

    return `
      <div class="section-head">
        <div>
          <div class="section-kicker mono">VERB CONJUGATION & DICTATION · ${allVerbs.length} VERBS</div>
          <h1 class="section-title">动词变形总表与默写模式</h1>
          <p class="section-desc">点 1 下揭晓并朗读 → 再点 1 下红色高光标错；<strong>「今日已过」只会结算本次实际交互过的动词</strong>（未点过的词保持不动）。</p>
        </div>
        <div class="chip-row">
          <button class="btn btn-pass-today" type="button" data-verb-pass-today="1" ${touchedWords.length === 0 ? 'disabled' : ''} title="${touchedWords.length === 0 ? '请先在下方点击揭晓、标红、点读或点四圆点' : '只存档并结算本次交互过的 ' + touchedWords.length + ' 个动词'}">✓ 今日已过（已交互 ${touchedWords.length} 词）</button>
          <button class="btn btn-primary" type="button" data-verb-to-dict="1" ${list.length === 0 ? 'disabled' : ''}>听写当前动词 (${list.length})</button>
          <button class="btn" type="button" data-open-logs="1">历史记录 (${state.dailyLogs.length})</button>
          <button class="btn" type="button" data-open-batch-manage="verbs_all">批量管理点数</button>
          <button class="btn" type="button" data-start-verb-quiz="1">动词测验</button>
        </div>
      </div>

      ${state.verbCustomIds ? `<div class="audio-offline-warn" style="margin:0 0 12px;background:var(--amber-bg);color:var(--amber)">
        <span>当前正在复练历史错词：<strong>${esc(state.verbCustomLabel || '历史错词')}</strong>（共 ${list.length} 个动词）</span>
        <button class="btn btn-sm" type="button" data-verb-clear-custom="1">返回全部动词</button>
      </div>` : ''}

      <section class="dictation-panel">
        <div class="dictation-row">
          <div class="chip-row">
            <span class="dictation-label">默写预设：</span>
            <button class="btn btn-sm" type="button" data-verb-preset="all">全部显示</button>
            <button class="btn btn-sm" type="button" data-verb-preset="only_zh">看中文 → 默写全变形</button>
            <button class="btn btn-sm" type="button" data-verb-preset="only_dict">看原形 → 默写变形与中文</button>
            <button class="btn btn-sm" type="button" data-verb-preset="only_masu">看ます形 → 默写变形与中文</button>
            <button class="btn btn-sm" type="button" data-verb-preset="none">全遮罩听写</button>
          </div>
          <div class="chip-row">
            ${touchedWords.length > 0 ? `<span class="badge badge-ok mono">本次已交互 ${touchedWords.length} 词</span><button class="btn btn-sm" type="button" data-verb-clear-touched="1">清零本次交互</button>` : ''}
            ${markedKeys.length > 0 ? `<span class="badge badge-bad mono">已红标 ${markedKeys.length} 格 / ${markedWordCount} 词</span><button class="btn btn-sm" type="button" data-verb-clear-red="1">清空红标</button>` : ''}
            <button class="pos-chip ${state.verbApplyCurveOnPass ? 'active' : ''}" type="button" data-verb-toggle-curve="1">${state.verbApplyCurveOnPass ? '✓ 今日已过同步结算曲线' : '仅存档不改点数'}</button>
            ${anyHidden ? `<button class="btn btn-sm btn-primary" type="button" data-verb-reveal-all="1">全部揭晓</button><button class="btn btn-sm" type="button" data-verb-remask="1">重新遮罩</button>` : ''}
          </div>
        </div>
        <div class="dictation-row">
          <div class="chip-row">
            <span class="dictation-label">自定义显示列：</span>
            ${VERB_COLS.map(c => `<button class="pos-chip ${state.verbColsVisible[c.key] ? 'active' : ''}" type="button" data-toggle-verb-col="${c.key}">
              ${state.verbColsVisible[c.key] ? '✓ ' : ''}${c.label}
            </button>`).join('')}
          </div>
        </div>
      </section>

      <div class="toolbar">
        <div class="chip-row">
          <button class="chip ${state.verbGroupFilter === 'all' ? 'active' : ''}" type="button" data-verb-group="all">全部 (${allVerbs.length})</button>
          <button class="chip ${state.verbGroupFilter === '1' ? 'active' : ''}" type="button" data-verb-group="1">一类 (${g1})</button>
          <button class="chip ${state.verbGroupFilter === '2' ? 'active' : ''}" type="button" data-verb-group="2">二类 (${g2})</button>
          <button class="chip ${state.verbGroupFilter === '3' ? 'active' : ''}" type="button" data-verb-group="3">三类 (${g3})</button>
          <button class="pos-chip ${state.verbIncludeExtra ? 'active' : ''}" type="button" data-verb-toggle-extra="1">${state.verbIncludeExtra ? '✓ 已含情景拓展动词' : '+ 含情景拓展动词'}</button>
          <select class="select-input" id="verb-lesson-select">
            <option value="all">全部来源</option>
            ${state.verbIncludeExtra ? `<option value="extra" ${state.verbLessonFilter === 'extra' ? 'selected' : ''}>仅情景拓展动词</option>` : ''}
            ${Array.from({ length: 25 }, (_, i) => i + 1).filter(l => VOCAB.some(v => v.verbGroup && v.lesson === l)).map(l =>
              `<option value="${l}" ${String(state.verbLessonFilter) === String(l) ? 'selected' : ''}>第 ${l} 课</option>`
            ).join('')}
          </select>
        </div>
        <input class="search-input" id="verb-search-input" type="search" placeholder="搜索动词 / 变形 / 中文..." value="${esc(state.verbSearch)}">
      </div>

      <div class="verb-table-wrap">
        <table class="verb-table">
          <thead>
            <tr>
              <th style="width:44px">听</th>
              <th>中文释义 / 来源</th>
              <th>分类</th>
              <th>原形 (辞书形)</th>
              <th>ます形</th>
              <th>て形</th>
              <th>ない形</th>
              <th>た形</th>
              <th style="width:118px">错误/记牢</th>
              ${anyHidden ? '<th style="width:74px">行操作</th>' : ''}
            </tr>
          </thead>
          <tbody>
            ${list.length ? list.map(w => {
              const rowAllVisible = VERB_COLS.every(c => isVerbCellVisible(w.id, c.key));
              const zhKey = `${w.id}:zh`;
              const grpKey = `${w.id}:group`;
              const rowTouched = !!state.verbSessionTouched[w.id];
              return `<tr class="${rowTouched ? 'row-touched' : ''}">
                <td><button class="speak-btn sm" type="button" data-speak="${esc(w.forms.masu.kana)}" data-speak-id="${esc(w.id)}" title="听ます形发音">${ICONS.speaker}</button></td>
                <td>
                  ${isVerbCellVisible(w.id, 'zh') ? `
                    <button class="cell-clickable ${state.verbMarkedCells[zhKey] ? 'cell-red-hl' : ''}" type="button" data-toggle-red="${esc(zhKey)}" title="点击红色高光标错 / 再点取消">
                      <span style="font-weight:600">${esc(w.zh)}</span>
                      <span style="font-size:11px;color:var(--ink-muted)" class="mono">${w.lesson ? 'L' + String(w.lesson).padStart(2, '0') : '情景拓展'}</span>
                    </button>
                  ` : `<button class="mask-box" type="button" data-reveal-cell="${esc(zhKey)}">点击看释义</button>`}
                </td>
                <td>
                  ${isVerbCellVisible(w.id, 'group') ? `
                    <button class="cell-clickable ${state.verbMarkedCells[grpKey] ? 'cell-red-hl' : ''}" style="padding:3px 5px" type="button" data-toggle-red="${esc(grpKey)}" title="点击红色高光标错 / 再点取消">
                      ${verbGroupBadge(w.verbGroup)}
                    </button>
                  ` : `<button class="mask-box" style="min-width:64px" type="button" data-reveal-cell="${esc(grpKey)}">分类</button>`}
                </td>
                ${VERB_FORM_META.map(m => {
                  const f = w.forms[m.key];
                  const ttsVal = (f.kana || f.text).replace(/\s+/g, '');
                  const cKey = `${w.id}:${m.key}`;
                  if (!isVerbCellVisible(w.id, m.key)) {
                    return `<td><button class="mask-box" type="button" data-reveal-cell="${esc(cKey)}" data-reveal-speak="${esc(ttsVal)}" data-reveal-speak-id="${esc(w.id + '_' + m.key)}">点击揭晓</button></td>`;
                  }
                  return `<td>
                    <button class="verb-cell-btn ${state.verbMarkedCells[cKey] ? 'cell-red-hl' : ''}" type="button" data-toggle-red="${esc(cKey)}" data-red-speak="${esc(ttsVal)}" data-red-speak-id="${esc(w.id + '_' + m.key)}" title="再点一下红色高光标错（同时朗读 ${esc(f.kana)}）">
                      <span class="verb-cell-main jp">${esc(f.text)}</span>
                      <span class="verb-cell-kana jp">${esc(f.kana)}</span>
                    </button>
                  </td>`;
                }).join('')}
                <td>${renderDotWidget(w.id, { showTag: false })}</td>
                ${anyHidden ? `<td><button class="btn btn-sm" type="button" data-toggle-verb-row="${esc(w.id)}">${rowAllVisible ? '遮罩' : '全显'}</button></td>` : ''}
              </tr>`;
            }).join('') : `<tr><td colspan="${anyHidden ? 10 : 9}" style="text-align:center;padding:36px;color:var(--ink-secondary)">没有匹配的动词</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  // ---------- View 5: Rules & Reference Chapter ----------

  function renderRulesView() {
    let body = '';
    if (state.rulesSubtab === 'conj') {
      body = `<div class="chapter-stack">
        ${REF.conjugationChapters.map(ch => `<article class="chapter-card">
          <div class="chapter-head">
            <div>
              <span class="badge badge-amber mono">CHAPTER ${ch.num} · ${esc(ch.tag)}</span>
              <h2 class="chapter-title">${esc(ch.title)}</h2>
            </div>
          </div>
          <p class="chapter-summary">${esc(ch.summary)}</p>
          <div class="rule-list">
            ${ch.rules.map(r => `<div class="rule-box">
              <span class="badge badge-${r.badgeType || 'neutral'}">${esc(r.badge)}</span>
              <div class="rule-formula jp">${esc(r.formula)}</div>
              <p class="rule-detail">${esc(r.detail)}</p>
              <div class="rule-ex-grid">
                ${r.examples.map(ex => `<button class="rule-ex-btn" type="button" data-speak="${esc(ex.toKana || ex.to)}" title="点击朗读变形结果">
                  <span class="rule-ex-flow jp">
                    <span>${esc(ex.from)}</span><span class="rule-ex-arrow">→</span><span style="color:var(--brand)">${esc(ex.to)}</span>
                  </span>
                  <span class="rule-ex-meta jp">${esc(ex.fromKana)} → ${esc(ex.toKana)} · ${esc(ex.zh)}</span>
                </button>`).join('')}
              </div>
            </div>`).join('')}
          </div>
        </article>`).join('')}
      </div>`;
    } else if (state.rulesSubtab === 'counters') {
      body = `
        <div style="margin-bottom:14px;font-size:13px;color:var(--ink-secondary)">
          <span class="badge badge-g3">红底标出</span> 为不规则音变 / 促音 / 浊音读法，点击任意方块即可直接听标准发音。
        </div>
        ${REF.counterGroups.map(g => `<section class="counter-group">
          <h2 style="margin:0 0 4px;font-size:17px">${esc(g.title)}</h2>
          <p style="margin:0;font-size:13px;color:var(--ink-secondary)">${esc(g.tip)}</p>
          <div class="counter-grid">
            ${g.items.map(it => `<button class="counter-cell ${it.irr ? 'irr' : ''}" type="button" data-speak="${esc(it.tts || it.jp)}" title="点击发音">
              <span class="counter-lbl"><span>${esc(it.label)}</span><span>▶</span></span>
              <span class="counter-jp jp">${esc(it.jp)}</span>
            </button>`).join('')}
          </div>
        </section>`).join('')}
      `;
    } else {
      body = `
        <div class="toolbar">
          <span style="font-size:14px;color:var(--ink-secondary)">初级1（L01–L25）全部核心助词功能、典型例句与易错陷阱速查。</span>
          <button class="btn btn-primary" type="button" data-start-particle-quiz="1">进入助词填空专项测验 (${REF.particleQuiz.length} 题)</button>
        </div>
        <div class="particle-grid">
          ${REF.particles.map(pt => `<article class="particle-card">
            <div class="particle-head">
              <span class="particle-symbol jp">${esc(pt.p)}</span>
              <div><div style="font-weight:600;font-size:15px">${esc(pt.role)}</div></div>
            </div>
            <p style="margin:0;font-size:13px;color:var(--ink-secondary);line-height:1.6">${esc(pt.desc)}</p>
            <div class="example-row">
              <button class="speak-btn sm" type="button" data-speak="${esc(pt.kana)}" title="朗读例句">${ICONS.speaker}</button>
              <div class="example-jp jp" style="font-size:13px">${esc(pt.ex)}</div>
            </div>
            <div class="particle-trap">避坑：${esc(pt.trap)}</div>
          </article>`).join('')}
        </div>
      `;
    }

    return `
      <div class="section-head">
        <div>
          <div class="section-kicker mono">GRAMMAR & MORPHOLOGY HANDBOOK</div>
          <h1 class="section-title">词形变化全解与初级1核心速查</h1>
          <p class="section-desc">系统梳理动词、い/な形容词、名词的完整变形规则，附日期量词音变矩阵与高频助词对比。</p>
        </div>
      </div>
      <div class="subtabs">
        <button class="subtab ${state.rulesSubtab === 'conj' ? 'active' : ''}" type="button" data-rules-tab="conj">词形变化全解（7章）</button>
        <button class="subtab ${state.rulesSubtab === 'counters' ? 'active' : ''}" type="button" data-rules-tab="counters">数字・日期・量词音变矩阵</button>
        <button class="subtab ${state.rulesSubtab === 'particles' ? 'active' : ''}" type="button" data-rules-tab="particles">高频助词对照表</button>
      </div>
      ${body}
    `;
  }

  // ---------- View 6: Listening & Textbook + Local Download + N3 Pack ----------

  function resolveAudioSrc(onlineUrl, localRelPath) {
    if (state.listenSource === 'custom' && state.listenCustomUrl) return state.listenCustomUrl;
    if (state.listenSource === 'local') return localRelPath;
    return onlineUrl;
  }

  function renderAudioSourceBar(downloadUrl, downloadFilename) {
    return `<div class="audio-source-bar">
      <div class="chip-row">
        <span style="font-size:12px;font-weight:600;color:var(--ink-secondary)">音频来源：</span>
        <button class="pos-chip ${state.listenSource === 'online' ? 'active' : ''}" type="button" data-listen-source="online">在线直连</button>
        <button class="pos-chip ${state.listenSource === 'local' ? 'active' : ''}" type="button" data-listen-source="local">本地离线 (./audio/) · 0延迟</button>
        <button class="pos-chip ${state.listenSource === 'custom' ? 'active' : ''}" type="button" data-pick-local-audio="1">${ICONS.folder} ${state.listenSource === 'custom' && state.listenCustomName ? esc(state.listenCustomName) : '打开本地音频文件'}</button>
        <input type="file" id="custom-audio-input" accept="audio/*" style="display:none">
      </div>
      <div class="chip-row">
        ${downloadUrl ? `<a class="btn btn-sm btn-primary" href="${esc(downloadUrl)}" target="_blank" rel="noopener" download="${esc(downloadFilename || 'audio.mp3')}" style="text-decoration:none">${ICONS.download} 下载本条 MP3</a>` : ''}
        <button class="btn btn-sm" type="button" data-open-download="1">${ICONS.download} 下载全套离线音频</button>
      </div>
    </div>`;
  }

  function renderListeningView() {
    if (state.listenSubtab === 'n3') return renderN3ListeningSubtab();
    const lesson = LESSON_MAP[state.listenLesson] || LESSONS[0];
    if (!lesson) return '<div class="empty-box">课文数据未加载</div>';

    const tracks = lesson.tracks || [];
    const safeTrackIdx = Math.min(state.listenTrackIdx, Math.max(0, tracks.length - 1));
    const curTrack = tracks[safeTrackIdx];
    const audioSrc = curTrack ? resolveAudioSrc(curTrack.url, './audio/' + curTrack.file) : '';

    const renderScriptBlock = (items, isDialogue, secKey) => items.map((line, idx) => {
      if (line.divider) return '<div class="script-divider"></div>';
      const speakSrc = (line.kana || line.jp || '').replace(/—/g, '。');
      return `<div class="script-line" data-seq-line="${secKey}:${idx}">
        <button class="speak-btn sm" type="button" data-speak="${esc(speakSrc)}" title="朗读此句">${ICONS.speaker}</button>
        ${isDialogue ? `<div class="script-speaker jp">${esc(line.speaker || '')}</div>` : `<div class="mono" style="font-size:12px;color:var(--ink-muted);padding-top:4px;min-width:20px">${idx + 1}.</div>`}
        <div class="script-body">
          <div class="script-jp jp ${state.listenHideJp ? 'blind-hidden' : ''}" data-peek-toggle="1">${highlightJapaneseText(line.jp, null, state.listenHighlight)}</div>
          ${state.listenShowKana && line.kana ? `<div class="script-kana jp ${state.listenHideJp ? 'blind-hidden' : ''}" data-peek-toggle="1">${esc(line.kana)}</div>` : ''}
          ${line.zh ? `<div class="script-zh ${state.listenHideZh ? 'blind-hidden' : ''}" data-peek-toggle="1">${esc(line.zh)}</div>` : ''}
        </div>
      </div>`;
    }).join('');

    return `
      <div class="section-head">
        <div>
          <div class="section-kicker mono">LISTENING & TEXTBOOK · LESSONS 01–25</div>
          <h1 class="section-title">课程听力、本地离线音频与正文精读</h1>
          <p class="section-desc">支持在线直连 3A 原版音频、单条下载 MP3，或双击文件夹内「下载全部音频到本地.bat」后切换本地离线播放。</p>
        </div>
        <div class="subtabs" style="margin:0">
          <button class="subtab active" type="button" data-listen-tab="textbook">初级1 · 25课原版音频与课文</button>
          <button class="subtab" type="button" data-listen-tab="n3">N4–N3 进阶精读 & 真人播客</button>
        </div>
      </div>

      <div class="lesson-pills">
        ${LESSONS.map(l => `<button class="lesson-pill ${state.listenLesson === l.lesson ? 'active' : ''}" type="button" data-listen-lesson="${l.lesson}">
          <div class="lesson-pill-num">第 ${l.lesson} 课</div>
          <div class="lesson-pill-meta mono">${(l.tracks || []).length} 音轨</div>
        </button>`).join('')}
      </div>

      <section class="audio-deck">
        <div class="audio-deck-top">
          <div>
            <span class="badge badge-amber mono">第 ${lesson.lesson} 课 · 3A 原版音频</span>
            <strong style="margin-left:8px;font-size:16px">${esc(lesson.title)}</strong>
            <span class="jp" style="font-size:13px;color:var(--ink-secondary);margin-left:6px">${esc(lesson.jpTitle || '')}</span>
          </div>
          <div class="chip-row">
            <span style="font-size:12px;color:var(--ink-muted)">语速：</span>
            ${[0.75, 1.0, 1.25, 1.5].map(r => `<button class="pos-chip ${state.listenRate === r ? 'active' : ''}" type="button" data-listen-rate="${r}">${r}×</button>`).join('')}
            <button class="pos-chip ${state.listenLoop ? 'active' : ''}" type="button" data-listen-loop="1">${state.listenLoop ? '单轨循环：开' : '单轨循环'}</button>
          </div>
        </div>

        ${curTrack ? renderAudioSourceBar(curTrack.url, curTrack.file) : ''}

        <div class="chip-row" style="margin-bottom:8px">
          ${tracks.map((tr, i) => `<button class="chip ${i === safeTrackIdx ? 'active' : ''}" type="button" data-listen-track="${i}">${esc(tr.label)}</button>`).join('')}
        </div>

        ${curTrack ? `
          <audio id="lesson-audio-el" class="audio-player-native" controls playsinline preload="metadata" src="${esc(audioSrc)}" ${state.listenLoop ? 'loop' : ''}></audio>
          <div id="lesson-audio-status" class="audio-live-status" style="display:none"></div>
          ${state.listenAudioError && state.listenSource === 'local' ? `
            <div class="audio-offline-warn">
              <span>未在本地 ./audio/ 找到 ${esc(curTrack.file)}。请双击文件夹中的「下载全部音频到本地.bat」批量下载，或点击右侧切回在线播放。</span>
              <button class="btn btn-sm" type="button" data-listen-source="online">切回在线直连</button>
            </div>
          ` : ''}
          <div style="font-size:12px;color:var(--ink-muted);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:4px">
            <span>当前音轨：${esc(curTrack.file)}（3A 日本官网直连首次缓冲约 2–4 秒；本地播放 0 延迟）</span>
            <div class="chip-row">
              <button class="btn btn-sm btn-primary" type="button" data-start-dict="lesson:${lesson.lesson}">听写第 ${lesson.lesson} 课单词</button>
              ${VOCAB.some(v => v.verbGroup && v.lesson === lesson.lesson) ? `<button class="btn btn-sm" type="button" data-drill-lesson-verbs="${lesson.lesson}">遮罩默写第 ${lesson.lesson} 课动词</button>` : ''}
              <button class="btn btn-sm" type="button" data-start-study="lesson:${lesson.lesson}">闪卡</button>
            </div>
          </div>
        ` : ''}
      </section>

      <div class="toolbar">
        <div class="chip-row">
          <span style="font-size:12px;font-weight:600;color:var(--ink-secondary)">盲听与精读辅助：</span>
          <button class="pos-chip ${state.listenHideJp ? 'active' : ''}" type="button" data-listen-toggle="hideJp">${state.listenHideJp ? '日文已遮罩（点击单句偷看）' : '隐藏日文盲听'}</button>
          <button class="pos-chip ${state.listenHideZh ? 'active' : ''}" type="button" data-listen-toggle="hideZh">${state.listenHideZh ? '中文已隐藏' : '隐藏中文翻译'}</button>
          <button class="pos-chip ${state.listenShowKana ? 'active' : ''}" type="button" data-listen-toggle="showKana">假名注音</button>
          <button class="pos-chip ${state.listenHighlight ? 'active' : ''}" type="button" data-listen-toggle="highlight">重点词高亮</button>
        </div>
      </div>

      <section class="textbook-section">
        <div class="textbook-section-head">
          <div><span class="badge badge-g1">会話</span> <strong style="margin-left:6px">${esc(lesson.kaiwaTitle || '课文对话')}</strong></div>
          <div class="chip-row">
            <span style="font-size:12px;color:var(--ink-muted)">点击高亮词查详情</span>
            <button class="btn btn-sm" type="button" data-seq-read="kaiwa">${ICONS.speaker} 连读对话</button>
          </div>
        </div>
        <div class="script-list">${renderScriptBlock(lesson.kaiwa || [], true, 'kaiwa')}</div>
      </section>

      <section class="textbook-section">
        <div class="textbook-section-head">
          <div><span class="badge badge-amber">文型</span> <strong style="margin-left:6px">本课核心句型</strong></div>
          <button class="btn btn-sm" type="button" data-seq-read="bunkei">${ICONS.speaker} 连读文型</button>
        </div>
        <div class="script-list">${renderScriptBlock(lesson.bunkei || [], false, 'bunkei')}</div>
      </section>

      <section class="textbook-section">
        <div class="textbook-section-head">
          <div><span class="badge badge-g2">例文</span> <strong style="margin-left:6px">典型问答例句</strong></div>
          <button class="btn btn-sm" type="button" data-seq-read="reibun">${ICONS.speaker} 连读例文</button>
        </div>
        <div class="script-list">${renderScriptBlock(lesson.reibun || [], false, 'reibun')}</div>
      </section>

      ${(() => {
        const mondaiList = MONDAI_MAP[String(lesson.lesson)] || MONDAI_MAP[lesson.lesson] || [];
        if (!mondaiList.length) return '';
        const allExpanded = mondaiList.every(m => !!state.mondaiShowAns[`${lesson.lesson}:${m.num}`]);
        return `<section class="textbook-section">
          <div class="textbook-section-head">
            <div><span class="badge badge-g3">問題</span> <strong style="margin-left:6px">第 ${lesson.lesson} 课 · 课后听力练习（共 ${mondaiList.length} 题，对应上方問題音轨）</strong></div>
            <button class="btn btn-sm" type="button" data-mondai-toggle-all="${lesson.lesson}">${allExpanded ? '全部隐藏参考答案' : '全部展开参考答案'}</button>
          </div>
          <div class="mondai-grid">
            ${mondaiList.map(m => {
              const mKey = `${lesson.lesson}:${m.num}`;
              const showAns = !!state.mondaiShowAns[mKey];
              const isTrackActive = safeTrackIdx === m.trackIdx;
              return `<div class="mondai-card ${isTrackActive ? 'is-active-track' : ''}">
                <div class="mondai-card-head">
                  <div class="chip-row">
                    <span class="badge ${isTrackActive ? 'badge-g1' : 'badge-neutral'} mono">問題 ${m.num}</span>
                    <span class="badge badge-amber">${esc(m.type || '听力练习')}</span>
                    <strong style="font-size:14px">${esc(m.title)}</strong>
                  </div>
                  <div class="chip-row">
                    ${tracks[m.trackIdx] ? `<button class="btn btn-sm ${isTrackActive ? 'btn-primary' : ''}" type="button" data-play-lesson-track="${m.trackIdx}">${ICONS.speaker} ${isTrackActive ? '当前音轨' : `听問題 ${m.num} 音频`}</button>` : ''}
                    <button class="btn btn-sm" type="button" data-mondai-toggle-ans="${esc(mKey)}">${showAns ? '隐藏答案' : '显示参考答案'}</button>
                  </div>
                </div>
                ${m.tip ? `<p class="mondai-tip">听辨要点：${esc(m.tip)}</p>` : ''}
                ${(m.items || []).map((it, idx) => `<div class="mondai-item">
                  <div class="mondai-row">
                    <button class="speak-btn sm" type="button" data-speak="${esc((it.qKana || it.q || '').replace(/—/g, '。'))}" title="朗读本题">${ICONS.speaker}</button>
                    <span class="mono" style="font-size:12px;color:var(--ink-muted);padding-top:3px;min-width:20px">${idx + 1})</span>
                    <div class="script-body">
                      <div class="script-jp jp ${state.listenHideJp ? 'blind-hidden' : ''}" data-peek-toggle="1">${highlightJapaneseText(it.q, null, state.listenHighlight)}</div>
                      ${state.listenShowKana && it.qKana ? `<div class="script-kana jp ${state.listenHideJp ? 'blind-hidden' : ''}" data-peek-toggle="1">${esc(it.qKana)}</div>` : ''}
                      ${it.qZh ? `<div class="script-zh ${state.listenHideZh ? 'blind-hidden' : ''}" data-peek-toggle="1">${esc(it.qZh)}</div>` : ''}
                    </div>
                  </div>
                  ${showAns ? `<div class="mondai-ans-box">
                    <div class="mondai-row">
                      <button class="speak-btn sm" type="button" data-speak="${esc((it.aKana || it.a || '').replace(/[（(][^）)]*[）)]/g, '').replace(/[○×]/g, ''))}" title="朗读参考答案">${ICONS.speaker}</button>
                      <div class="script-body">
                        <div class="jp" style="font-size:14px;font-weight:600;color:var(--ok)">${highlightJapaneseText(it.a, null, state.listenHighlight)}</div>
                        ${state.listenShowKana && it.aKana ? `<div class="script-kana jp">${esc(it.aKana)}</div>` : ''}
                        ${it.aZh ? `<div class="script-zh">${esc(it.aZh)}</div>` : ''}
                      </div>
                    </div>
                  </div>` : ''}
                </div>`).join('')}
              </div>`;
            }).join('')}
          </div>
        </section>`;
      })()}
    `;
  }

  function renderN3ListeningSubtab() {
    const passages = N3_PACK.passages || [];
    const podcasts = N3_PACK.podcasts || [];
    const curPassage = passages.find(p => p.id === state.activeN3PassageId) || passages[0];
    const curPod = podcasts.find(p => p.id === state.activePodcastId) || podcasts[0];
    const podSrc = curPod ? resolveAudioSrc(curPod.mp3, `./audio/podcasts/${curPod.id}.mp3`) : '';

    return `
      <div class="section-head">
        <div>
          <div class="section-kicker mono">N4–N3 BRIDGE · PODCASTS & GRADED READING</div>
          <h1 class="section-title">N4–N3 进阶精读短文与真人日语播客</h1>
          <p class="section-desc">从初级1平滑过渡到真实语境：精选可直连收听或下载到本地的 N5–N3 真人播客，以及带高亮词弹窗与语法精讲的分级短文。</p>
        </div>
        <div class="subtabs" style="margin:0">
          <button class="subtab" type="button" data-listen-tab="textbook">初级1 · 25课原版音频与课文</button>
          <button class="subtab active" type="button" data-listen-tab="n3">N4–N3 进阶精读 & 真人播客</button>
        </div>
      </div>

      <section class="textbook-section">
        <div class="textbook-section-head">
          <div><span class="badge badge-g3">N4–N3 精读短文</span> <strong style="margin-left:8px">点击高亮词汇查词性与变形 · 逐句点读</strong></div>
          <div class="chip-row">
            <button class="pos-chip ${state.listenHideJp ? 'active' : ''}" type="button" data-listen-toggle="hideJp">${state.listenHideJp ? '日文已遮罩' : '盲听遮罩'}</button>
            <button class="pos-chip ${state.listenHideZh ? 'active' : ''}" type="button" data-listen-toggle="hideZh">${state.listenHideZh ? '中文已隐藏' : '隐藏中文'}</button>
            <button class="pos-chip ${state.listenHighlight ? 'active' : ''}" type="button" data-listen-toggle="highlight">重点词高亮</button>
          </div>
        </div>

        <div class="chip-row" style="margin-bottom:16px">
          ${passages.map(p => `<button class="chip ${curPassage && curPassage.id === p.id ? 'active' : ''}" type="button" data-n3-passage="${esc(p.id)}">[${esc(p.level)}] ${esc(p.title)}</button>`).join('')}
        </div>

        ${curPassage ? `
          <div style="margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
            <div>
              <h2 style="margin:0;font-size:19px" class="jp">${esc(curPassage.jpTitle)}</h2>
              <p style="margin:4px 0 0;font-size:13px;color:var(--ink-secondary)">${esc(curPassage.summary)}</p>
            </div>
            <button class="btn btn-sm btn-primary" type="button" data-seq-read="n3_passage">${ICONS.speaker} 逐句连读全文</button>
          </div>

          <div class="script-list" style="margin-bottom:18px">
            ${(curPassage.sentences || []).map((s, i) => `<div class="script-line" data-seq-line="n3_passage:${i}">
              <button class="speak-btn sm" type="button" data-speak="${esc(s.kana || s.jp)}" title="朗读此句">${ICONS.speaker}</button>
              <div class="mono" style="font-size:12px;color:var(--ink-muted);padding-top:4px;min-width:18px">${i + 1}.</div>
              <div class="script-body">
                <div class="script-jp jp ${state.listenHideJp ? 'blind-hidden' : ''}" data-peek-toggle="1">${highlightJapaneseText(s.jp, curPassage.glossary, state.listenHighlight)}</div>
                ${state.listenShowKana && s.kana ? `<div class="script-kana jp ${state.listenHideJp ? 'blind-hidden' : ''}" data-peek-toggle="1">${esc(s.kana)}</div>` : ''}
                <div class="script-zh ${state.listenHideZh ? 'blind-hidden' : ''}" data-peek-toggle="1">${esc(s.zh)}</div>
              </div>
            </div>`).join('')}
          </div>

          <div>
            <div style="font-size:13px;font-weight:600;margin-bottom:8px">本篇重点语法（适合初级1 → N3 过渡）</div>
            <div class="grammar-grid">
              ${(curPassage.grammarPoints || []).map(gp => `<div class="grammar-card">
                <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">
                  <span class="badge badge-amber">${esc(gp.level || 'N4–N3')}</span>
                  <strong class="jp" style="font-size:14px">${esc(gp.pattern)}</strong>
                </div>
                <p class="grammar-explain">${esc(gp.explain)}</p>
                <div class="example-row">
                  <button class="speak-btn sm" type="button" data-speak="${esc(gp.example)}">${ICONS.speaker}</button>
                  <div class="example-jp jp">${esc(gp.example)}</div>
                </div>
              </div>`).join('')}
            </div>
          </div>
        ` : ''}
      </section>

      <section class="textbook-section">
        <div class="textbook-section-head">
          <div><span class="badge badge-g1">真人播客</span> <strong style="margin-left:8px">Japanese with Shun（支持在线收听 / 本地下载离线听）</strong></div>
          <div class="chip-row">
            ${[0.75, 1.0, 1.25, 1.5].map(r => `<button class="pos-chip ${state.listenRate === r ? 'active' : ''}" type="button" data-listen-rate="${r}">${r}×</button>`).join('')}
          </div>
        </div>

        <div class="chip-row" style="margin-bottom:14px">
          ${podcasts.map(pd => `<button class="chip ${curPod && curPod.id === pd.id ? 'active' : ''}" type="button" data-n3-pod="${esc(pd.id)}">[${esc(pd.level)}] ${esc(pd.title)} (${esc(pd.duration)})</button>`).join('')}
        </div>

        ${curPod ? `
          <div class="audio-deck" style="margin-bottom:14px;background:var(--bg)">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px">
              <div>
                <span class="badge badge-g1">${esc(curPod.level)}</span>
                <strong style="margin-left:6px">${esc(curPod.title)}</strong>
                <span class="jp" style="font-size:13px;color:var(--ink-secondary);margin-left:6px">${esc(curPod.jpTitle)}</span>
              </div>
              <span class="mono" style="font-size:12px;color:var(--ink-muted)">时长 ${esc(curPod.duration)} · ${esc(curPod.series)}</span>
            </div>
            ${renderAudioSourceBar(curPod.mp3, curPod.id + '.mp3')}
            <p style="margin:6px 0 8px;font-size:13px;color:var(--ink-secondary)">${esc(curPod.summary)}</p>
            <audio id="podcast-audio-el" class="audio-player-native" controls playsinline preload="metadata" src="${esc(podSrc)}"></audio>
            <div id="podcast-audio-status" class="audio-live-status" style="display:none"></div>
            ${state.listenAudioError && state.listenSource === 'local' ? `
              <div class="audio-offline-warn">
                <span>未在本地 ./audio/podcasts/ 找到 ${esc(curPod.id)}.mp3。请运行「下载全部音频到本地.bat」选 [2]，或切回在线播放。</span>
                <button class="btn btn-sm" type="button" data-listen-source="online">切回在线直连</button>
              </div>
            ` : ''}
          </div>

          ${curPod.script && curPod.script.length ? `
            <div style="margin-bottom:16px">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px">
                <div>
                  <span class="badge badge-amber">本集精编双语口语稿</span>
                  <span style="font-size:12px;color:var(--ink-muted);margin-left:6px">含本集全部核心语法与高亮词（海外原版 MP3 若缓冲较慢，可直接点此秒播连读；原版完整逐字 PDF 需在作者 Patreon 获取）</span>
                </div>
                <button class="btn btn-sm btn-primary" type="button" data-seq-read="pod_script">${ICONS.speaker} 连读本集文稿</button>
              </div>
              <div class="script-list">
                ${curPod.script.map((s, i) => `<div class="script-line" data-seq-line="pod_script:${i}">
                  <button class="speak-btn sm" type="button" data-speak="${esc(s.kana || s.jp)}" title="朗读此句">${ICONS.speaker}</button>
                  <div class="mono" style="font-size:12px;color:var(--ink-muted);padding-top:4px;min-width:18px">${i + 1}.</div>
                  <div class="script-body">
                    <div class="script-jp jp ${state.listenHideJp ? 'blind-hidden' : ''}" data-peek-toggle="1">${highlightJapaneseText(s.jp, curPod.keywords, state.listenHighlight)}</div>
                    ${state.listenShowKana && s.kana ? `<div class="script-kana jp ${state.listenHideJp ? 'blind-hidden' : ''}" data-peek-toggle="1">${esc(s.kana)}</div>` : ''}
                    <div class="script-zh ${state.listenHideZh ? 'blind-hidden' : ''}" data-peek-toggle="1">${esc(s.zh)}</div>
                  </div>
                </div>`).join('')}
              </div>
            </div>
          ` : ''}

          <div class="grammar-grid" style="margin-bottom:14px">
            ${(curPod.focusGrammar || []).map(fg => `<div class="grammar-card">
              <div class="grammar-pattern jp">${esc(fg.pattern)}</div>
              <p class="grammar-explain">${esc(fg.explain)}</p>
              <div class="example-row">
                <button class="speak-btn sm" type="button" data-speak="${esc(fg.example)}">${ICONS.speaker}</button>
                <div class="example-jp jp">${esc(fg.example)}</div>
              </div>
            </div>`).join('')}
          </div>

          <div>
            <div style="font-size:13px;font-weight:600;margin-bottom:8px">本集高频听辨词汇（点击查看详情与变形）</div>
            <div class="chip-row">
              ${(curPod.keywords || []).map((kw, idx) => {
                const refKey = `podkw:${curPod.id}:${idx}`;
                EXTRA_LOOKUP[refKey] = kw;
                return `<button class="btn btn-sm" type="button" data-word-detail="${esc(refKey)}">
                  <span class="jp" style="font-weight:600">${esc(kw.display)}</span>
                  <span style="color:var(--ink-secondary)">${esc(kw.zh)}</span>
                </button>`;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </section>
    `;
  }

  // ---------- View 7: Lessons Browser (Multi-select POS) ----------

  function renderLessonsView() {
    const baseList = state.activeLesson === 0 ? VOCAB.slice() : VOCAB.filter(w => w.lesson === state.activeLesson);
    const posCounts = {};
    for (const w of baseList) posCounts[w.pos] = (posCounts[w.pos] || 0) + 1;

    let list = baseList.slice();
    if (state.lessonPosSelected.length > 0) {
      const selSet = new Set(state.lessonPosSelected);
      list = list.filter(w => selSet.has(w.pos));
    }
    if (state.lessonOnlyStarred) list = list.filter(w => getRecord(w.id).star);
    const q = state.lessonSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(w =>
        (w.display || '').toLowerCase().includes(q) ||
        (w.kana || '').toLowerCase().includes(q) ||
        (w.romaji || '').toLowerCase().includes(q) ||
        (w.zh || '').toLowerCase().includes(q) ||
        (w.en || '').toLowerCase().includes(q)
      );
    }

    return `
      <div class="section-head">
        <div>
          <div class="section-kicker mono">TEXTBOOK INDEX · LESSONS 01–25</div>
          <h1 class="section-title">${state.activeLesson === 0 ? '全部 25 课总词表' : `第 ${state.activeLesson} 课 单词表`}</h1>
          <p class="section-desc">支持按课次与<strong>多选词性</strong>组合筛选，一键刷本课闪卡、听写或听原版课文音频。</p>
        </div>
        <div class="chip-row">
          ${state.activeLesson > 0 ? `<button class="btn btn-primary" type="button" data-goto-listen="${state.activeLesson}">听第 ${state.activeLesson} 课课文音频</button>` : ''}
          <button class="btn ${state.activeLesson === 0 ? 'btn-primary' : ''}" type="button" data-start-dict="${state.activeLesson === 0 ? 'all' : 'lesson:' + state.activeLesson}">听写本课</button>
          ${state.activeLesson > 0 && VOCAB.some(v => v.verbGroup && v.lesson === state.activeLesson) ? `<button class="btn" type="button" data-drill-lesson-verbs="${state.activeLesson}">遮罩默写本课动词</button>` : ''}
          <button class="btn" type="button" data-start-study="${state.activeLesson === 0 ? 'all' : 'lesson:' + state.activeLesson}">闪卡</button>
        </div>
      </div>

      <div class="lesson-pills">
        <button class="lesson-pill ${state.activeLesson === 0 ? 'active' : ''}" type="button" data-select-lesson="0">
          <div class="lesson-pill-num">全部</div>
          <div class="lesson-pill-meta mono">${VOCAB.length} 词</div>
        </button>
        ${Array.from({ length: 25 }, (_, i) => i + 1).map(l => {
          const lw = VOCAB.filter(w => w.lesson === l);
          const done = lw.filter(w => getRecord(w.id).lv === 3).length;
          return `<button class="lesson-pill ${state.activeLesson === l ? 'active' : ''}" type="button" data-select-lesson="${l}">
            <div class="lesson-pill-num">第 ${l} 课</div>
            <div class="lesson-pill-meta mono">${done}/${lw.length}</div>
          </button>`;
        }).join('')}
      </div>

      <div class="pos-filter-bar">
        <span class="dictation-label">词性多选：</span>
        <button class="pos-chip ${state.lessonPosSelected.length === 0 ? 'active' : ''}" type="button" data-pos-clear="1">
          全部 <span class="pos-chip-cnt mono">${baseList.length}</span>
        </button>
        ${ALL_POS.filter(p => posCounts[p] > 0).map(p => {
          const active = state.lessonPosSelected.includes(p);
          return `<button class="pos-chip ${active ? 'active' : ''}" type="button" data-pos-toggle="${esc(p)}">
            ${active ? '✓ ' : ''}${esc(p)} <span class="pos-chip-cnt mono">${posCounts[p]}</span>
          </button>`;
        }).join('')}
      </div>

      <div class="toolbar">
        <div class="chip-row">
          <input class="search-input" id="lesson-search-input" type="search" placeholder="搜索汉字 / 假名 / 罗马音 / 中文..." value="${esc(state.lessonSearch)}">
          <button class="chip ${state.lessonOnlyStarred ? 'active' : ''}" type="button" data-toggle-lesson-star="1">仅看收藏</button>
        </div>
        <span class="mono" style="font-size:13px;color:var(--ink-secondary)">当前显示 ${list.length} 词</span>
      </div>

      ${list.length
        ? (list.every(w => !!w.forms) ? renderStandardVerbTable(list) : `<div class="word-list">${list.map(w => renderWordRow(w, false)).join('')}</div>`)
        : '<div class="empty-box">没有找到匹配的词条</div>'}
    `;
  }

  // ---------- View 8: Quiz ----------

  function buildQuizSession() {
    if (state.quizType === 'particle') {
      const picked = shuffle(REF.particleQuiz || []).slice(0, Math.min(state.quizCount, (REF.particleQuiz || []).length));
      const questions = picked.map(pq => ({
        type: 'particle', pq, answerTts: pq.kana || pq.full,
        options: shuffle(pq.opts).map(o => ({ text: o, sub: '', isCorrect: o === pq.ans })),
      }));
      state.quizSession = { questions, index: 0, score: 0, answered: false, selectedIdx: -1, wrongs: [] };
      return;
    }

    let pool = getWordsByScope(state.quizScope);
    if (state.quizType === 'verb_conj') pool = pool.filter(w => !!w.verbGroup && !!w.forms);
    if (pool.length < 4) {
      showToast('该范围可用词条不足 4 个，已自动切换为全书范围');
      pool = state.quizType === 'verb_conj' ? ALL_WORDS.filter(w => !!w.verbGroup) : ALL_WORDS.slice();
    }
    const picked = shuffle(pool).slice(0, Math.min(state.quizCount, pool.length));
    const formKeys = ['dict', 'te', 'nai', 'ta'];

    const questions = picked.map(w => {
      if (state.quizType === 'verb_conj') {
        const targetKey = formKeys[Math.floor(Math.random() * formKeys.length)];
        const targetMeta = VERB_FORM_META.find(m => m.key === targetKey);
        const correctForm = w.forms[targetKey];
        const distractors = [];
        const usedText = new Set([correctForm.text]);
        for (const fk of ['dict', 'te', 'nai', 'ta']) {
          if (fk !== targetKey && !usedText.has(w.forms[fk].text)) {
            usedText.add(w.forms[fk].text);
            distractors.push({ text: w.forms[fk].text, sub: w.forms[fk].kana, isCorrect: false });
          }
        }
        const otherVerbs = shuffle(ALL_WORDS.filter(v => v.verbGroup && v.id !== w.id));
        for (const ov of otherVerbs) {
          if (distractors.length >= 3) break;
          const f = ov.forms[targetKey];
          if (!usedText.has(f.text)) {
            usedText.add(f.text);
            distractors.push({ text: f.text, sub: f.kana, isCorrect: false });
          }
        }
        return {
          word: w, type: 'verb_conj', targetKey, targetLabel: targetMeta.label,
          answerTts: (correctForm.kana || correctForm.text).replace(/\s+/g, ''),
          options: shuffle([{ text: correctForm.text, sub: correctForm.kana, isCorrect: true }, ...distractors.slice(0, 3)]),
        };
      }

      const others = shuffle(ALL_WORDS.filter(o => o.id !== w.id && o.zh !== w.zh)).slice(0, 3);
      return {
        word: w, type: state.quizType, answerTts: w.tts || w.kana,
        options: shuffle([
          { text: state.quizType === 'audio' ? `${w.display} · ${w.zh}` : w.zh, sub: state.quizType === 'audio' ? w.kana : '', isCorrect: true },
          ...others.map(o => ({ text: state.quizType === 'audio' ? `${o.display} · ${o.zh}` : o.zh, sub: state.quizType === 'audio' ? o.kana : '', isCorrect: false })),
        ]),
      };
    });

    state.quizSession = { questions, index: 0, score: 0, answered: false, selectedIdx: -1, wrongs: [] };
  }

  function renderQuizView() {
    const qs = state.quizSession;
    if (!qs) {
      return `
        <div class="quiz-card">
          <div class="section-kicker mono">ACTIVE RECALL QUIZ</div>
          <h1 class="section-title" style="margin-bottom:6px">单词、变形与助词专项测验</h1>
          <p class="section-desc" style="margin-bottom:22px">支持看词选义、听音辨词、动词变形与高频助词填空；想动笔默写请前往顶栏「听写练习」。</p>

          <div class="setting-row">
            <div><div class="setting-title">测验题型</div><div class="setting-desc">包含助词填空与动词变形专项</div></div>
            <select class="select-input" id="quiz-type-select">
              <option value="jp2zh" ${state.quizType === 'jp2zh' ? 'selected' : ''}>看日文选中文</option>
              <option value="audio" ${state.quizType === 'audio' ? 'selected' : ''}>听发音辨单词</option>
              <option value="verb_conj" ${state.quizType === 'verb_conj' ? 'selected' : ''}>动词变形测验（原形/て/ない/た）</option>
              <option value="particle" ${state.quizType === 'particle' ? 'selected' : ''}>助词填空测验（は/が/を/に/で/へ）</option>
            </select>
          </div>
          ${state.quizType !== 'particle' ? `<div class="setting-row">
            <div><div class="setting-title">出题范围</div><div class="setting-desc">支持课本与实用情景拓展词库</div></div>
            <select class="select-input" id="quiz-scope-select">${renderScopeOptions(state.quizScope)}</select>
          </div>` : ''}
          <div class="setting-row">
            <div><div class="setting-title">题目数量</div></div>
            <select class="select-input" id="quiz-count-select">
              ${[10, 15, 20, 24].map(n => `<option value="${n}" ${state.quizCount === n ? 'selected' : ''}>${n} 题</option>`).join('')}
            </select>
          </div>
          <div style="margin-top:22px">
            <button class="btn btn-primary" type="button" data-quiz-begin="1" style="width:100%;height:42px">开始测验</button>
          </div>
        </div>
      `;
    }

    if (qs.index >= qs.questions.length) {
      const rate = Math.round((qs.score / qs.questions.length) * 100);
      return `<div class="quiz-card">
        <div style="text-align:center;padding:8px 0 18px">
          <div class="section-kicker mono">QUIZ COMPLETE</div>
          <div style="font-size:44px;font-weight:700;margin:6px 0" class="mono">${qs.score} / ${qs.questions.length}</div>
          <p style="color:var(--ink-secondary);margin:0">正确率 ${rate}%</p>
        </div>
        ${qs.wrongs.length ? `
          <div style="border-top:1px solid var(--hairline);padding-top:16px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
              <strong>本次错题 (${qs.wrongs.length})</strong>
              ${qs.wrongs[0] && qs.wrongs[0].id ? '<button class="btn btn-sm" type="button" data-star-wrongs="1">一键收藏全部错题</button>' : ''}
            </div>
            <div class="word-list">
              ${qs.wrongs.map(item => item.id ? renderWordRow(item, false) : `
                <div class="word-row">
                  <div style="font-weight:600" class="jp">${esc(item.full)}</div>
                  <div style="font-size:13px;color:var(--ink-secondary);margin-top:4px">${esc(item.exp)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : '<div class="empty-box" style="padding:24px">全对！掌握非常扎实。</div>'}
        <div class="chip-row" style="justify-content:center;margin-top:20px">
          <button class="btn btn-primary" type="button" data-quiz-begin="1">再来一组</button>
          <button class="btn" type="button" data-quiz-config="1">更改范围/题型</button>
        </div>
      </div>`;
    }

    const q = qs.questions[qs.index];
    const w = q.word;
    const pct = Math.round((qs.index / qs.questions.length) * 100);

    return `<div class="quiz-card">
      <div class="flashcard-top" style="margin-bottom:12px">
        <span class="mono" style="font-size:13px;color:var(--ink-secondary)">第 ${qs.index + 1} / ${qs.questions.length} 题 · 得分 ${qs.score}</span>
        <button class="btn btn-sm" type="button" data-quiz-config="1">退出</button>
      </div>
      <div class="progress-bar" style="margin:0 0 22px"><div class="progress-fill" style="width:${pct}%"></div></div>

      <div style="text-align:center">
        ${q.type === 'particle' ? `
          <div style="margin-bottom:8px"><span class="badge badge-amber">助词填空</span></div>
          <div class="jp" style="font-size:26px;font-weight:600;line-height:1.5">${esc(qs.answered ? q.pq.full : q.pq.q)}</div>
          ${qs.answered ? `<div class="flashcard-note" style="margin-top:12px">${esc(q.pq.exp)}</div>` : ''}
        ` : q.type === 'audio' ? `
          <div style="font-size:13px;color:var(--ink-secondary);margin-bottom:14px">听发音，选出正确的单词与释义</div>
          <button class="btn btn-primary" id="quiz-speak-btn" type="button" data-speak="${esc(q.answerTts)}" style="height:46px;padding:0 24px">
            ${ICONS.speaker} 播放发音
          </button>
        ` : q.type === 'verb_conj' ? `
          <div style="margin-bottom:8px">${verbGroupBadge(w.verbGroup)} <span class="badge badge-amber" style="margin-left:6px">请选出：${esc(q.targetLabel)}</span></div>
          <div class="jp" style="font-size:34px;font-weight:600">${esc(w.forms.masu.text)}</div>
          <div style="font-size:14px;color:var(--ink-secondary);margin-top:4px">${esc(w.forms.masu.kana)} · ${esc(w.zh)}</div>
          <div style="margin-top:10px"><button class="btn btn-sm" id="quiz-speak-btn" type="button" data-speak="${esc(w.forms.masu.kana)}">${ICONS.speaker} 听ます形</button></div>
        ` : `
          <div class="jp" style="font-size:14px;color:var(--ink-secondary);min-height:20px">${w.kanji && w.kanji !== w.kana ? esc(w.kana) : ''}</div>
          <div class="jp" style="font-size:36px;font-weight:600;margin:4px 0">${esc(w.display)}</div>
          <div style="margin-top:8px"><button class="btn btn-sm" id="quiz-speak-btn" type="button" data-speak="${esc(q.answerTts)}">${ICONS.speaker} 发音</button></div>
        `}
      </div>

      <div class="quiz-options">
        ${q.options.map((opt, idx) => {
          let cls = 'quiz-opt';
          if (qs.answered) {
            if (opt.isCorrect) cls += ' correct';
            else if (idx === qs.selectedIdx) cls += ' wrong';
          }
          return `<button class="${cls}" type="button" data-quiz-opt="${idx}" ${qs.answered ? 'disabled' : ''}>
            <div class="${q.type !== 'jp2zh' ? 'jp' : ''}">${esc(opt.text)}</div>
            ${opt.sub ? `<div class="jp" style="font-size:12px;opacity:.75;margin-top:2px">${esc(opt.sub)}</div>` : ''}
          </button>`;
        }).join('')}
      </div>

      ${qs.answered ? `<div style="margin-top:20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <button class="btn btn-sm" type="button" data-speak="${esc(q.answerTts)}">${ICONS.speaker} 重听正确答案 (R)</button>
        <button class="btn btn-primary" type="button" data-quiz-next="1">${qs.index + 1 === qs.questions.length ? '查看成绩' : '下一题 (Enter) →'}</button>
      </div>` : `<div class="kbd-hint" style="margin-top:14px"><span><kbd>1</kbd>–<kbd>4</kbd> 选答案</span><span><kbd>R</kbd> 重听发音</span></div>`}
    </div>`;
  }

  // ---------- View 9: Ebbinghaus Spaced Review & Error Words Center (NEW!) ----------

  function buildReviewQueue(mode) {
    const now = Date.now();
    let list = [];
    if (mode === 'due') {
      list = ALL_WORDS.filter(w => {
        const r = getRecord(w.id);
        return r.touched && r.due && r.due <= now && !(r.err === 0 && r.gold >= 4);
      });
    } else if (mode === 'err') {
      list = ALL_WORDS.filter(w => getRecord(w.id).err > 0);
    } else if (mode === 'learning') {
      list = ALL_WORDS.filter(w => {
        const r = getRecord(w.id);
        return r.touched && !(r.err === 0 && r.gold >= 4);
      });
    }
    // Sort: highest error dots first -> lowest gold dots -> earliest due timestamp
    list.sort((a, b) => {
      const ra = getRecord(a.id), rb = getRecord(b.id);
      if (ra.err !== rb.err) return rb.err - ra.err;
      if (ra.gold !== rb.gold) return ra.gold - rb.gold;
      return (ra.due || 0) - (rb.due || 0);
    });
    state.reviewQueueMode = mode;
    state.reviewQueue = list;
    state.reviewIndex = 0;
    state.reviewFlipped = false;
    state.reviewSessionDone = 0;
    if (window.MinnaAudio && window.MinnaAudio.preload && list.length) {
      window.MinnaAudio.preload(list.slice(0, 4));
    }
  }

  function autoSpeakReviewCard() {
    if (state.view !== 'review' || state.reviewSubtab !== 'session' || state.reviewCarryMode !== 'flashcard') return;
    const w = state.reviewQueue[state.reviewIndex];
    if (!w) return;
    if (window.MinnaAudio && window.MinnaAudio.preload) {
      window.MinnaAudio.preload(state.reviewQueue.slice(state.reviewIndex, state.reviewIndex + 4));
    }
    if (!window.MinnaAudio.getSettings().autoPlay) return;
    setTimeout(() => speakText(w.tts || w.kana, document.getElementById('review-speak-btn'), null, w.id), 90);
  }

  function handleReviewDecision(passed) {
    const w = state.reviewQueue[state.reviewIndex];
    if (!w) return;
    if (passed) {
      const res = passReview(w.id);
      state.reviewSessionDone++;
      if (res.event === 'mastered') showToast(`★ 「${w.display}」集满 4 个小黄点，已记牢！`);
      else if (res.event === 'cleared_all_err') showToast(`小灰点已清零！下次复习：${res.eb.label}（开始攒小黄点）`);
      else if (res.event === 'clear_err') showToast(`消掉 1 个小灰点（剩 ${res.rec.err} 个）· 下次复习：${res.eb.label}`);
      else showToast(`记牢点 +1（${res.rec.gold}/4 小黄点）· 下次复习：${res.eb.label}`);
    } else {
      const res = addErrorDot(w.id);
      state.reviewSessionDone++;
      // Re-insert 3 cards later in this session to reinforce immediately
      const insertAt = Math.min(state.reviewIndex + 4, state.reviewQueue.length);
      state.reviewQueue.splice(insertAt, 0, w);
      showToast(`错误点 +1（${res.rec.err}/4 小灰点）· 稍后重考，下次复习：${res.eb.label}`);
    }
    state.reviewIndex++;
    state.reviewFlipped = false;
    render();
    autoSpeakReviewCard();
  }

  function renderReviewView() {
    const st = computeStats();
    const now = Date.now();

    const statsStrip = `<section class="review-stats-5">
      <button class="stat-card" type="button" style="text-align:left" data-review-jump="session:due">
        <div class="stat-label">到期应复习</div>
        <div class="stat-value mono" style="color:${st.due ? 'var(--bad)' : 'var(--ok)'}">${st.due}<span class="stat-unit">词</span></div>
      </button>
      <button class="stat-card" type="button" style="text-align:left" data-review-jump="browse:err">
        <div class="stat-label">错词（有小灰点）</div>
        <div class="stat-value mono">${st.errCount}<span class="stat-unit">词</span></div>
      </button>
      <button class="stat-card" type="button" style="text-align:left" data-review-jump="browse:learning">
        <div class="stat-label">巩固中（攒小黄点）</div>
        <div class="stat-value mono">${st.learningCount}<span class="stat-unit">词</span></div>
      </button>
      <button class="stat-card" type="button" style="text-align:left" data-review-jump="browse:mastered">
        <div class="stat-label">已记牢（满 4 黄点）</div>
        <div class="stat-value mono" style="color:var(--amber)">${st.allMastered}<span class="stat-unit">词</span></div>
      </button>
      <button class="stat-card" type="button" style="text-align:left" data-review-jump="browse:untouched">
        <div class="stat-label">还没背（未交互）</div>
        <div class="stat-value mono">${st.untouchedCount}<span class="stat-unit">词</span></div>
      </button>
    </section>`;

    let body = '';
    if (state.reviewSubtab === 'session') {
      if (!state.reviewQueue.length && state.reviewSessionDone === 0) {
        buildReviewQueue(st.due > 0 ? 'due' : (st.errCount > 0 ? 'err' : 'learning'));
      }
      const total = state.reviewQueue.length;

      const carrierBar = `<div class="toolbar" style="margin-bottom:14px">
        <div class="chip-row">
          <button class="chip ${state.reviewQueueMode === 'due' ? 'active' : ''}" type="button" data-review-start="due">到期应复习 (${st.due})</button>
          <button class="chip ${state.reviewQueueMode === 'err' ? 'active' : ''}" type="button" data-review-start="err">全部错词 (${st.errCount})</button>
          <button class="chip ${state.reviewQueueMode === 'learning' ? 'active' : ''}" type="button" data-review-start="learning">全部待巩固 (${st.errCount + st.learningCount})</button>
        </div>
        <div class="chip-row">
          <span style="font-size:12px;color:var(--ink-secondary)">复习方式：</span>
          <button class="pos-chip ${state.reviewCarryMode === 'batch_table' ? 'active' : ''}" type="button" data-review-carry="batch_table">批量遮罩默写表</button>
          <button class="pos-chip" type="button" data-review-to-dict="1" ${total === 0 ? 'disabled' : ''}>转入报听写 (${total})</button>
          <button class="pos-chip ${state.reviewCarryMode === 'flashcard' ? 'active' : ''}" type="button" data-review-carry="flashcard">闪卡逐词</button>
        </div>
      </div>`;

      if (state.reviewCarryMode === 'batch_table' && total > 0) {
        const qVerbsCnt = state.reviewQueue.filter(w => !!w.forms).length;
        const qNonVerbsCnt = state.reviewQueue.length - qVerbsCnt;
        const isMixedQueue = qVerbsCnt > 0 && qNonVerbsCnt > 0;
        let filteredQueue = state.reviewQueue;
        if (isMixedQueue && state.reviewBatchPosMode === 'verbs') filteredQueue = state.reviewQueue.filter(w => !!w.forms);
        else if (isMixedQueue && state.reviewBatchPosMode === 'nonverbs') filteredQueue = state.reviewQueue.filter(w => !w.forms);
        const batch = filteredQueue.slice(0, 30);
        const batchIds = new Set(batch.map(w => w.id));
        const hasVerbs = batch.some(w => !!w.forms);
        const hasNonVerbs = batch.some(w => !w.forms);
        const isVis = (id, col) => !!state.reviewBatchCols[col] || !!state.reviewBatchRevealed[`${id}:${col}`];
        const markedKeys = Object.keys(state.reviewBatchMarked).filter(k => state.reviewBatchMarked[k] && batchIds.has(k.split(':')[0]));
        const markedWords = new Set(markedKeys.map(k => k.split(':')[0])).size;
        const touchedBatch = batch.filter(w => !!state.reviewBatchTouched[w.id]);

        const activeCols = hasVerbs ? VERB_COLS : [
          { key: 'zh', label: '中文释义' },
          { key: 'group', label: '词性' },
          { key: 'dict', label: '日文词条' },
          { key: 'masu', label: '假名读音' },
        ];
        const anyHidden = activeCols.some(c => !state.reviewBatchCols[c.key]);

        body = `
          ${carrierBar}
          <section class="dictation-panel">
            <div class="dictation-row">
              <div class="chip-row">
                <span class="dictation-label">默写预设：</span>
                <button class="btn btn-sm" type="button" data-rb-preset="all">全部显示</button>
                <button class="btn btn-sm" type="button" data-rb-preset="only_zh">${hasVerbs ? '看中文 → 默写全变形' : '看中文 → 默写日文'}</button>
                <button class="btn btn-sm" type="button" data-rb-preset="only_dict">${hasVerbs ? '看原形 → 默写变形与中文' : '看日文 → 默写中文'}</button>
                ${hasVerbs ? `<button class="btn btn-sm" type="button" data-rb-preset="only_masu">看ます形 → 默写变形与中文</button>` : ''}
                <button class="btn btn-sm" type="button" data-rb-preset="none">全遮罩听写</button>
              </div>
              <div class="chip-row">
                ${touchedBatch.length > 0 ? `<span class="badge badge-ok mono">已交互 ${touchedBatch.length} 词</span><button class="btn btn-sm" type="button" data-rb-clear-touched="1">清零交互</button>` : ''}
                ${markedKeys.length > 0 ? `<span class="badge badge-bad mono">已红标 ${markedKeys.length} 格 / ${markedWords} 词</span><button class="btn btn-sm" type="button" data-rb-clear-red="1">清空红标</button>` : ''}
                ${anyHidden ? `<button class="btn btn-sm btn-primary" type="button" data-rb-reveal-all="1">全部揭晓</button><button class="btn btn-sm" type="button" data-rb-remask="1">重新遮罩</button>` : ''}
                <button class="btn btn-sm btn-pass-today" type="button" data-rb-pass-today="1" ${touchedBatch.length === 0 ? 'disabled' : ''} title="${touchedBatch.length === 0 ? '请先在下方点击揭晓、标红、点读或点圆点' : '仅结算本次实际交互过的 ' + touchedBatch.length + ' 词'}">✓ 今日已过（已交互 ${touchedBatch.length} 词）</button>
              </div>
            </div>
            <div class="dictation-row">
              <div class="chip-row">
                <span class="dictation-label">自定义显示列：</span>
                ${activeCols.map(c => `<button class="pos-chip ${state.reviewBatchCols[c.key] ? 'active' : ''}" type="button" data-rb-col="${c.key}">${state.reviewBatchCols[c.key] ? '✓ ' : ''}${c.label}</button>`).join('')}
              </div>
              ${isMixedQueue ? `<div class="chip-row">
                <span class="dictation-label">词性分组：</span>
                <button class="pos-chip ${state.reviewBatchPosMode === 'all' ? 'active' : ''}" type="button" data-rb-pos="all">全部 (${state.reviewQueue.length})</button>
                <button class="pos-chip ${state.reviewBatchPosMode === 'verbs' ? 'active' : ''}" type="button" data-rb-pos="verbs">仅动词 (${qVerbsCnt})</button>
                <button class="pos-chip ${state.reviewBatchPosMode === 'nonverbs' ? 'active' : ''}" type="button" data-rb-pos="nonverbs">仅非动词 (${qNonVerbsCnt})</button>
              </div>` : `<span style="font-size:12px;color:var(--ink-muted)">与「动词变形总表」完全一致：点1下揭晓并朗读 → 再点1下红色高光标错；仅结算本次实际交互过的词。</span>`}
            </div>
          </section>

          <div class="verb-table-wrap">
            <table class="verb-table">
              <thead>
                <tr>
                  <th style="width:44px">听</th>
                  <th>中文释义 / 来源</th>
                  <th>${hasNonVerbs ? '分类 / 词性' : '分类'}</th>
                  ${hasVerbs ? `
                    <th>${hasNonVerbs ? '原形 (辞书形/词条)' : '原形 (辞书形)'}</th>
                    <th>ます形</th>
                    <th>て形</th>
                    <th>ない形</th>
                    <th>た形</th>
                  ` : `
                    <th>日文词条</th>
                    <th>假名读音</th>
                  `}
                  <th style="width:118px">错误/记牢</th>
                  ${anyHidden ? '<th style="width:74px">行操作</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${batch.map(w => {
                  const zhKey = `${w.id}:zh`;
                  const grpKey = `${w.id}:group`;
                  const rowTouched = !!state.reviewBatchTouched[w.id];
                  const rowCols = w.forms ? VERB_COLS : (hasVerbs ? [{ key: 'zh' }, { key: 'group' }, { key: 'dict' }] : activeCols);
                  const rowAllVisible = rowCols.every(c => isVis(w.id, c.key));
                  const spkMain = w.forms ? w.forms.masu.kana : (w.tts || w.kana || w.display);

                  return `<tr class="${rowTouched ? 'row-touched' : ''}">
                    <td><button class="speak-btn sm" type="button" data-speak="${esc(spkMain)}" data-speak-id="${esc(w.id)}" title="点击发音">${ICONS.speaker}</button></td>
                    <td>
                      ${isVis(w.id, 'zh') ? `<button class="cell-clickable ${state.reviewBatchMarked[zhKey] ? 'cell-red-hl' : ''}" type="button" data-rb-red="${esc(zhKey)}" title="点击红色高光标错 / 再点取消">
                        <span style="font-weight:600">${esc(w.zh)}</span>
                        <span style="font-size:11px;color:var(--ink-muted)" class="mono">${w.lesson ? 'L' + String(w.lesson).padStart(2, '0') : '情景拓展'}</span>
                      </button>` : `<button class="mask-box" type="button" data-rb-reveal="${esc(zhKey)}">点击看释义</button>`}
                    </td>
                    <td>
                      ${isVis(w.id, 'group') ? `<button class="cell-clickable ${state.reviewBatchMarked[grpKey] ? 'cell-red-hl' : ''}" style="padding:3px 5px" type="button" data-rb-red="${esc(grpKey)}" title="点击红色高光标错 / 再点取消">
                        ${w.verbGroup ? verbGroupBadge(w.verbGroup) : `<span class="badge badge-neutral">${esc(w.pos)}</span>`}
                      </button>` : `<button class="mask-box" style="min-width:64px" type="button" data-rb-reveal="${esc(grpKey)}">${hasNonVerbs ? '词性' : '分类'}</button>`}
                    </td>
                    ${hasVerbs ? (w.forms ? VERB_FORM_META.map(m => {
                      const f = w.forms[m.key];
                      const ttsVal = (f.kana || f.text).replace(/\s+/g, '');
                      const cKey = `${w.id}:${m.key}`;
                      if (!isVis(w.id, m.key)) {
                        return `<td><button class="mask-box" type="button" data-rb-reveal="${esc(cKey)}" data-reveal-speak="${esc(ttsVal)}" data-reveal-speak-id="${esc(w.id + '_' + m.key)}">点击揭晓</button></td>`;
                      }
                      return `<td>
                        <button class="verb-cell-btn ${state.reviewBatchMarked[cKey] ? 'cell-red-hl' : ''}" type="button" data-rb-red="${esc(cKey)}" data-red-speak="${esc(ttsVal)}" data-red-speak-id="${esc(w.id + '_' + m.key)}" title="再点一下红色高光标错（同时朗读 ${esc(f.kana)}）">
                          <span class="verb-cell-main jp">${esc(f.text)}</span>
                          <span class="verb-cell-kana jp">${esc(f.kana)}</span>
                        </button>
                      </td>`;
                    }).join('') : `
                      <td>
                        ${isVis(w.id, 'dict') ? `<button class="verb-cell-btn ${state.reviewBatchMarked[`${w.id}:dict`] ? 'cell-red-hl' : ''}" type="button" data-rb-red="${esc(`${w.id}:dict`)}" data-red-speak="${esc(spkMain)}">
                          <span class="verb-cell-main jp">${esc(w.display)}</span>
                          <span class="verb-cell-kana jp">${esc(w.kana || '')}</span>
                        </button>` : `<button class="mask-box" type="button" data-rb-reveal="${esc(`${w.id}:dict`)}" data-reveal-speak="${esc(spkMain)}">点击揭晓</button>`}
                      </td>
                      <td colspan="4" style="color:var(--ink-muted);font-size:12px">
                        ${w.romaji ? `<span class="mono">${esc(w.romaji)}</span>` : ''}${w.note ? ` · ${esc(w.note)}` : '（非动词，无 5 态变形）'}
                      </td>
                    `) : `
                      <td>
                        ${isVis(w.id, 'dict') ? `<button class="verb-cell-btn ${state.reviewBatchMarked[`${w.id}:dict`] ? 'cell-red-hl' : ''}" type="button" data-rb-red="${esc(`${w.id}:dict`)}" data-red-speak="${esc(spkMain)}">
                          <span class="verb-cell-main jp">${esc(w.display)}</span>
                        </button>` : `<button class="mask-box" type="button" data-rb-reveal="${esc(`${w.id}:dict`)}" data-reveal-speak="${esc(spkMain)}">点击揭晓</button>`}
                      </td>
                      <td>
                        ${isVis(w.id, 'masu') ? `<button class="verb-cell-btn ${state.reviewBatchMarked[`${w.id}:masu`] ? 'cell-red-hl' : ''}" type="button" data-rb-red="${esc(`${w.id}:masu`)}" data-red-speak="${esc(spkMain)}">
                          <span class="verb-cell-main jp" style="font-weight:500">${esc(w.kana || w.display)}</span>
                          ${w.romaji ? `<span class="verb-cell-kana">${esc(w.romaji)}</span>` : ''}
                        </button>` : `<button class="mask-box" type="button" data-rb-reveal="${esc(`${w.id}:masu`)}" data-reveal-speak="${esc(spkMain)}">点击揭晓</button>`}
                      </td>
                    `}
                    <td>${renderDotWidget(w.id, { showTag: false })}</td>
                    ${anyHidden ? `<td><button class="btn btn-sm" type="button" data-rb-toggle-row="${esc(w.id)}">${rowAllVisible ? '遮罩' : '全显'}</button></td>` : ''}
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
          ${filteredQueue.length > 30 ? `<div style="text-align:center;margin-top:10px;font-size:12px;color:var(--ink-muted)">本批展示前 30 词（共 ${filteredQueue.length} 词），结算已交互词后自动刷新队列。</div>` : ''}
        `;
      } else {
        const w = state.reviewQueue[state.reviewIndex];
        const pct = total ? Math.round((state.reviewIndex / total) * 100) : 100;
        if (!w) {
          body = `<div class="study-shell">
            <div class="empty-box" style="padding:40px 24px">
              <h3 style="margin:0 0 8px;color:var(--ink)">${state.reviewSessionDone > 0 ? `本轮复习完成（共完成 ${state.reviewSessionDone} 次复习）` : '当前暂无到期的复习词'}</h3>
              <p style="margin:0 0 18px;font-size:14px">
                记忆曲线规则（最低 1 天间隔）：<strong>有小灰点先消灰点 → 灰点清零后每次记对 +1 小黄点 → 集满 4 个小黄点即记牢</strong>。<br>
                推荐顺序：<strong>先看情景读课文听音频 → 再用批量遮罩默写表 / 报听写巩固</strong>；任意页面点四圆点 +1 小灰点（PC右键/手机长按重置）。
              </p>
              <div class="chip-row" style="justify-content:center">
                ${st.due > 0 ? `<button class="btn btn-primary" type="button" data-review-start="due">默写到期词 (${st.due})</button>` : ''}
                ${st.errCount > 0 ? `<button class="btn btn-primary" type="button" data-review-start="err">默写全部错词 (${st.errCount})</button>` : ''}
                ${(st.errCount + st.learningCount) > 0 ? `<button class="btn" type="button" data-review-start="learning">提前巩固未记牢词 (${st.errCount + st.learningCount})</button>` : ''}
                <button class="btn btn-primary" type="button" data-nav="listening">① 读课文・听音频</button>
                <button class="btn" type="button" data-nav="verbs">② 动词遮罩默写</button>
                <button class="btn" type="button" data-nav="dictation">③ 手写听写练习</button>
                <button class="btn" type="button" data-review-subtab="logs">历史日志 (${state.dailyLogs.length})</button>
                <button class="btn" type="button" data-start-study="untouched" style="color:var(--ink-secondary)">闪卡看新词 (${st.untouchedCount})</button>
              </div>
            </div>
          </div>`;
        } else {
          const rec = getRecord(w.id);
          const hasKanjiDiff = w.kanji && w.kanji !== w.kana;
          const passPreview = rec.err > 1
            ? `消掉 1 个灰点（${rec.err} → ${rec.err - 1}），${computeEbbinghaus(rec.err - 1, 0).label}再复习`
            : rec.err === 1
            ? `清零全部灰点！${computeEbbinghaus(0, 0).label}开始攒小黄点`
            : rec.gold >= 3
            ? `集满 4 个小黄点 → 标记为「已记牢」！`
            : `记牢点 +1（${rec.gold} → ${rec.gold + 1} 小黄点），${computeEbbinghaus(0, rec.gold + 1).label}再复习`;
          const failNextErr = Math.min(4, rec.err + 1);
          const failPreview = `小灰点 → ${failNextErr}/4（清零黄点），${computeEbbinghaus(failNextErr, 0).label}再复习`;

          body = `<div class="study-shell">
            ${carrierBar}
            <div class="progress-bar" style="margin:0 0 16px"><div class="progress-fill" style="width:${pct}%"></div></div>
            <div class="flashcard">
              <div class="flashcard-top">
                <div class="chip-row">
                  ${w.lesson ? `<span class="badge badge-neutral mono">L${String(w.lesson).padStart(2, '0')}</span>` : '<span class="badge badge-amber">情景拓展</span>'}
                  ${w.verbGroup ? verbGroupBadge(w.verbGroup) : `<span class="badge badge-neutral">${esc(w.pos)}</span>`}
                  <span class="mono" style="font-size:12px;color:var(--ink-muted)">${state.reviewIndex + 1} / ${total}</span>
                </div>
                <div class="chip-row">${renderDotWidget(w.id, { large: true })}</div>
              </div>
              <div class="flashcard-center" data-review-flip="1">
                <div class="flashcard-kana jp">${hasKanjiDiff ? esc(w.kana) : ''}</div>
                <h2 class="flashcard-word jp">${esc(w.display)}</h2>
                <div class="flashcard-audio-row">
                  <button class="btn btn-sm" id="review-speak-btn" type="button" data-speak="${esc(w.tts || w.kana)}" data-speak-id="${esc(w.id)}">${ICONS.speaker} 发音 (R)</button>
                  ${!state.reviewFlipped ? '<span style="font-size:12px;color:var(--ink-muted)">点击卡片或按 Space 查看释义</span>' : ''}
                </div>
              </div>
              ${state.reviewFlipped ? `
                <div class="flashcard-answer">
                  <div class="flashcard-zh">${esc(w.zh)}</div>
                  ${w.en ? `<div class="flashcard-en">${esc(w.en)}</div>` : ''}
                  ${w.note ? `<div class="flashcard-note">${esc(w.note)}</div>` : ''}
                  ${w.forms ? `<div style="margin-top:12px">${renderConjStrip(w)}</div>` : ''}
                  <div class="review-action-grid">
                    <button class="review-btn fail" type="button" data-review-decide="fail">
                      <strong>没记住 · 记错点 (按键 1)</strong>
                      <span>${esc(failPreview)}</span>
                    </button>
                    <button class="review-btn pass" type="button" data-review-decide="pass">
                      <strong>记住了 · 消灰 / 攒黄 (按键 3)</strong>
                      <span>${esc(passPreview)}</span>
                    </button>
                  </div>
                </div>
              ` : `
                <div style="text-align:center;padding-top:10px">
                  <button class="btn btn-primary" type="button" data-review-flip="1" style="min-width:180px">显示释义与变形 (Space)</button>
                </div>
              `}
            </div>
            <div class="kbd-hint">
              <span><kbd>Space</kbd> 翻卡</span><span><kbd>R</kbd> 发音</span><span><kbd>1</kbd> 没记住 (+1 灰点)</span><span><kbd>3</kbd> 记住了 (消灰/攒黄)</span><span>右键四圆点可重置</span>
            </div>
          </div>`;
        }
      }
    } else if (state.reviewSubtab === 'logs') {
      // Subtab 3: Daily Pass History & Error Comparison + 1-Click Undo
      const logs = state.dailyLogs || [];
      body = `
        <div class="toolbar">
          <div class="chip-row">
            <span style="font-size:13px;color:var(--ink-secondary)">共保存 <strong>${logs.length}</strong> 条「今日已过」历史记录（误点可点下方「撤回并还原点数」恢复原状）</span>
            <button class="pos-chip ${state.logOnlyErrors ? 'active' : ''}" type="button" data-log-toggle-err="1">${state.logOnlyErrors ? '✓ 仅展开当时有错词' : '仅展开有错词'}</button>
          </div>
          ${logs.length > 0 ? `<button class="btn btn-sm" type="button" data-log-clear-all="1" style="color:var(--bad)">清空全部日志</button>` : ''}
        </div>
        ${logs.length === 0 ? `<div class="empty-box" style="padding:40px 20px">
          <h3 style="margin:0 0 8px;color:var(--ink)">还没有「今日已过」记录</h3>
          <p style="margin:0 0 16px">在「动词变形」默写表、本页「批量遮罩默写表」或「听写批改」里点击 <strong>✓ 今日已过</strong>，即可存档 X月X日 实际交互过过的单词、红标错误形态与小灰点情况，方便日后对比复盘。</p>
          <div class="chip-row" style="justify-content:center">
            <button class="btn btn-primary" type="button" data-nav="verbs">去动词变形表批量默写</button>
            <button class="btn" type="button" data-review-carry-jump="batch_table">用批量默写表复习</button>
          </div>
        </div>` : logs.map(log => {
          const shownItems = state.logOnlyErrors ? (log.items || []).filter(it => it.hadError || it.errAfter > 0) : (log.items || []);
          const errIds = (log.items || []).filter(it => it.hadError || it.errAfter > 0).map(it => it.id);
          const hasVerbErrs = errIds.some(id => VOCAB_BY_ID[id] && VOCAB_BY_ID[id].verbGroup);
          return `<article class="log-card">
            <div class="log-card-head">
              <div class="chip-row">
                <span class="badge badge-amber mono">${esc(log.dateLabel)}</span>
                <span class="badge badge-g1">${esc(log.mode)}</span>
                <strong>${esc(log.scopeLabel)}</strong>
                <span class="mono" style="font-size:12px;color:var(--ink-secondary)">共过 ${log.total} 词 · 当时错词 ${log.errorWordCount} 词</span>
              </div>
              <div class="chip-row">
                ${hasVerbErrs ? `<button class="btn btn-sm btn-primary" type="button" data-log-redrill-verbs="${esc(log.id)}">默写本次错动词 (${errIds.filter(id => VOCAB_BY_ID[id] && VOCAB_BY_ID[id].verbGroup).length})</button>` : ''}
                ${errIds.length > 0 ? `<button class="btn btn-sm" type="button" data-log-dict-errs="${esc(log.id)}">听写本次错词 (${errIds.length})</button>` : ''}
                <button class="btn btn-sm" type="button" data-log-undo="${esc(log.id)}" style="color:var(--bad);border-color:color-mix(in srgb, var(--bad) 40%, var(--line))" title="删除此记录，并把这批单词的小灰点/小黄点全部还原到结算前的状态">撤回并还原点数</button>
                <button class="btn btn-sm" type="button" data-log-delete="${esc(log.id)}" style="color:var(--ink-muted)">仅删日志</button>
              </div>
            </div>
            <div class="log-item-grid">
              ${shownItems.length ? shownItems.map(it => {
                const thenText = formatDotSummary(it.errAfter, it.goldAfter, it.touchedAfter);
                return `<div class="log-item-row ${it.hadError ? 'had-err' : ''}">
                  <div>
                    <button type="button" class="jp" style="font-weight:600;font-size:15px" data-word-detail="${esc(it.id)}">${esc(it.display)}</button>
                    <span style="font-size:12px;color:var(--ink-secondary);margin-left:6px">${esc(it.zh)}</span>
                  </div>
                  <div class="chip-row">
                    ${it.wrongForms && it.wrongForms.length
                      ? it.wrongForms.map(f => `<span class="err-form-pill">红标: ${esc(f)}</span>`).join('')
                      : (it.hadError ? '<span class="err-form-pill">当时标记写错</span>' : '<span class="badge badge-ok">本次全对</span>')}
                  </div>
                  <div class="compare-arrow mono">
                    <span>当时：${esc(thenText)}</span>
                    <span>→</span>
                    <span>现在：</span>
                  </div>
                  <div>${renderDotWidget(it.id)}</div>
                </div>`;
              }).join('') : '<div style="font-size:13px;color:var(--ink-muted);padding:8px 0">本次记录无标红错词 🎉</div>'}
            </div>
          </article>`;
        }).join('')}
      `;
    } else {
      // Browse 5 buckets + Batch Management Panel!
      const list = getReviewBrowseList();
      const shown = list.slice(0, 120);
      const selectedCount = Object.keys(state.batchSelectedIds).filter(id => state.batchSelectedIds[id]).length;
      const scopeWords = getBatchManageWords(state.batchManageScope);
      const scopeTouchedCnt = scopeWords.filter(w => getRecord(w.id).touched).length;

      body = `
        <section class="dictation-panel" style="margin-bottom:14px">
          <div class="dictation-row">
            <div class="chip-row">
              <span class="dictation-label">按范围一键批量清空点数：</span>
              <select class="select-input" id="batch-manage-scope">
                <option value="verbs_all" ${state.batchManageScope === 'verbs_all' ? 'selected' : ''}>全部动词（含情景拓展）</option>
                <option value="verbs" ${state.batchManageScope === 'verbs' ? 'selected' : ''}>课本全部动词 (159)</option>
                <option value="touched_all" ${state.batchManageScope === 'touched_all' ? 'selected' : ''}>全部已背/已标记过的词 (${st.errCount + st.learningCount + st.allMastered})</option>
                <option value="err_words" ${state.batchManageScope === 'err_words' ? 'selected' : ''}>全部错词·小灰点 (${st.errCount})</option>
                <option value="learning" ${state.batchManageScope === 'learning' ? 'selected' : ''}>全部巩固中·小黄点 (${st.learningCount})</option>
                <option value="mastered" ${state.batchManageScope === 'mastered' ? 'selected' : ''}>全部已记牢·4黄点 (${st.allMastered})</option>
                <option value="all_plus_extra" ${state.batchManageScope === 'all_plus_extra' ? 'selected' : ''}>全站所有单词 (${ALL_WORDS.length})</option>
                <option value="extra_all" ${state.batchManageScope === 'extra_all' ? 'selected' : ''}>实用情景拓展词 (${EXTRA_WORDS.length})</option>
                <optgroup label="按课次清空 (L01–L25)">
                  ${Array.from({ length: 25 }, (_, i) => i + 1).map(l => `<option value="lesson:${l}" ${state.batchManageScope === 'lesson:' + l ? 'selected' : ''}>第 ${l} 课全部词</option>`).join('')}
                </optgroup>
              </select>
              <span class="mono" style="font-size:12px;color:var(--ink-secondary)">范围 ${scopeWords.length} 词 · 其中有记录 ${scopeTouchedCnt} 词</span>
            </div>
            <div class="chip-row">
              <button class="btn btn-sm" type="button" data-batch-scope-action="clear_err" ${scopeWords.length === 0 ? 'disabled' : ''}>仅清该范围小灰点</button>
              <button class="btn btn-sm" type="button" data-batch-scope-action="reset" style="color:var(--bad);border-color:color-mix(in srgb, var(--bad) 40%, var(--line))" ${scopeTouchedCnt === 0 ? 'disabled' : ''}>清空该范围全部点数 (恢复还没背)</button>
            </div>
          </div>
          <div class="dictation-row">
            <div class="chip-row">
              <span class="dictation-label">勾选批量操作（已选 ${selectedCount} 词）：</span>
              <button class="btn btn-sm" type="button" data-batch-select-all="1" ${list.length === 0 ? 'disabled' : ''}>全选当前列表 (${list.length})</button>
              ${selectedCount > 0 ? `<button class="btn btn-sm" type="button" data-batch-select-none="1">取消全选</button>` : ''}
            </div>
            <div class="chip-row">
              <button class="btn btn-sm" type="button" data-batch-action="reset" ${selectedCount === 0 ? 'disabled' : ''} style="${selectedCount ? 'color:var(--bad)' : ''}">清空点数 (恢复还没背)</button>
              <button class="btn btn-sm" type="button" data-batch-action="clear_err" ${selectedCount === 0 ? 'disabled' : ''}>清零小灰点</button>
              <button class="btn btn-sm" type="button" data-batch-action="master" ${selectedCount === 0 ? 'disabled' : ''}>设为已记牢 (4黄点)</button>
              <button class="btn btn-sm" type="button" data-batch-action="add_err" ${selectedCount === 0 ? 'disabled' : ''}>批量 +1 错点</button>
            </div>
          </div>
        </section>

        <div class="toolbar">
          <div class="chip-row">
            <button class="chip ${state.reviewBrowseFilter === 'err' ? 'active' : ''}" type="button" data-review-filter="err">错词·小灰点 (${st.errCount})</button>
            <button class="chip ${state.reviewBrowseFilter === 'due' ? 'active' : ''}" type="button" data-review-filter="due">到期应复习 (${st.due})</button>
            <button class="chip ${state.reviewBrowseFilter === 'learning' ? 'active' : ''}" type="button" data-review-filter="learning">巩固中·攒黄点 (${st.learningCount})</button>
            <button class="chip ${state.reviewBrowseFilter === 'mastered' ? 'active' : ''}" type="button" data-review-filter="mastered">已记牢·4黄点 (${st.allMastered})</button>
            <button class="chip ${state.reviewBrowseFilter === 'untouched' ? 'active' : ''}" type="button" data-review-filter="untouched">还没背 (${st.untouchedCount})</button>
          </div>
          <input class="search-input" id="review-search-input" type="search" placeholder="筛选当前列表..." value="${esc(state.reviewSearch)}">
        </div>
        <div class="toolbar" style="margin-bottom:12px">
          <span style="font-size:12px;color:var(--ink-secondary)">勾选左侧方框可批量管理点数；单词操作：左键点圆点 +1 小灰点，PC 右键 / 手机长按圆点可重置。</span>
          <div class="chip-row">
            ${st.errCount > 0 ? `<button class="btn btn-sm btn-primary" type="button" data-review-jump="session:err">复习全部错词 (${st.errCount})</button>` : ''}
            ${st.errCount > 0 ? `<button class="btn btn-sm" type="button" data-start-dict="err_words">听写全部错词</button>` : ''}
          </div>
        </div>
        <div class="word-list">
          ${shown.length ? shown.map(w => renderWordRow(w, false, true, true)).join('') : '<div class="empty-box">当前分类下暂无词条</div>'}
          ${list.length > 120 ? `<div style="text-align:center;padding:12px;font-size:12px;color:var(--ink-muted)">仅展示前 120 条（共 ${list.length} 条；点击「全选当前列表」会选中全部 ${list.length} 条）</div>` : ''}
        </div>
      `;
    }

    const studyFlowBanner = `<section class="study-flow-banner">
      <div>
        <div class="study-flow-title">
          <span class="badge badge-g2">推荐学习路径</span>
          <span>先熟悉情景、读正文、听音频，再用遮罩默写 &amp; 手写听写记单词</span>
        </div>
        <div class="study-flow-sub">新课建议先去 NihongoDesk 熟悉情景与语法（记得先开 VPN），再回本站精读课文听原声、用动词遮罩表与听写纸巩固。</div>
      </div>
      <div class="chip-row">
        <a class="ext-vpn-link" href="https://nihongodesk.com/" target="_blank" rel="noopener">
          <span>① NihongoDesk 情景课 ↗</span>
          <span class="vpn-pill">需开 VPN</span>
        </a>
        <button class="btn btn-sm" type="button" data-nav="listening">② 课文与音频</button>
        <button class="btn btn-sm" type="button" data-nav="verbs">③ 动词遮罩默写</button>
        <button class="btn btn-sm" type="button" data-nav="dictation">④ 手写听写</button>
      </div>
    </section>`;

    return `
      <div class="section-head">
        <div>
          <div class="section-kicker mono">DAILY LEARNING HOME · EBBINGHAUS REVIEW</div>
          <h1 class="section-title">艾宾浩斯复习与错词中心</h1>
          <p class="section-desc">默认采用<strong>批量遮罩默写表</strong>与<strong>手写报听写</strong>（最低 1 天间隔），每次点「今日已过」自动归档至历史日志对比进度。</p>
        </div>
        <div class="subtabs" style="margin:0">
          <button class="subtab ${state.reviewSubtab === 'session' ? 'active' : ''}" type="button" data-review-subtab="session">记忆曲线复习</button>
          <button class="subtab ${state.reviewSubtab === 'browse' ? 'active' : ''}" type="button" data-review-subtab="browse">错词与状态总览</button>
          <button class="subtab ${state.reviewSubtab === 'logs' ? 'active' : ''}" type="button" data-review-subtab="logs">学习日志对比 (${state.dailyLogs.length})</button>
        </div>
      </div>
      ${studyFlowBanner}
      ${statsStrip}
      ${body}
    `;
  }

  // ---------- Modals ----------

  function renderWordDetailModal() {
    const w = state.detailWord;
    if (!w) return '';
    const isCore = !!w.id && !!VOCAB_BY_ID[w.id];
    const rec = isCore ? getRecord(w.id) : null;
    const topicObj = w.topic && TOPIC_MAP[w.topic];
    const scObj = w.scenario && EXTRA_SCENARIO_MAP[w.scenario];

    return `<div class="popover-backdrop" id="word-modal-backdrop">
      <div class="modal-card word-modal" role="dialog" aria-label="词汇详情">
        <div class="modal-head">
          <div class="chip-row">
            ${w.verbGroup ? verbGroupBadge(w.verbGroup) : `<span class="badge badge-neutral">${esc(w.pos || '词汇')}</span>`}
            ${w.lesson ? `<span class="badge badge-neutral mono">L${String(w.lesson).padStart(2, '0')}</span>` : '<span class="badge badge-amber">情景/进阶拓展</span>'}
            ${topicObj ? `<span class="badge badge-amber">${esc(topicObj.name)}</span>` : (scObj ? `<span class="badge badge-amber">${esc(scObj.name)}</span>` : '')}
          </div>
          <button class="icon-btn" type="button" data-close-word-modal="1">${ICONS.close}</button>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px">
          <div>
            <div class="jp" style="font-size:28px;font-weight:700;line-height:1.25">${esc(w.display)}</div>
            <div class="jp" style="font-size:14px;color:var(--ink-secondary);margin-top:2px">${esc(w.kana || '')}${w.romaji ? ` · ${esc(w.romaji)}` : ''}</div>
          </div>
          <button class="btn btn-primary" type="button" data-speak="${esc(w.tts || w.kana || w.display)}" ${w.id ? `data-speak-id="${esc(w.id)}"` : ''}>${ICONS.speaker} 发音</button>
        </div>

        <div style="font-size:18px;font-weight:600;margin-bottom:6px">${esc(w.zh)}</div>
        ${w.en ? `<div style="font-size:13px;color:var(--ink-muted);margin-bottom:8px">${esc(w.en)}</div>` : ''}
        ${w.note ? `<div class="flashcard-note" style="text-align:left;margin:8px 0 12px;max-width:none">${esc(w.note)}</div>` : ''}

        ${w.forms ? `
          <div style="margin-top:12px">
            <div style="font-size:12px;color:var(--ink-secondary);margin-bottom:6px">动词 5 态变形（点击任意形态听对应读音）</div>
            ${renderConjStrip(w)}
          </div>
        ` : ''}

        ${isCore ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:16px;padding-top:14px;border-top:1px solid var(--hairline)">
          <div class="chip-row">
            ${renderDotWidget(w.id)}
            <button class="btn btn-sm" type="button" data-star="${esc(w.id)}">${rec.star ? '★ 已收藏' : '☆ 收藏'}</button>
            <button class="btn btn-sm" type="button" data-modal-reset="${esc(w.id)}">重置圆点</button>
          </div>
          <div class="chip-row">
            <button class="btn btn-sm" type="button" data-modal-rate="${esc(w.id)}:1">错点 +1</button>
            <button class="btn btn-sm btn-primary" type="button" data-modal-rate="${esc(w.id)}:3">记住了（消灰/攒黄）</button>
          </div>
        </div>
        <div style="font-size:11px;color:var(--ink-muted);margin-top:6px">提示：点四圆点 +1 小灰错点；电脑右键 / 手机长按圆点（或点「重置圆点」）可恢复为「还没背」。</div>` : ''}
      </div>
    </div>`;
  }

  function refreshCacheCount() {
    if (!window.MinnaAudio || !window.MinnaAudio.cache || !window.MinnaAudio.cache.isSupported()) return;
    window.MinnaAudio.cache.getCount().then(cnt => {
      state.cacheCount = cnt;
      if (state.showDownloadCenter) renderModals();
    });
  }

  function renderDownloadModal() {
    if (!state.showDownloadCenter) return '';
    const cfg = window.MinnaAudio.getSettings();
    const psCmd = 'python scripts/download_audio.py --all';
    const cacheApi = window.MinnaAudio && window.MinnaAudio.cache;
    const canBrowserCache = !!(cacheApi && cacheApi.isSupported());
    const cacheRunning = !!(cacheApi && cacheApi.isRunning());
    const cp = state.cacheProgress;
    const cpPct = cp && cp.total ? Math.round((cp.done / cp.total) * 100) : 0;

    return `<div class="popover-backdrop" id="download-backdrop">
      <div class="modal-card word-modal" role="dialog" aria-label="本地离线音频下载与缓存中心">
        <div class="modal-head">
          <h3>本地离线音频下载与缓存中心</h3>
          <button class="icon-btn" type="button" data-close-download="1">${ICONS.close}</button>
        </div>

        <div class="cloud-sync-box" style="margin-top:0;margin-bottom:12px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <strong style="font-size:14px">① 浏览器持久化磁盘缓存（在线网页版 · 电脑/iPhone 通用）</strong>
            <span class="badge ${canBrowserCache ? 'badge-ok' : 'badge-neutral'} mono">${canBrowserCache ? (state.cacheCount === null ? '检测中…' : `已缓存 ${state.cacheCount} 条`) : '仅网页/本地服务可用'}</span>
          </div>
          ${canBrowserCache ? `
            <div style="font-size:12px;color:var(--ink-secondary);line-height:1.55">
              已启用后台缓存（Service Worker）：<strong>你点过的每一个单词/例句会自动永久缓存在本机磁盘</strong>，下次播放 <strong>0 延迟、零网络请求</strong>；也可以点下方一键提前缓存全库：
            </div>
            ${cp ? `
              <div>
                <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--ink-secondary);margin-bottom:4px">
                  <span>${esc(cp.label)}</span>
                  <span class="mono">${cp.done} / ${cp.total} (${cpPct}%) · 新存 ${cp.fetched} / 已缓存 ${cp.skipped}${cp.failed ? ` / 失败 ${cp.failed}` : ''}</span>
                </div>
                <div class="progress-bar" style="margin:0"><div class="progress-fill" style="width:${cpPct}%"></div></div>
              </div>
            ` : ''}
            <div class="chip-row">
              <button class="btn btn-sm btn-primary" type="button" data-cache-batch="words" ${cacheRunning ? 'disabled' : ''}>一键缓存全部 ${ALL_WORDS.length} 词</button>
              <button class="btn btn-sm" type="button" data-cache-batch="verbs" ${cacheRunning ? 'disabled' : ''}>一键缓存 209 动词 5 态</button>
              ${cacheRunning ? `<button class="btn btn-sm" type="button" data-cache-stop="1" style="color:var(--bad)">停止缓存</button>` : ''}
              ${state.cacheCount > 0 && !cacheRunning ? `<button class="btn btn-sm" type="button" data-cache-clear="1" style="color:var(--ink-muted)">清空缓存</button>` : ''}
            </div>
          ` : `
            <div style="font-size:12px;color:var(--ink-secondary);line-height:1.55">
              当前是通过 <code>file://</code> 本地文件打开，浏览器安全策略会禁用磁盘缓存；可通过 <strong>GitHub Pages 网址</strong> 打开，或双击 <strong><code>下载全部音频到本地.bat</code> 选 [4] 本地高速服务</strong>，即可同时享有本地磁盘 + 浏览器持久化缓存！
            </div>
          `}
        </div>

        <div class="setting-row" style="align-items:flex-start">
          <div>
            <div class="setting-title">② 电脑端下载全部 MP3 到本地文件夹 <code>./audio/</code></div>
            <div class="setting-desc" style="line-height:1.6">
              直接双击电脑项目文件夹里的 <strong><code>下载全部音频到本地.bat</code></strong>，多线程高速下载（支持断点续传）：<br>
              · <strong>[1]</strong> 1,216 词 + 209 动词 5 态发音包（~28MB，背词/变形/听写全 0 延迟）<br>
              · <strong>[2]</strong> 25 课 87 条 3A 原版课文与問題 MP3（~92MB）<br>
              · <strong>[3]</strong> 以上全部 + 6 期 N4–N3 真人播客<br>
              · <strong>[4]</strong> 一键启动本地高速服务（<code>http://127.0.0.1:8765</code>）
            </div>
          </div>
          <button class="btn btn-sm" type="button" data-copy-dl-cmd="${esc(psCmd)}" style="flex-shrink:0">复制命令</button>
        </div>

        <div class="setting-row">
          <div>
            <div class="setting-title">③ 浏览器直接下载 25 课原版音频包 (.zip)</div>
            <div class="setting-desc">3A 出版社官方全册 87 条 MP3（约 92.6 MB），解压放入本目录 <code>audio/</code> 即可</div>
          </div>
          <a class="btn btn-sm" href="https://www.3anet.co.jp/np/secure/0-0001-01-230020/0-0001-01-230020-0.zip" target="_blank" rel="noopener" style="text-decoration:none;flex-shrink:0">${ICONS.download} 直接下载 ZIP</a>
        </div>

        <div class="setting-row">
          <div>
            <div class="setting-title">④ 切换音频来源（下载完本地包后在此切换）</div>
            <div class="setting-desc">单词发音源 / 课文音频源可独立切换；本地缺失时自动回退在线并缓存</div>
          </div>
          <div class="chip-row">
            <button class="pos-chip ${cfg.engine === 'local_mp3' ? 'active' : ''}" type="button" data-quick-engine="local_mp3">单词用 ./audio/words/</button>
            <button class="pos-chip ${cfg.engine === 'youdao' ? 'active' : ''}" type="button" data-quick-engine="youdao">在线+自动缓存</button>
            <button class="pos-chip ${cfg.engine === 'webspeech' ? 'active' : ''}" type="button" data-quick-engine="webspeech">系统本地语音</button>
            <button class="pos-chip ${state.listenSource === 'local' ? 'active' : ''}" type="button" data-listen-source="local">课文用 ./audio/</button>
          </div>
        </div>
      </div>
    </div>`;
  }

  function renderGlobalSearchModal() {
    if (!state.showGlobalSearch) return '';
    const q = state.globalSearchQuery.trim().toLowerCase();
    let matches = [];
    if (q) {
      matches = ALL_WORDS.filter(w =>
        (w.display || '').toLowerCase().includes(q) ||
        (w.kana || '').toLowerCase().includes(q) ||
        (w.romaji || '').toLowerCase().includes(q) ||
        (w.zh || '').toLowerCase().includes(q) ||
        (w.forms && Object.values(w.forms).some(f => f.text.includes(q) || f.kana.includes(q)))
      ).slice(0, 24);
    }
    return `<div class="popover-backdrop" id="search-backdrop">
      <div class="modal-card global-search-modal" role="dialog" aria-label="全局快速搜词">
        <div class="modal-head">
          <h3>全局快速搜词（共 ${ALL_WORDS.length} 词）</h3>
          <button class="icon-btn" type="button" data-close-search="1">${ICONS.close}</button>
        </div>
        <input class="search-input" id="global-search-input" type="search" style="width:100%" placeholder="输入汉字、假名、动词变形（如 食べて）、罗马音或中文..." value="${esc(state.globalSearchQuery)}">
        <div class="global-search-results">
          ${!q ? '<div style="text-align:center;padding:24px;color:var(--ink-muted);font-size:13px">输入关键词即时检索全部 1,216 词（含 209 个动词的 5 态变形） · 快捷键 <kbd>Ctrl+K</kbd> 或 <kbd>/</kbd></div>'
            : matches.length ? matches.map(w => `<button class="global-search-item" type="button" data-search-pick="${esc(w.id)}">
              <div>
                <span class="jp" style="font-size:16px;font-weight:600">${esc(w.display)}</span>
                <span class="jp" style="font-size:12px;color:var(--ink-secondary);margin-left:6px">${esc(w.kana)}</span>
                <div style="font-size:13px;color:var(--ink-secondary);margin-top:2px">${esc(w.zh)}</div>
              </div>
              <div class="chip-row">
                ${w.verbGroup ? verbGroupBadge(w.verbGroup) : `<span class="badge badge-neutral">${esc(w.pos)}</span>`}
                <span class="badge badge-neutral mono">${w.lesson ? 'L' + String(w.lesson).padStart(2, '0') : '情景'}</span>
              </div>
            </button>`).join('')
            : '<div style="text-align:center;padding:24px;color:var(--ink-muted)">没有找到匹配的词条</div>'}
        </div>
      </div>
    </div>`;
  }

  function formatSyncTime(ts) {
    if (!ts) return '尚未同步';
    const d = new Date(ts);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function renderSettingsModal() {
    if (!state.showSettings) return '';
    const cfg = window.MinnaAudio.getSettings();
    const st = computeStats();
    const cloud = window.MinnaCloudSync ? window.MinnaCloudSync.getStatus() : { configured: false, state: 'off', message: '未开启' };
    const tokenNewUrl = 'https://github.com/settings/tokens/new?scopes=gist&description=MinnaNihongoSync';
    return `<div class="popover-backdrop" id="settings-backdrop">
      <div class="modal-card" role="dialog" aria-label="发音与进度设置">
        <div class="modal-head">
          <h3>发音、云同步与进度设置</h3>
          <button class="icon-btn" type="button" data-close-settings="1">${ICONS.close}</button>
        </div>
        <div style="padding:8px 12px;margin-bottom:8px;border-radius:6px;background:var(--ok-bg);color:var(--ok);font-size:12px">
          ✓ 本地进度实时保存（已掌握 ${st.mastered + st.extraMastered} 词 · 收藏 ${st.starred} 词 · 日志 ${state.dailyLogs.length} 条）
        </div>

        <div class="cloud-sync-box">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:6px">
              <span class="sync-dot ${esc(cloud.state)}"></span>
              <strong style="font-size:14px">GitHub 私有云端同步（免费·跨设备自动共享）</strong>
            </div>
            <span class="mono" style="font-size:11px;color:var(--ink-secondary)">${cloud.configured ? esc(cloud.message) + ' · ' + formatSyncTime(cloud.lastSyncAt) : '未连接'}</span>
          </div>
          ${cloud.configured ? `
            <div style="font-size:12px;color:var(--ink-secondary);line-height:1.5">
              已绑定账号 <strong>@${esc(cloud.login || 'GitHub')}</strong>（私有 Gist 加密存档，仅你本人可见，电脑与 iPhone 自动实时同步）。
              ${cloud.lastError ? `<div style="color:var(--bad);margin-top:4px">上次错误：${esc(cloud.lastError)}</div>` : ''}
            </div>
            <div class="chip-row">
              <button class="btn btn-sm btn-primary" type="button" data-cloud-sync-now="1" ${cloud.state === 'syncing' ? 'disabled' : ''}>${cloud.state === 'syncing' ? '同步中…' : '立即同步'}</button>
              <button class="btn btn-sm" type="button" data-cloud-copy-link="1">复制手机一键配对链接</button>
              <button class="btn btn-sm" type="button" data-cloud-disconnect="1" style="color:var(--bad)">断开</button>
            </div>
          ` : `
            <div style="font-size:12px;color:var(--ink-secondary);line-height:1.6">
              只需 15 秒配置一次，电脑与 iPhone 永远共享同一份云端进度（存在你自己的私有 GitHub Gist 中，完全免费且他人不可见）：<br>
              ① 点 <a href="${tokenNewUrl}" target="_blank" rel="noopener" style="color:var(--brand);font-weight:600">生成仅含 gist 权限的 Token ↗</a>（滑到底点 Generate token 并复制）<br>
              ② 粘贴到下方点「连接并同步」，随后点「复制手机一键配对链接」发到 iPhone 点一下即可！
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <input class="search-input" id="cloud-token-input" type="password" autocomplete="off" placeholder="粘贴 ghp_ 开头的 GitHub Token..." style="flex:1;min-width:180px">
              <button class="btn btn-primary btn-sm" type="button" data-cloud-connect="1" style="height:36px">连接并同步</button>
            </div>
            ${cloud.lastError ? `<div style="font-size:12px;color:var(--bad)">${esc(cloud.lastError)}</div>` : ''}
          `}
        </div>

        <div class="setting-row">
          <div><div class="setting-title">单词发音引擎</div><div class="setting-desc">想要 0 延迟秒播，选「系统本地语音」或下载后的「本地离线 MP3」</div></div>
          <select class="select-input" id="set-audio-engine">
            <option value="webspeech" ${cfg.engine === 'webspeech' ? 'selected' : ''}>系统本地语音（0延迟离线）</option>
            <option value="local_mp3" ${cfg.engine === 'local_mp3' ? 'selected' : ''}>本地单词 MP3（./audio/words/）</option>
            <option value="youdao" ${cfg.engine === 'youdao' ? 'selected' : ''}>有道在线发音（自动预加载）</option>
          </select>
        </div>
        <div class="setting-row">
          <div><div class="setting-title">点读与听写语速</div><div class="setting-desc">支持 0.75× 慢速到 1.5× 极速刷词</div></div>
          <select class="select-input" id="set-audio-rate">
            ${[0.75, 1.0, 1.15, 1.35, 1.5].map(r => `<option value="${r}" ${cfg.rate === r ? 'selected' : ''}>${r}×</option>`).join('')}
          </select>
        </div>
        <div class="setting-row">
          <div><div class="setting-title">闪卡自动朗读</div><div class="setting-desc">切换新闪卡时自动播放发音</div></div>
          <button class="chip ${cfg.autoPlay ? 'active' : ''}" type="button" data-toggle-autoplay="1">${cfg.autoPlay ? '已开启' : '已关闭'}</button>
        </div>
        <div class="setting-row">
          <div><div class="setting-title">跨电脑同步进度</div><div class="setting-desc">导出 JSON 文件传到另一台电脑即可导入续背</div></div>
          <div class="chip-row">
            <button class="btn btn-sm" type="button" data-export-progress="1">导出进度</button>
            <button class="btn btn-sm" type="button" data-import-progress="1">导入进度</button>
            <input type="file" id="import-file-input" accept=".json" style="display:none">
          </div>
        </div>
        <div class="setting-row">
          <div><div class="setting-title" style="color:var(--bad)">清空学习记录</div><div class="setting-desc">重置全部掌握状态与收藏</div></div>
          <button class="btn btn-sm" type="button" data-reset-progress="1" style="color:var(--bad)">清空</button>
        </div>
      </div>
    </div>`;
  }

  // ---------- Main Render ----------

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#161618' : '#F7F5F0');
    try { localStorage.setItem(THEME_KEY, state.theme); } catch {}
  }

  function setAudioLiveStatus(elId, cls, text) {
    const el = document.getElementById(elId);
    if (!el) return;
    if (!text) { el.style.display = 'none'; return; }
    el.className = 'audio-live-status ' + (cls || '');
    el.textContent = text;
    el.style.display = 'inline-flex';
  }

  function syncAudioElements() {
    const pairs = [
      { id: 'lesson-audio-el', statusId: 'lesson-audio-status', hint: '3A 日本原版音频' },
      { id: 'podcast-audio-el', statusId: 'podcast-audio-status', hint: '海外播客音频' },
    ];
    for (const p of pairs) {
      const a = document.getElementById(p.id);
      if (!a) continue;
      a.playbackRate = state.listenRate;
      if (p.id === 'lesson-audio-el') a.loop = state.listenLoop;
      a.onloadstart = () => setAudioLiveStatus(p.statusId, 'is-loading', `⏳ 正在连接${p.hint}…`);
      a.onwaiting = () => setAudioLiveStatus(p.statusId, 'is-loading', `⏳ 网络缓冲中（若较慢可点下方逐句朗读秒播）…`);
      a.onstalled = () => setAudioLiveStatus(p.statusId, 'is-warn', `⚠ 海外音频加载较慢，请稍候或直接点下方逐句精读`);
      a.oncanplay = () => setAudioLiveStatus(p.statusId, '', '');
      a.onplaying = () => setAudioLiveStatus(p.statusId, 'is-playing', `▶ 正在播放（${a.playbackRate}×）`);
      a.onpause = () => setAudioLiveStatus(p.statusId, '', '');
      a.onerror = () => {
        setAudioLiveStatus(p.statusId, 'is-warn', `⚠ 音频加载失败：可切换音频源或使用下方逐句精读`);
        if (!state.listenAudioError && state.listenSource === 'local') {
          state.listenAudioError = true;
          render();
        }
      };
    }
  }

  function renderModals() {
    const root = document.getElementById('modal-root');
    if (!root) return;
    const activeId = document.activeElement && document.activeElement.id;
    const selStart = document.activeElement && typeof document.activeElement.selectionStart === 'number'
      ? document.activeElement.selectionStart : null;
    root.innerHTML = renderWordDetailModal() + renderGlobalSearchModal() + renderDownloadModal() + renderSettingsModal();
    if (activeId === 'global-search-input' || (state.showGlobalSearch && !activeId)) {
      const inp = document.getElementById('global-search-input');
      if (inp) {
        inp.focus();
        if (selStart !== null) { try { inp.setSelectionRange(selStart, selStart); } catch {} }
      }
    }
  }

  // ---------- Auto-Hide Topbar on Mobile Scroll Down & Scroll Position Preservation ----------

  let lastRenderedView = null;
  let isRestoringScroll = false;
  let lastWinScrollY = 0;
  let scrollDeltaAcc = 0;
  let scrollDir = 0;

  function setTopbarHidden(hidden) {
    document.body.classList.toggle('topbar-hidden', !!hidden);
  }

  function isMobileOrCompactViewport() {
    return window.innerWidth <= 1024 || window.innerHeight <= 540;
  }

  window.addEventListener('scroll', () => {
    if (isRestoringScroll) return;
    if (!isMobileOrCompactViewport()) {
      setTopbarHidden(false);
      return;
    }
    if (state.detailWord || state.showGlobalSearch || state.showDownloadCenter || state.showSettings) {
      setTopbarHidden(false);
      return;
    }
    const y = window.scrollY || 0;
    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (y <= 48) {
      setTopbarHidden(false);
      lastWinScrollY = Math.max(0, y);
      scrollDeltaAcc = 0;
      scrollDir = 0;
      return;
    }
    // Ignore iOS bottom rubber-band bounce
    if (maxY > 0 && y > maxY - 12) {
      lastWinScrollY = y;
      return;
    }
    const delta = y - lastWinScrollY;
    lastWinScrollY = y;
    if (Math.abs(delta) < 1) return;
    const dir = delta > 0 ? 1 : -1;
    if (dir !== scrollDir) {
      scrollDir = dir;
      scrollDeltaAcc = delta;
    } else {
      scrollDeltaAcc += delta;
    }
    if (dir === 1 && y > 72 && scrollDeltaAcc >= 28) {
      setTopbarHidden(true);
      scrollDeltaAcc = 0;
    } else if (dir === -1 && scrollDeltaAcc <= -14) {
      setTopbarHidden(false);
      scrollDeltaAcc = 0;
    }
  }, { passive: true });

  let canvasResizeTimer = null;
  window.addEventListener('resize', () => {
    if (!isMobileOrCompactViewport()) setTopbarHidden(false);
    if (state.view === 'dictation' && state.dictSession && state.dictSession.phase === 'active' && state.dictPaperMode === 'canvas') {
      clearTimeout(canvasResizeTimer);
      canvasResizeTimer = setTimeout(() => mountDictationCanvas(), 120);
    }
  }, { passive: true });

  function render() {
    applyTheme();
    const app = document.getElementById('app');

    // Capture horizontal & vertical scroll positions BEFORE innerHTML swap so tapping cells NEVER jumps back!
    const sameView = lastRenderedView === state.view;
    const prevWinY = window.scrollY || 0;
    const prevTableEl = document.querySelector('.verb-table-wrap');
    const prevTableLeft = prevTableEl ? prevTableEl.scrollLeft : 0;
    const prevNavEl = document.querySelector('.nav-tabs');
    const prevNavLeft = prevNavEl ? prevNavEl.scrollLeft : 0;
    const prevLessonPillsEl = document.querySelector('.lesson-pills');
    const prevLessonPillsLeft = prevLessonPillsEl ? prevLessonPillsEl.scrollLeft : 0;

    let content = '';
    if (state.view === 'topics') content = renderTopicsView();
    else if (state.view === 'study') content = renderStudyView();
    else if (state.view === 'review') content = renderReviewView();
    else if (state.view === 'dictation') content = renderDictationView();
    else if (state.view === 'verbs') content = renderVerbsView();
    else if (state.view === 'rules') content = renderRulesView();
    else if (state.view === 'listening') content = renderListeningView();
    else if (state.view === 'lessons') content = renderLessonsView();
    else if (state.view === 'quiz') content = renderQuizView();

    const activeFocusId = document.activeElement && document.activeElement.id;
    const selStart = document.activeElement && typeof document.activeElement.selectionStart === 'number'
      ? document.activeElement.selectionStart : null;
    const navStats = computeStats();

    app.innerHTML = `
      <header class="topbar">
        <div class="topbar-inner">
          <div class="brand">
            <span class="brand-mark jp">日</span>
            <span class="brand-title">大家的日本语 <span class="brand-sub">初级1</span></span>
          </div>
          <nav class="nav-tabs" aria-label="主导航">
            <button class="nav-tab ${state.view === 'review' ? 'active' : ''}" type="button" data-nav="review">复习错词${navStats.due > 0 ? `<span class="nav-badge">${navStats.due}</span>` : ''}</button>
            <button class="nav-tab ${state.view === 'verbs' ? 'active' : ''}" type="button" data-nav="verbs">动词变形</button>
            <button class="nav-tab ${state.view === 'dictation' ? 'active' : ''}" type="button" data-nav="dictation">听写</button>
            <button class="nav-tab ${state.view === 'listening' ? 'active' : ''}" type="button" data-nav="listening">听力课文</button>
            <button class="nav-tab ${state.view === 'topics' ? 'active' : ''}" type="button" data-nav="topics">专题</button>
            <button class="nav-tab ${state.view === 'lessons' ? 'active' : ''}" type="button" data-nav="lessons">按课</button>
            <button class="nav-tab ${state.view === 'rules' ? 'active' : ''}" type="button" data-nav="rules">变化速查</button>
            <button class="nav-tab ${state.view === 'quiz' ? 'active' : ''}" type="button" data-nav="quiz">测验</button>
            <button class="nav-tab ${state.view === 'study' ? 'active' : ''}" type="button" data-nav="study">闪卡</button>
          </nav>
          <div class="topbar-actions">
            ${(() => {
              const c = window.MinnaCloudSync ? window.MinnaCloudSync.getStatus() : { configured: false, state: 'off' };
              const title = c.configured ? `云同步：${c.message}（点击立即同步）` : '开启 GitHub 云端同步（跨设备共享记录）';
              const label = c.configured ? (c.state === 'syncing' ? '同步中' : '已同步') : '云同步';
              return `<button class="icon-btn" type="button" data-cloud-topbar="1" title="${esc(title)}"><span class="sync-dot ${esc(c.state)}"></span>${ICONS.cloud}<span>${label}</span></button>`;
            })()}
            <button class="icon-btn" type="button" data-open-search="1" title="全局搜词 (Ctrl+K 或 /)">${ICONS.search}<span>搜词</span></button>
            <button class="icon-btn" type="button" data-open-download="1" title="离线音频下载与播放提速">${ICONS.download}<span>离线下载</span></button>
            <button class="icon-btn" type="button" data-open-settings="1" title="发音与进度设置">${ICONS.settings}</button>
            <button class="icon-btn" type="button" data-toggle-theme="1" title="切换日间/夜间主题">
              ${state.theme === 'light' ? ICONS.moon : ICONS.sun}
            </button>
          </div>
        </div>
      </header>
      <main class="main">${content}</main>
    `;

    // Synchronously restore scroll positions before browser paints
    isRestoringScroll = true;
    const newNavEl = document.querySelector('.nav-tabs');
    if (newNavEl && prevNavLeft) newNavEl.scrollLeft = prevNavLeft;
    if (sameView) {
      const newTableEl = document.querySelector('.verb-table-wrap');
      if (newTableEl && prevTableLeft) newTableEl.scrollLeft = prevTableLeft;
      const newLessonPillsEl = document.querySelector('.lesson-pills');
      if (newLessonPillsEl && prevLessonPillsLeft) newLessonPillsEl.scrollLeft = prevLessonPillsLeft;
      if (prevWinY && Math.abs((window.scrollY || 0) - prevWinY) > 2) {
        window.scrollTo(0, prevWinY);
      }
    } else {
      setTopbarHidden(false);
      lastWinScrollY = window.scrollY || 0;
      scrollDeltaAcc = 0;
      scrollDir = 0;
    }
    lastRenderedView = state.view;
    requestAnimationFrame(() => { isRestoringScroll = false; });

    renderModals();
    syncAudioElements();
    if (state.view === 'dictation' && state.dictSession && state.dictSession.phase === 'active' && state.dictPaperMode === 'canvas') {
      mountDictationCanvas();
    }

    if (activeFocusId && (activeFocusId.endsWith('-search-input') || activeFocusId === 'dict-type-input')) {
      const el = document.getElementById(activeFocusId);
      if (el) {
        el.focus();
        if (selStart !== null) { try { el.setSelectionRange(selStart, selStart); } catch {} }
      }
    }
  }

  // ---------- Download Helper ----------

  async function downloadMp3(url, filename) {
    showToast('正在准备下载音频……');
    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const blob = await resp.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objUrl), 4000);
      showToast(`已下载 ${filename}，放入 audio/ 即可离线播放`);
    } catch {
      // Cross-origin fetch blocked on file:// -> open direct MP3 in new tab cleanly
      window.open(url, '_blank', 'noopener');
      showToast('已在新窗口打开音频（按 Ctrl+S 保存）；全量下载请双击「下载全部音频到本地.bat」');
    }
  }

  function toggleSeqRead(secKey) {
    if (seqReadActive && seqReadActive.sectionKey === secKey) {
      stopSeqRead();
      if (window.MinnaAudio) window.MinnaAudio.stop();
      showToast('已停止连读');
      return;
    }
    stopSeqRead();

    let rawItems = [];
    if (secKey === 'n3_passage') {
      const passages = N3_PACK.passages || [];
      const cur = passages.find(p => p.id === state.activeN3PassageId) || passages[0];
      rawItems = (cur && cur.sentences) || [];
    } else if (secKey === 'pod_script') {
      const podcasts = N3_PACK.podcasts || [];
      const cur = podcasts.find(p => p.id === state.activePodcastId) || podcasts[0];
      rawItems = (cur && cur.script) || [];
    } else if (secKey === 'scenario_phrases') {
      const sc = state.activeScenarioId && EXTRA_SCENARIO_MAP[state.activeScenarioId];
      rawItems = (sc && sc.phrases) || [];
    } else {
      const lesson = LESSON_MAP[state.listenLesson];
      rawItems = (lesson && Array.isArray(lesson[secKey])) ? lesson[secKey] : [];
    }

    const lines = rawItems
      .map((item, idx) => ({ item, idx }))
      .filter(x => !x.item.divider && (x.item.kana || x.item.jp));
    if (!lines.length) return;

    seqReadActive = { sectionKey: secKey, pos: 0 };
    showToast(`开始连续朗读（共 ${lines.length} 句，再点一次停止）`);

    const speakStep = () => {
      if (!seqReadActive || seqReadActive.sectionKey !== secKey) return;
      if (seqReadActive.pos >= lines.length) {
        stopSeqRead();
        showToast('本节连读完成');
        return;
      }
      // Preload upcoming 2 sentences in background so playback never stalls between lines!
      if (window.MinnaAudio && window.MinnaAudio.preload) {
        const upcoming = lines.slice(seqReadActive.pos, seqReadActive.pos + 3).map(x => (x.item.kana || x.item.jp).replace(/—/g, '。'));
        window.MinnaAudio.preload(upcoming);
      }
      const { item, idx } = lines[seqReadActive.pos];
      document.querySelectorAll('.script-line.is-reading').forEach(el => el.classList.remove('is-reading'));
      const rowEl = document.querySelector(`[data-seq-line="${secKey}:${idx}"]`);
      if (rowEl) rowEl.classList.add('is-reading');
      const txt = (item.kana || item.jp).replace(/—/g, '。');
      speakText(txt, rowEl ? rowEl.querySelector('.speak-btn') : null, () => {
        if (!seqReadActive || seqReadActive.sectionKey !== secKey) return;
        seqReadActive.pos++;
        seqReadTimer = setTimeout(speakStep, 420);
      });
    };
    speakStep();
  }

  // Touch Long-Press (550ms) on 4-dot widget -> reset for iPhone / mobile users (no right-click!)
  let dotLongPressTimer = null;
  let suppressDotClickUntil = 0;
  let modalMutatedProgress = false;

  function closeWordModal() {
    state.detailWord = null;
    if (modalMutatedProgress && state.view !== 'listening') {
      modalMutatedProgress = false;
      render();
    } else {
      modalMutatedProgress = false;
      renderModals();
    }
  }

  document.addEventListener('touchstart', (e) => {
    const dotBtn = e.target.closest('[data-dot-word]');
    if (!dotBtn) return;
    const id = dotBtn.getAttribute('data-dot-word');
    const inModal = !!e.target.closest('#modal-root');
    if (dotLongPressTimer) clearTimeout(dotLongPressTimer);
    dotLongPressTimer = setTimeout(() => {
      dotLongPressTimer = null;
      suppressDotClickUntil = Date.now() + 700;
      resetWordMemory(id);
      if (inModal) renderModals();
      else render();
      showToast('长按已重置该词圆点（恢复为「还没背」）');
    }, 550);
  }, { passive: true });

  const cancelDotLongPress = () => {
    if (dotLongPressTimer) { clearTimeout(dotLongPressTimer); dotLongPressTimer = null; }
  };
  document.addEventListener('touchmove', cancelDotLongPress, { passive: true });
  document.addEventListener('touchend', cancelDotLongPress, { passive: true });
  document.addEventListener('touchcancel', cancelDotLongPress, { passive: true });

  // ---------- Event Delegation ----------

  document.addEventListener('click', (e) => {
    // Universal 4-dot Error Widget: Left-click = +1 Error Dot (gray)
    const dotBtn = e.target.closest('[data-dot-word]');
    if (dotBtn) {
      e.stopPropagation();
      if (Date.now() < suppressDotClickUntil) return;
      const id = dotBtn.getAttribute('data-dot-word');
      const res = addErrorDot(id);
      if (state.view === 'verbs') {
        state.verbSessionTouched[id] = true;
        state.verbSessionDotClicked[id] = true;
      } else if (state.view === 'review' && state.reviewSubtab === 'session' && state.reviewCarryMode === 'batch_table') {
        state.reviewBatchTouched[id] = true;
        state.reviewBatchDotClicked[id] = true;
      }
      if (res) {
        if (e.target.closest('#modal-root')) { modalMutatedProgress = true; renderModals(); }
        else render();
        showToast(res.wasMax
          ? '已达上限 4 个小灰错点（电脑右键 / 手机长按可重置）'
          : `错误点 +1（${res.rec.err}/4 小灰点）· ${res.eb.label}复习`);
      }
      return;
    }

    const modalReset = e.target.closest('[data-modal-reset]');
    if (modalReset) {
      e.stopPropagation();
      resetWordMemory(modalReset.getAttribute('data-modal-reset'));
      modalMutatedProgress = true;
      renderModals();
      showToast('已重置该词圆点（恢复为「还没背」）');
      return;
    }

    const wdEl = e.target.closest('[data-word-detail]');
    if (wdEl) {
      e.stopPropagation();
      const ref = wdEl.getAttribute('data-word-detail');
      const obj = VOCAB_BY_ID[ref] || EXTRA_LOOKUP[ref];
      if (obj) { state.detailWord = obj; renderModals(); }
      return;
    }

    const peekEl = e.target.closest('[data-peek-toggle]');
    if (peekEl && peekEl.classList.contains('blind-hidden')) {
      peekEl.classList.toggle('peeked'); return;
    }

    const speakEl = e.target.closest('[data-speak]');
    if (speakEl) {
      e.stopPropagation();
      stopSeqRead();
      const spkId = speakEl.getAttribute('data-speak-id');
      if (spkId) {
        if (state.view === 'verbs' && !state.verbSessionTouched[spkId]) {
          state.verbSessionTouched[spkId] = true;
          render();
        } else if (state.view === 'review' && state.reviewSubtab === 'session' && state.reviewCarryMode === 'batch_table' && !state.reviewBatchTouched[spkId]) {
          state.reviewBatchTouched[spkId] = true;
          render();
        }
      }
      speakText(speakEl.getAttribute('data-speak'), speakEl, null, spkId); return;
    }

    if (e.target.closest('[data-close-word-modal]') || e.target.id === 'word-modal-backdrop') {
      closeWordModal(); return;
    }

    if (e.target.closest('[data-open-search]')) {
      state.showGlobalSearch = true; renderModals();
      setTimeout(() => { const inp = document.getElementById('global-search-input'); if (inp) inp.focus(); }, 20);
      return;
    }
    if (e.target.closest('[data-close-search]') || e.target.id === 'search-backdrop') {
      state.showGlobalSearch = false; renderModals(); return;
    }
    const pickSearch = e.target.closest('[data-search-pick]');
    if (pickSearch) {
      const obj = VOCAB_BY_ID[pickSearch.getAttribute('data-search-pick')];
      state.showGlobalSearch = false;
      state.detailWord = obj || null;
      renderModals();
      return;
    }

    const seqBtn = e.target.closest('[data-seq-read]');
    if (seqBtn) {
      toggleSeqRead(seqBtn.getAttribute('data-seq-read'));
      return;
    }

    const modalRate = e.target.closest('[data-modal-rate]');
    if (modalRate) {
      const [id, lv] = modalRate.getAttribute('data-modal-rate').split(':');
      const lvNum = parseInt(lv, 10);
      modalMutatedProgress = true;
      if (lvNum === 3) {
        const res = passReview(id);
        renderModals();
        if (res.event === 'mastered') showToast('★ 集满 4 个小黄点，已记牢！');
        else if (res.event === 'cleared_all_err') showToast('小灰点已清零，下次开始攒小黄点！');
        else if (res.event === 'clear_err') showToast(`消掉 1 个小灰点（剩 ${res.rec.err} 个）`);
        else showToast(`小黄点 +1（${res.rec.gold}/4）· ${res.eb.label}复习`);
      } else {
        const res = addErrorDot(id);
        renderModals();
        showToast(`错误点 +1（${res.rec.err}/4 小灰点）· ${res.eb.label}复习`);
      }
      return;
    }

    // Review Center actions (Multi-Modal + Batch Mask Table + Daily Logs)
    const revSub = e.target.closest('[data-review-subtab]');
    if (revSub) {
      state.reviewSubtab = revSub.getAttribute('data-review-subtab');
      if (state.reviewSubtab === 'session' && !state.reviewQueue.length) {
        const st = computeStats();
        buildReviewQueue(st.due > 0 ? 'due' : (st.errCount > 0 ? 'err' : 'learning'));
      }
      render();
      if (state.reviewSubtab === 'session') autoSpeakReviewCard();
      return;
    }
    if (e.target.closest('[data-open-logs]')) {
      state.view = 'review'; state.reviewSubtab = 'logs'; render(); window.scrollTo({ top: 0 }); return;
    }
    const openBatch = e.target.closest('[data-open-batch-manage]');
    if (openBatch) {
      state.view = 'review';
      state.reviewSubtab = 'browse';
      state.batchManageScope = openBatch.getAttribute('data-open-batch-manage') || 'verbs_all';
      state.batchSelectedIds = {};
      render(); window.scrollTo({ top: 0 }); return;
    }
    if (e.target.closest('[data-batch-select-all]')) {
      const list = getReviewBrowseList();
      for (const w of list) state.batchSelectedIds[w.id] = true;
      render(); showToast(`已全选当前列表 ${list.length} 个词`); return;
    }
    if (e.target.closest('[data-batch-select-none]')) {
      state.batchSelectedIds = {}; render(); return;
    }
    const batchAct = e.target.closest('[data-batch-action]');
    if (batchAct) {
      const act = batchAct.getAttribute('data-batch-action');
      const ids = Object.keys(state.batchSelectedIds).filter(id => state.batchSelectedIds[id]);
      if (!ids.length) { showToast('请先勾选要操作的单词'); return; }
      const labels = {
        reset: `将选中的 ${ids.length} 个词清空全部点数（恢复为「还没背」）`,
        clear_err: `将选中的 ${ids.length} 个词清零小灰点`,
        master: `将选中的 ${ids.length} 个词设为「已记牢（4黄点）」`,
        add_err: `将选中的 ${ids.length} 个词批量 +1 小灰错点`,
      };
      if (act === 'reset' && !confirm(`确定要${labels[act]}吗？`)) return;
      const cnt = batchApplyDotAction(ids, act);
      state.batchSelectedIds = {};
      state.reviewBatchTouched = {};
      state.reviewBatchDotClicked = {};
      state.reviewBatchMarked = {};
      state.reviewBatchRevealed = {};
      buildReviewQueue(state.reviewQueueMode);
      render();
      showToast(`✓ 已批量处理 ${cnt} 个词`);
      return;
    }
    const batchScopeAct = e.target.closest('[data-batch-scope-action]');
    if (batchScopeAct) {
      const act = batchScopeAct.getAttribute('data-batch-scope-action');
      const words = getBatchManageWords(state.batchManageScope);
      if (!words.length) { showToast('当前范围下没有词条'); return; }
      const desc = act === 'reset'
        ? `清空该范围全部 ${words.length} 个词的小灰点与小黄点（恢复为「还没背」，保留收藏）`
        : `清零该范围 ${words.length} 个词的小灰错点`;
      if (!confirm(`确定要${desc}吗？`)) return;
      const cnt = batchApplyDotAction(words.map(w => w.id), act);
      state.batchSelectedIds = {};
      state.reviewBatchTouched = {};
      state.reviewBatchDotClicked = {};
      state.reviewBatchMarked = {};
      state.reviewBatchRevealed = {};
      buildReviewQueue(state.reviewQueueMode);
      render();
      showToast(`✓ 已完成：${desc}（共 ${cnt} 词）`);
      return;
    }
    const revCarry = e.target.closest('[data-review-carry]');
    if (revCarry) {
      state.reviewCarryMode = revCarry.getAttribute('data-review-carry');
      render();
      if (state.reviewCarryMode === 'flashcard') autoSpeakReviewCard();
      return;
    }
    const revCarryJump = e.target.closest('[data-review-carry-jump]');
    if (revCarryJump) {
      state.reviewSubtab = 'session';
      state.reviewCarryMode = revCarryJump.getAttribute('data-review-carry-jump');
      const st = computeStats();
      buildReviewQueue(st.due > 0 ? 'due' : (st.errCount > 0 ? 'err' : 'learning'));
      render(); return;
    }
    if (e.target.closest('[data-review-to-dict]')) {
      const ids = state.reviewQueue.map(w => w.id);
      if (!ids.length) { showToast('当前队列没有待复习词'); return; }
      clearDictTimers();
      state.customDictIds = ids;
      state.dictSession = null;
      state.view = 'dictation';
      render();
      showToast(`已将 ${ids.length} 个复习词载入听写练习`);
      return;
    }
    const rbPreset = e.target.closest('[data-rb-preset]');
    if (rbPreset) {
      const p = rbPreset.getAttribute('data-rb-preset');
      const allFalse = { zh: false, group: false, dict: false, masu: false, te: false, nai: false, ta: false };
      if (p === 'all') state.reviewBatchCols = { zh: true, group: true, dict: true, masu: true, te: true, nai: true, ta: true };
      else if (p === 'only_zh') state.reviewBatchCols = Object.assign({}, allFalse, { zh: true });
      else if (p === 'only_dict') state.reviewBatchCols = Object.assign({}, allFalse, { dict: true });
      else if (p === 'only_masu') state.reviewBatchCols = Object.assign({}, allFalse, { masu: true });
      else if (p === 'none') state.reviewBatchCols = allFalse;
      state.reviewBatchRevealed = {}; render(); return;
    }
    const rbPos = e.target.closest('[data-rb-pos]');
    if (rbPos) {
      state.reviewBatchPosMode = rbPos.getAttribute('data-rb-pos');
      render(); return;
    }
    const rbCol = e.target.closest('[data-rb-col]');
    if (rbCol) {
      const k = rbCol.getAttribute('data-rb-col');
      state.reviewBatchCols[k] = !state.reviewBatchCols[k];
      state.reviewBatchRevealed = {}; render(); return;
    }
    if (e.target.closest('[data-rb-reveal-all]')) {
      const qVerbsCnt = state.reviewQueue.filter(w => !!w.forms).length;
      const isMixed = qVerbsCnt > 0 && qVerbsCnt < state.reviewQueue.length;
      let fq = state.reviewQueue;
      if (isMixed && state.reviewBatchPosMode === 'verbs') fq = state.reviewQueue.filter(w => !!w.forms);
      else if (isMixed && state.reviewBatchPosMode === 'nonverbs') fq = state.reviewQueue.filter(w => !w.forms);
      for (const w of fq.slice(0, 30)) {
        for (const c of VERB_COLS) state.reviewBatchRevealed[`${w.id}:${c.key}`] = true;
      }
      render(); return;
    }
    if (e.target.closest('[data-rb-remask]')) {
      state.reviewBatchRevealed = {}; render(); showToast('已重新遮罩，可开始新一轮默写'); return;
    }
    const rbTogRow = e.target.closest('[data-rb-toggle-row]');
    if (rbTogRow) {
      const id = rbTogRow.getAttribute('data-rb-toggle-row');
      const w = VOCAB_BY_ID[id];
      const qVerbsCnt = state.reviewQueue.filter(x => !!x.forms).length;
      const isMixed = qVerbsCnt > 0 && qVerbsCnt < state.reviewQueue.length;
      let fq = state.reviewQueue;
      if (isMixed && state.reviewBatchPosMode === 'verbs') fq = state.reviewQueue.filter(x => !!x.forms);
      else if (isMixed && state.reviewBatchPosMode === 'nonverbs') fq = state.reviewQueue.filter(x => !x.forms);
      const hasVerbs = fq.slice(0, 30).some(x => !!x.forms);
      const rowCols = w && w.forms ? VERB_COLS : (hasVerbs ? [{ key: 'zh' }, { key: 'group' }, { key: 'dict' }] : [{ key: 'zh' }, { key: 'group' }, { key: 'dict' }, { key: 'masu' }]);
      const allVis = rowCols.every(c => !!state.reviewBatchCols[c.key] || !!state.reviewBatchRevealed[`${id}:${c.key}`]);
      for (const c of rowCols) {
        if (allVis) delete state.reviewBatchRevealed[`${id}:${c.key}`];
        else state.reviewBatchRevealed[`${id}:${c.key}`] = true;
      }
      state.reviewBatchTouched[id] = true;
      render(); return;
    }
    const rbRev = e.target.closest('[data-rb-reveal]');
    if (rbRev) {
      const k = rbRev.getAttribute('data-rb-reveal');
      const wid = k.split(':')[0];
      state.reviewBatchRevealed[k] = true;
      state.reviewBatchTouched[wid] = true;
      const spk = rbRev.getAttribute('data-reveal-speak');
      const spkId = rbRev.getAttribute('data-reveal-speak-id');
      render(); if (spk) speakText(spk, null, null, spkId); return;
    }
    const rbRed = e.target.closest('[data-rb-red]');
    if (rbRed) {
      const k = rbRed.getAttribute('data-rb-red');
      const wid = k.split(':')[0];
      if (state.reviewBatchMarked[k]) delete state.reviewBatchMarked[k];
      else state.reviewBatchMarked[k] = true;
      state.reviewBatchTouched[wid] = true;
      const spk = rbRed.getAttribute('data-red-speak');
      const spkId = rbRed.getAttribute('data-red-speak-id');
      render(); if (spk) speakText(spk, null, null, spkId); return;
    }
    if (e.target.closest('[data-rb-clear-red]')) { state.reviewBatchMarked = {}; render(); return; }
    if (e.target.closest('[data-rb-clear-touched]')) {
      state.reviewBatchTouched = {};
      state.reviewBatchDotClicked = {};
      render(); showToast('已清零本次交互计数'); return;
    }
    if (e.target.closest('[data-rb-pass-today]')) {
      const qVerbsCnt = state.reviewQueue.filter(w => !!w.forms).length;
      const isMixed = qVerbsCnt > 0 && qVerbsCnt < state.reviewQueue.length;
      let fq = state.reviewQueue;
      if (isMixed && state.reviewBatchPosMode === 'verbs') fq = state.reviewQueue.filter(w => !!w.forms);
      else if (isMixed && state.reviewBatchPosMode === 'nonverbs') fq = state.reviewQueue.filter(w => !w.forms);
      const batch = fq.slice(0, 30);
      const touchedWords = batch.filter(w => !!state.reviewBatchTouched[w.id]);
      if (!touchedWords.length) {
        showToast('请先在表格里点开、标红、点读或点击圆点，再点「今日已过」');
        return;
      }
      const modeNames = { due: '到期应复习', err: '全部错词', learning: '全部待巩固' };
      const log = recordDailyPass({
        modeLabel: '曲线·批量默写',
        scopeLabel: `${modeNames[state.reviewQueueMode] || '复习批次'} (已交互 ${touchedWords.length}词)`,
        words: touchedWords,
        redCellsMap: state.reviewBatchMarked,
        manualDotIds: Object.keys(state.reviewBatchDotClicked).filter(id => state.reviewBatchDotClicked[id]),
        applyCurve: true,
      });
      state.reviewBatchMarked = {};
      state.reviewBatchRevealed = {};
      state.reviewBatchTouched = {};
      state.reviewBatchDotClicked = {};
      buildReviewQueue(state.reviewQueueMode);
      render();
      if (log) showToast(`✓ 仅结算已交互的 ${log.total} 词（红标错词 ${log.errorWordCount} 个），记忆曲线已更新！`);
      return;
    }
    if (e.target.closest('[data-log-toggle-err]')) { state.logOnlyErrors = !state.logOnlyErrors; render(); return; }
    const logUndo = e.target.closest('[data-log-undo]');
    if (logUndo) {
      const lid = logUndo.getAttribute('data-log-undo');
      const targetLog = state.dailyLogs.find(x => x.id === lid);
      if (!targetLog) return;
      if (!confirm(`确定撤回「${targetLog.dateLabel} · ${targetLog.scopeLabel}」吗？\n\n这批 ${targetLog.total} 个词的小灰点与小黄点将全部还原到点击「今日已过」之前的状态。`)) return;
      undoDailyLog(lid);
      state.reviewBatchTouched = {};
      state.reviewBatchDotClicked = {};
      state.reviewBatchMarked = {};
      state.reviewBatchRevealed = {};
      buildReviewQueue(state.reviewQueueMode);
      render();
      showToast(`✓ 已撤回该记录，并还原 ${targetLog.total} 个词的点数！`);
      return;
    }
    if (e.target.closest('[data-log-clear-all]')) {
      if (!confirm(`确定清空全部 ${state.dailyLogs.length} 条历史日志吗？（仅删日志，不影响当前点数；如需还原点数请点单条记录的「撤回并还原点数」）`)) return;
      const nowTs = Date.now();
      for (const lg of state.dailyLogs) {
        if (lg && lg.id) state.syncMeta.deletedLogIds[lg.id] = nowTs;
      }
      saveSyncMeta(state.syncMeta);
      state.dailyLogs = []; saveDailyLogs(state.dailyLogs); render(); showToast('已清空全部历史日志'); return;
    }
    const logDel = e.target.closest('[data-log-delete]');
    if (logDel) {
      const lid = logDel.getAttribute('data-log-delete');
      state.syncMeta.deletedLogIds[lid] = Date.now();
      saveSyncMeta(state.syncMeta);
      state.dailyLogs = state.dailyLogs.filter(x => x.id !== lid);
      saveDailyLogs(state.dailyLogs); render(); showToast('已删除该条历史记录'); return;
    }
    const logRedrill = e.target.closest('[data-log-redrill-verbs]');
    if (logRedrill) {
      const log = state.dailyLogs.find(x => x.id === logRedrill.getAttribute('data-log-redrill-verbs'));
      if (!log) return;
      const ids = (log.items || []).filter(it => (it.hadError || it.errAfter > 0) && VOCAB_BY_ID[it.id] && VOCAB_BY_ID[it.id].verbGroup).map(it => it.id);
      if (!ids.length) { showToast('该记录中没有错动词'); return; }
      state.verbCustomIds = ids;
      state.verbCustomLabel = `${log.dateLabel} 错动词`;
      state.verbColsVisible = { zh: true, group: false, dict: false, masu: false, te: false, nai: false, ta: false };
      state.verbRevealedCells = {};
      state.verbMarkedCells = {};
      state.verbSessionTouched = {};
      state.verbSessionDotClicked = {};
      state.view = 'verbs';
      render(); window.scrollTo({ top: 0 });
      showToast(`已载入 ${log.dateLabel} 的 ${ids.length} 个错动词并进入遮罩默写`);
      return;
    }
    const logDict = e.target.closest('[data-log-dict-errs]');
    if (logDict) {
      const log = state.dailyLogs.find(x => x.id === logDict.getAttribute('data-log-dict-errs'));
      if (!log) return;
      const ids = (log.items || []).filter(it => it.hadError || it.errAfter > 0).map(it => it.id);
      if (!ids.length) { showToast('该记录没有错词'); return; }
      clearDictTimers();
      state.customDictIds = ids;
      state.dictSession = null;
      state.view = 'dictation';
      render(); window.scrollTo({ top: 0 });
      showToast(`已载入 ${log.dateLabel} 的 ${ids.length} 个错词进入听写`);
      return;
    }

    const revFilter = e.target.closest('[data-review-filter]');
    if (revFilter) { state.reviewBrowseFilter = revFilter.getAttribute('data-review-filter'); state.batchSelectedIds = {}; render(); return; }
    const revJump = e.target.closest('[data-review-jump]');
    if (revJump) {
      const [sub, mode] = revJump.getAttribute('data-review-jump').split(':');
      state.reviewSubtab = sub;
      if (sub === 'session') { state.reviewBatchPosMode = 'all'; buildReviewQueue(mode); render(); autoSpeakReviewCard(); }
      else { state.reviewBrowseFilter = mode; state.batchSelectedIds = {}; render(); }
      return;
    }
    const revStart = e.target.closest('[data-review-start]');
    if (revStart) {
      state.reviewSubtab = 'session';
      state.reviewBatchPosMode = 'all';
      buildReviewQueue(revStart.getAttribute('data-review-start'));
      render(); autoSpeakReviewCard(); return;
    }
    if (e.target.closest('[data-review-flip]')) {
      state.reviewFlipped = !state.reviewFlipped; render(); return;
    }
    const revDecide = e.target.closest('[data-review-decide]');
    if (revDecide) {
      handleReviewDecision(revDecide.getAttribute('data-review-decide') === 'pass');
      return;
    }

    const navEl = e.target.closest('[data-nav]');
    if (navEl) {
      clearDictTimers();
      if (window.MinnaAudio) window.MinnaAudio.stop();
      const targetView = navEl.getAttribute('data-nav');
      if (state.view === 'dictation' && targetView !== 'dictation' && state.dictSession && state.dictSession.phase === 'active') {
        saveCurrentDictationWork();
        state.dictSession.paused = true;
      }
      if (targetView === 'topics' && state.view === 'topics') {
        state.activeTopicId = null;
        state.activeScenarioId = null;
      }
      const prevView = state.view;
      state.view = targetView;
      if (state.view === 'study' && !state.studyQueue.length) buildStudyQueue(state.studyScope, false);
      if (state.view === 'review' && state.reviewSubtab === 'session') {
        const st = computeStats();
        buildReviewQueue(st.due > 0 ? 'due' : (st.errCount > 0 ? 'err' : 'learning'));
      }
      render();
      if (targetView !== prevView) window.scrollTo(0, 0);
      if (state.view === 'study') autoSpeakCurrentCard();
      if (state.view === 'review') autoSpeakReviewCard();
      return;
    }

    // Topics & Scenarios
    const openTopic = e.target.closest('[data-open-topic]');
    if (openTopic) {
      state.activeTopicId = openTopic.getAttribute('data-open-topic');
      state.activeScenarioId = null;
      state.topicSearch = ''; state.topicFilter = 'all';
      render(); window.scrollTo({ top: 0 }); return;
    }
    const openScenario = e.target.closest('[data-open-scenario]');
    if (openScenario) {
      state.activeScenarioId = openScenario.getAttribute('data-open-scenario');
      state.activeTopicId = null;
      state.topicSearch = ''; state.topicFilter = 'all';
      render(); window.scrollTo({ top: 0 }); return;
    }
    if (e.target.closest('[data-close-topic]')) {
      state.activeTopicId = null; state.activeScenarioId = null; render(); return;
    }
    if (e.target.closest('[data-toggle-grammar]')) { state.showGrammar = !state.showGrammar; render(); return; }
    const tf = e.target.closest('[data-topic-filter]');
    if (tf) { state.topicFilter = tf.getAttribute('data-topic-filter'); render(); return; }

    // Cross-view jumps
    const startStudy = e.target.closest('[data-start-study]');
    if (startStudy) { startStudyScope(startStudy.getAttribute('data-start-study'), false); return; }
    const startDict = e.target.closest('[data-start-dict]');
    if (startDict) {
      clearDictTimers();
      state.customDictIds = null;
      state.dictScope = startDict.getAttribute('data-start-dict');
      state.dictSession = null;
      state.view = 'dictation';
      render(); window.scrollTo({ top: 0 }); return;
    }
    const startQuiz = e.target.closest('[data-start-quiz]');
    if (startQuiz) {
      clearDictTimers();
      state.quizScope = startQuiz.getAttribute('data-start-quiz');
      state.quizType = 'jp2zh'; state.view = 'quiz';
      buildQuizSession(); render(); return;
    }
    if (e.target.closest('[data-start-verb-quiz]')) {
      state.quizScope = state.verbIncludeExtra ? 'verbs_all' : 'verbs';
      state.quizType = 'verb_conj'; state.view = 'quiz';
      buildQuizSession(); render(); return;
    }
    if (e.target.closest('[data-start-particle-quiz]')) {
      state.quizType = 'particle'; state.view = 'quiz';
      buildQuizSession(); render(); return;
    }
    const drillLessonVerbs = e.target.closest('[data-drill-lesson-verbs]');
    if (drillLessonVerbs) {
      const lnum = drillLessonVerbs.getAttribute('data-drill-lesson-verbs');
      state.verbCustomIds = null;
      state.verbCustomLabel = '';
      state.verbGroupFilter = 'all';
      state.verbLessonFilter = String(lnum);
      state.verbSearch = '';
      state.verbColsVisible = { zh: true, group: false, dict: false, masu: false, te: false, nai: false, ta: false };
      state.verbRevealedCells = {};
      state.verbMarkedCells = {};
      state.verbSessionTouched = {};
      state.verbSessionDotClicked = {};
      state.view = 'verbs';
      render(); window.scrollTo({ top: 0 });
      showToast(`已载入第 ${lnum} 课动词（看中文 → 默写全变形）`);
      return;
    }
    const drillTopicVerbs = e.target.closest('[data-drill-topic-verbs]');
    if (drillTopicVerbs) {
      const tid = drillTopicVerbs.getAttribute('data-drill-topic-verbs');
      const ids = VOCAB.filter(w => w.topic === tid && w.verbGroup).map(w => w.id);
      if (!ids.length) return;
      state.verbCustomIds = ids;
      state.verbCustomLabel = `${(TOPIC_MAP[tid] && TOPIC_MAP[tid].name) || '本专题'} 动词`;
      state.verbColsVisible = { zh: true, group: false, dict: false, masu: false, te: false, nai: false, ta: false };
      state.verbRevealedCells = {};
      state.verbMarkedCells = {};
      state.verbSessionTouched = {};
      state.verbSessionDotClicked = {};
      state.view = 'verbs';
      render(); window.scrollTo({ top: 0 });
      showToast(`已载入本专题 ${ids.length} 个动词进入遮罩默写`);
      return;
    }
    const drillScVerbs = e.target.closest('[data-drill-scenario-verbs]');
    if (drillScVerbs) {
      const sid = drillScVerbs.getAttribute('data-drill-scenario-verbs');
      const sc = EXTRA_SCENARIO_MAP[sid];
      const ids = ((sc && sc.words) || []).filter(w => w.verbGroup).map(w => w.id);
      if (!ids.length) return;
      state.verbCustomIds = ids;
      state.verbCustomLabel = `${sc.name} 情景动词`;
      state.verbColsVisible = { zh: true, group: false, dict: false, masu: false, te: false, nai: false, ta: false };
      state.verbRevealedCells = {};
      state.verbMarkedCells = {};
      state.verbSessionTouched = {};
      state.verbSessionDotClicked = {};
      state.view = 'verbs';
      render(); window.scrollTo({ top: 0 });
      showToast(`已载入本情景 ${ids.length} 个动词进入遮罩默写`);
      return;
    }
    if (e.target.closest('[data-verb-to-dict]')) {
      const ids = getFilteredVerbsList().map(w => w.id);
      if (!ids.length) { showToast('当前筛选下没有可听写的动词'); return; }
      clearDictTimers();
      state.customDictIds = ids;
      state.dictPosSelected = [];
      state.dictSession = null;
      state.view = 'dictation';
      render(); window.scrollTo({ top: 0 });
      showToast(`已将当前 ${ids.length} 个动词载入听写练习`);
      return;
    }
    if (e.target.closest('[data-dict-wrongs-to-verbs]') && state.dictSession) {
      const ids = state.dictSession.items
        .filter((w, idx) => state.dictSession.results[idx] === false && w.verbGroup)
        .map(w => w.id);
      if (!ids.length) { showToast('本次写错的词里没有动词'); return; }
      state.verbCustomIds = ids;
      state.verbCustomLabel = `听写写错动词 (${ids.length}词)`;
      state.verbColsVisible = { zh: true, group: false, dict: false, masu: false, te: false, nai: false, ta: false };
      state.verbRevealedCells = {};
      state.verbMarkedCells = {};
      state.verbSessionTouched = {};
      state.verbSessionDotClicked = {};
      state.view = 'verbs';
      render(); window.scrollTo({ top: 0 });
      showToast(`已将 ${ids.length} 个听写写错的动词载入遮罩默写表`);
      return;
    }
    const gotoListen = e.target.closest('[data-goto-listen]');
    if (gotoListen) {
      state.view = 'listening'; state.listenSubtab = 'textbook';
      state.listenLesson = parseInt(gotoListen.getAttribute('data-goto-listen'), 10);
      state.listenTrackIdx = 0; state.listenAudioError = false;
      render(); window.scrollTo({ top: 0 }); return;
    }

    // Dictation Controls
    if (e.target.closest('[data-dict-clear-custom]')) { state.customDictIds = null; state.dictPosSelected = []; render(); return; }
    if (e.target.closest('[data-dict-pos-clear]')) { state.dictPosSelected = []; render(); return; }
    const dPos = e.target.closest('[data-dict-pos-toggle]');
    if (dPos) {
      const p = dPos.getAttribute('data-dict-pos-toggle');
      const idx = state.dictPosSelected.indexOf(p);
      if (idx === -1) state.dictPosSelected.push(p);
      else state.dictPosSelected.splice(idx, 1);
      render(); return;
    }
    if (e.target.closest('[data-dict-toggle-zh]')) { state.dictShowZhHint = !state.dictShowZhHint; render(); return; }
    if (e.target.closest('[data-dict-start]')) { startDictationSession(); return; }
    if (e.target.closest('[data-dict-exit]')) { clearDictTimers(); state.dictSession = null; render(); return; }
    if (e.target.closest('[data-dict-replay]')) {
      const ds = state.dictSession;
      if (ds && ds.items[ds.index]) {
        clearDictTimers();
        updateDictStatusDOM('正在重听本题……');
        speakText(ds.items[ds.index].tts || ds.items[ds.index].kana, document.getElementById('dict-replay-btn'), () => {
          if (state.dictSession && state.dictSession.phase === 'active' && !state.dictSession.paused) {
            startDictationWait();
          }
        }, ds.items[ds.index].id);
      }
      return;
    }
    if (e.target.closest('[data-dict-pause]')) {
      const ds = state.dictSession;
      if (!ds) return;
      saveCurrentDictationWork();
      ds.paused = !ds.paused;
      if (ds.paused) clearDictTimers();
      render();
      if (!ds.paused) runDictationPlayback();
      return;
    }
    if (e.target.closest('[data-dict-peek]')) {
      const ds = state.dictSession;
      if (!ds) return;
      saveCurrentDictationWork();
      ds.peek = !ds.peek;
      render(); return;
    }
    if (e.target.closest('[data-dict-prev]')) { advanceDictation(-1); return; }
    if (e.target.closest('[data-dict-next]')) { advanceDictation(1); return; }
    if (e.target.closest('[data-dict-finish-now]')) {
      const ds = state.dictSession;
      if (!ds) return;
      clearDictTimers(); saveCurrentDictationWork();
      ds.items = ds.items.slice(0, ds.index + 1);
      ds.phase = 'done';
      render(); return;
    }
    if (e.target.closest('[data-canvas-clear]')) {
      currentStrokes = []; mountDictationCanvas(); return;
    }
    if (e.target.closest('[data-canvas-undo]')) {
      currentStrokes.pop(); mountDictationCanvas(); return;
    }
    const dictMark = e.target.closest('[data-dict-mark]');
    if (dictMark && state.dictSession) {
      const [idxStr, val] = dictMark.getAttribute('data-dict-mark').split(':');
      const idx = parseInt(idxStr, 10);
      const isOk = val === 'ok';
      state.dictSession.results[idx] = isOk;
      const w = state.dictSession.items[idx];
      if (w) setMastery(w.id, isOk ? 3 : 1);
      render(); return;
    }
    if (e.target.closest('[data-dict-save-log]') && state.dictSession) {
      const ds = state.dictSession;
      const wrongIds = ds.items.filter((w, idx) => ds.results[idx] === false).map(w => w.id);
      const log = recordDailyPass({
        modeLabel: '报听写',
        scopeLabel: state.customDictIds ? `复习错词听写 (${ds.items.length}词)` : `听写练习 (${ds.items.length}词)`,
        words: ds.items,
        explicitWrongIds: wrongIds,
        applyCurve: false, // individual marks already updated mastery
      });
      render();
      if (log) showToast(`已存档 ${log.dateLabel} 听写记录（共 ${log.total} 词 · 错 ${log.errorWordCount} 词）`);
      return;
    }
    if (e.target.closest('[data-dict-star-wrongs]') && state.dictSession) {
      let cnt = 0;
      state.dictSession.items.forEach((w, idx) => {
        if (state.dictSession.results[idx] === false) {
          const rec = Object.assign({}, getRecord(w.id));
          rec.star = true;
          state.progress[w.id] = rec;
          cnt++;
        }
      });
      saveProgress(state.progress);
      render();
      showToast(cnt ? `已将 ${cnt} 个写错的词加入收藏` : '请先勾选标红「写错」的词条');
      return;
    }

    // Word row actions
    const starBtn = e.target.closest('[data-star]');
    if (starBtn) {
      e.stopPropagation();
      toggleStar(starBtn.getAttribute('data-star'));
      if (state.detailWord && e.target.closest('#modal-root')) { modalMutatedProgress = true; renderModals(); }
      else render();
      return;
    }
    const cycleLv = e.target.closest('[data-cycle-lv]');
    if (cycleLv) { const id = cycleLv.getAttribute('data-cycle-lv'); setMastery(id, (getRecord(id).lv + 1) % 4); render(); return; }
    const toggleConj = e.target.closest('[data-toggle-conj]');
    if (toggleConj) { const id = toggleConj.getAttribute('data-toggle-conj'); state.collapsedVerbIds[id] = !state.collapsedVerbIds[id]; render(); return; }

    // Flashcards
    if (e.target.closest('[data-flip-card]')) {
      state.studyFlipped = !state.studyFlipped; render();
      if (state.studyFlipped && state.studyMode === 'zh2jp') {
        const w = state.studyQueue[state.studyIndex];
        if (w) speakText(w.tts || w.kana, document.getElementById('flashcard-speak-btn'), null, w.id);
      }
      return;
    }
    const rateBtn = e.target.closest('[data-rate]');
    if (rateBtn) { handleStudyRate(parseInt(rateBtn.getAttribute('data-rate'), 10)); return; }
    if (e.target.closest('[data-toggle-kana]')) { state.studyShowKana = !state.studyShowKana; render(); return; }
    if (e.target.closest('[data-toggle-romaji]')) { state.studyShowRomaji = !state.studyShowRomaji; render(); return; }
    if (e.target.closest('[data-study-shuffle]') || e.target.closest('[data-study-reset]')) {
      buildStudyQueue(state.studyScope, true); render(); showToast('已打乱当前词组顺序'); autoSpeakCurrentCard(); return;
    }

    // Verbs + 3-State Red Highlight + "今日已过" (ONLY interacted words!)
    const toggleRed = e.target.closest('[data-toggle-red]');
    if (toggleRed) {
      const k = toggleRed.getAttribute('data-toggle-red');
      const wid = k.split(':')[0];
      const spk = toggleRed.getAttribute('data-red-speak');
      const spkId = toggleRed.getAttribute('data-red-speak-id');
      if (state.verbMarkedCells[k]) delete state.verbMarkedCells[k];
      else state.verbMarkedCells[k] = true;
      state.verbSessionTouched[wid] = true;
      render();
      if (spk) speakText(spk, null, null, spkId);
      return;
    }
    if (e.target.closest('[data-verb-clear-red]')) {
      state.verbMarkedCells = {}; render(); showToast('已清空所有红色高光标记'); return;
    }
    if (e.target.closest('[data-verb-clear-touched]')) {
      state.verbSessionTouched = {};
      state.verbSessionDotClicked = {};
      render(); showToast('已清零本次交互记录'); return;
    }
    if (e.target.closest('[data-verb-toggle-curve]')) {
      state.verbApplyCurveOnPass = !state.verbApplyCurveOnPass; render(); return;
    }
    if (e.target.closest('[data-verb-clear-custom]')) {
      state.verbCustomIds = null; state.verbCustomLabel = ''; render(); return;
    }
    if (e.target.closest('[data-verb-pass-today]')) {
      const words = getFilteredVerbsList().filter(w => !!state.verbSessionTouched[w.id]);
      if (!words.length) {
        showToast('请先在表格里点击揭晓、标红、点读或点击圆点，再点「今日已过」');
        return;
      }
      const scopeDesc = state.verbCustomIds
        ? `${state.verbCustomLabel} (已交互 ${words.length}词)`
        : (state.verbLessonFilter !== 'all'
          ? (state.verbLessonFilter === 'extra' ? '情景拓展动词' : `第 ${state.verbLessonFilter} 课动词`)
          : (state.verbGroupFilter !== 'all' ? `${state.verbGroupFilter}类动词` : '动词总表')) + ` (已交互 ${words.length}词)`;
      const log = recordDailyPass({
        modeLabel: '动词批量默写',
        scopeLabel: scopeDesc,
        words,
        redCellsMap: state.verbMarkedCells,
        manualDotIds: Object.keys(state.verbSessionDotClicked).filter(id => state.verbSessionDotClicked[id]),
        applyCurve: state.verbApplyCurveOnPass,
      });
      state.verbMarkedCells = {};
      state.verbSessionTouched = {};
      state.verbSessionDotClicked = {};
      render();
      if (log) {
        showToast(`✓ 已存档 ${log.dateLabel} 实际交互的 ${log.total} 个动词（红标错词 ${log.errorWordCount} 个）${state.verbApplyCurveOnPass ? '，记忆曲线已更新' : ''}`);
      }
      return;
    }

    const vg = e.target.closest('[data-verb-group]');
    if (vg) { state.verbGroupFilter = vg.getAttribute('data-verb-group'); render(); return; }
    if (e.target.closest('[data-verb-toggle-extra]')) {
      state.verbIncludeExtra = !state.verbIncludeExtra;
      if (!state.verbIncludeExtra && state.verbLessonFilter === 'extra') state.verbLessonFilter = 'all';
      render(); return;
    }
    const vCol = e.target.closest('[data-toggle-verb-col]');
    if (vCol) {
      const k = vCol.getAttribute('data-toggle-verb-col');
      state.verbColsVisible[k] = !state.verbColsVisible[k];
      state.verbRevealedCells = {}; render(); return;
    }
    const vPreset = e.target.closest('[data-verb-preset]');
    if (vPreset) {
      const p = vPreset.getAttribute('data-verb-preset');
      const allFalse = { zh: false, group: false, dict: false, masu: false, te: false, nai: false, ta: false };
      if (p === 'all') state.verbColsVisible = { zh: true, group: true, dict: true, masu: true, te: true, nai: true, ta: true };
      else if (p === 'only_zh') state.verbColsVisible = Object.assign({}, allFalse, { zh: true });
      else if (p === 'only_dict') state.verbColsVisible = Object.assign({}, allFalse, { dict: true });
      else if (p === 'only_masu') state.verbColsVisible = Object.assign({}, allFalse, { masu: true });
      else if (p === 'none') state.verbColsVisible = allFalse;
      state.verbRevealedCells = {}; render(); return;
    }
    if (e.target.closest('[data-verb-reveal-all]')) {
      for (const w of ALL_WORDS) {
        if (!w.verbGroup) continue;
        for (const c of VERB_COLS) state.verbRevealedCells[`${w.id}:${c.key}`] = true;
      }
      render(); return;
    }
    if (e.target.closest('[data-verb-remask]')) { state.verbRevealedCells = {}; render(); showToast('已重新遮罩，可开始新一轮默写'); return; }
    const revCell = e.target.closest('[data-reveal-cell]');
    if (revCell) {
      const k = revCell.getAttribute('data-reveal-cell');
      const wid = k.split(':')[0];
      state.verbRevealedCells[k] = true;
      state.verbSessionTouched[wid] = true;
      const spk = revCell.getAttribute('data-reveal-speak');
      const spkId = revCell.getAttribute('data-reveal-speak-id');
      render(); if (spk) speakText(spk, null, null, spkId); return;
    }
    const togRow = e.target.closest('[data-toggle-verb-row]');
    if (togRow) {
      const id = togRow.getAttribute('data-toggle-verb-row');
      const allVis = VERB_COLS.every(c => isVerbCellVisible(id, c.key));
      for (const c of VERB_COLS) {
        if (allVis) delete state.verbRevealedCells[`${id}:${c.key}`];
        else state.verbRevealedCells[`${id}:${c.key}`] = true;
      }
      state.verbSessionTouched[id] = true;
      render(); return;
    }

    // Rules subtabs
    const rTab = e.target.closest('[data-rules-tab]');
    if (rTab) { state.rulesSubtab = rTab.getAttribute('data-rules-tab'); render(); return; }

    // Listening controls + Local Download & Source
    const lTab = e.target.closest('[data-listen-tab]');
    if (lTab) { state.listenSubtab = lTab.getAttribute('data-listen-tab'); state.listenAudioError = false; render(); return; }
    const lLesson = e.target.closest('[data-listen-lesson]');
    if (lLesson) { state.listenLesson = parseInt(lLesson.getAttribute('data-listen-lesson'), 10); state.listenTrackIdx = 0; state.listenAudioError = false; render(); return; }
    const lTrack = e.target.closest('[data-listen-track]');
    if (lTrack) { state.listenTrackIdx = parseInt(lTrack.getAttribute('data-listen-track'), 10); state.listenAudioError = false; render(); return; }
    const playTrack = e.target.closest('[data-play-lesson-track]');
    if (playTrack) {
      state.listenTrackIdx = parseInt(playTrack.getAttribute('data-play-lesson-track'), 10);
      state.listenAudioError = false;
      render();
      setTimeout(() => {
        const a = document.getElementById('lesson-audio-el');
        if (a) { a.play().catch(() => {}); }
      }, 60);
      return;
    }
    const mAns = e.target.closest('[data-mondai-toggle-ans]');
    if (mAns) {
      const mk = mAns.getAttribute('data-mondai-toggle-ans');
      state.mondaiShowAns[mk] = !state.mondaiShowAns[mk];
      render(); return;
    }
    const mAll = e.target.closest('[data-mondai-toggle-all]');
    if (mAll) {
      const lnum = mAll.getAttribute('data-mondai-toggle-all');
      const mList = MONDAI_MAP[String(lnum)] || MONDAI_MAP[parseInt(lnum, 10)] || [];
      const allOn = mList.every(m => !!state.mondaiShowAns[`${lnum}:${m.num}`]);
      for (const m of mList) state.mondaiShowAns[`${lnum}:${m.num}`] = !allOn;
      render(); return;
    }
    const lSrc = e.target.closest('[data-listen-source]');
    if (lSrc) { state.listenSource = lSrc.getAttribute('data-listen-source'); state.listenAudioError = false; render(); return; }
    if (e.target.closest('[data-pick-local-audio]')) {
      const inp = document.getElementById('custom-audio-input');
      if (inp) inp.click(); return;
    }
    const dlBtn = e.target.closest('[data-download-audio]');
    if (dlBtn) {
      downloadMp3(dlBtn.getAttribute('data-download-audio'), dlBtn.getAttribute('data-download-name')); return;
    }
    const lRate = e.target.closest('[data-listen-rate]');
    if (lRate) {
      state.listenRate = parseFloat(lRate.getAttribute('data-listen-rate'));
      syncAudioElements();
      document.querySelectorAll('[data-listen-rate]').forEach(btn => {
        btn.classList.toggle('active', parseFloat(btn.getAttribute('data-listen-rate')) === state.listenRate);
      });
      showToast(`音频语速已设为 ${state.listenRate}×`);
      return;
    }
    if (e.target.closest('[data-listen-loop]')) {
      state.listenLoop = !state.listenLoop;
      syncAudioElements();
      document.querySelectorAll('[data-listen-loop]').forEach(btn => {
        btn.classList.toggle('active', state.listenLoop);
        btn.textContent = state.listenLoop ? '单轨循环：开' : '单轨循环';
      });
      return;
    }
    const lTog = e.target.closest('[data-listen-toggle]');
    if (lTog) {
      const k = lTog.getAttribute('data-listen-toggle');
      if (k === 'hideJp') state.listenHideJp = !state.listenHideJp;
      else if (k === 'hideZh') state.listenHideZh = !state.listenHideZh;
      else if (k === 'showKana') state.listenShowKana = !state.listenShowKana;
      else if (k === 'highlight') state.listenHighlight = !state.listenHighlight;
      render(); return;
    }
    const n3P = e.target.closest('[data-n3-passage]');
    if (n3P) { state.activeN3PassageId = n3P.getAttribute('data-n3-passage'); render(); return; }
    const n3Pod = e.target.closest('[data-n3-pod]');
    if (n3Pod) { state.activePodcastId = n3Pod.getAttribute('data-n3-pod'); state.listenAudioError = false; render(); return; }

    // Lessons + Multi-select POS
    const sl = e.target.closest('[data-select-lesson]');
    if (sl) { state.activeLesson = parseInt(sl.getAttribute('data-select-lesson'), 10); state.lessonPosSelected = []; render(); return; }
    if (e.target.closest('[data-pos-clear]')) { state.lessonPosSelected = []; render(); return; }
    const posTog = e.target.closest('[data-pos-toggle]');
    if (posTog) {
      const p = posTog.getAttribute('data-pos-toggle');
      const idx = state.lessonPosSelected.indexOf(p);
      if (idx === -1) state.lessonPosSelected.push(p);
      else state.lessonPosSelected.splice(idx, 1);
      render(); return;
    }
    if (e.target.closest('[data-toggle-lesson-star]')) { state.lessonOnlyStarred = !state.lessonOnlyStarred; render(); return; }

    // Quiz
    if (e.target.closest('[data-quiz-begin]')) {
      buildQuizSession(); render();
      const qs = state.quizSession;
      if (qs && qs.questions[0] && (qs.questions[0].type === 'audio' || qs.questions[0].type === 'jp2zh')) {
        setTimeout(() => speakText(qs.questions[0].answerTts, document.getElementById('quiz-speak-btn')), 150);
      }
      return;
    }
    if (e.target.closest('[data-quiz-config]')) { state.quizSession = null; render(); return; }
    const qOpt = e.target.closest('[data-quiz-opt]');
    if (qOpt && state.quizSession && !state.quizSession.answered) {
      const idx = parseInt(qOpt.getAttribute('data-quiz-opt'), 10);
      const qs = state.quizSession;
      const q = qs.questions[qs.index];
      qs.answered = true; qs.selectedIdx = idx;
      if (q.options[idx].isCorrect) {
        qs.score++;
        if (q.word) passReview(q.word.id);
      } else {
        qs.wrongs.push(q.word || q.pq);
        if (q.word) addErrorDot(q.word.id);
      }
      render(); speakText(q.answerTts, null); return;
    }
    if (e.target.closest('[data-quiz-next]')) {
      const qs = state.quizSession;
      if (!qs) return;
      qs.index++; qs.answered = false; qs.selectedIdx = -1;
      render();
      const nextQ = qs.questions[qs.index];
      if (nextQ && (nextQ.type === 'audio' || nextQ.type === 'jp2zh')) {
        setTimeout(() => speakText(nextQ.answerTts, document.getElementById('quiz-speak-btn')), 150);
      }
      return;
    }
    if (e.target.closest('[data-star-wrongs]')) {
      if (state.quizSession) {
        for (const w of state.quizSession.wrongs) {
          if (!w.id) continue;
          const rec = Object.assign({}, getRecord(w.id));
          rec.star = true;
          state.progress[w.id] = rec;
        }
        saveProgress(state.progress); render(); showToast('已将全部错题加入收藏');
      }
      return;
    }

    // Download Center & Quick Audio Controls (use renderModals so audio keeps playing!)
    if (e.target.closest('[data-open-download]')) { state.showDownloadCenter = true; renderModals(); refreshCacheCount(); return; }
    if (e.target.closest('[data-close-download]') || e.target.id === 'download-backdrop') { state.showDownloadCenter = false; renderModals(); return; }
    const cacheBatch = e.target.closest('[data-cache-batch]');
    if (cacheBatch && window.MinnaAudio && window.MinnaAudio.cache) {
      const kind = cacheBatch.getAttribute('data-cache-batch');
      const texts = [];
      let label = '';
      if (kind === 'verbs') {
        label = '正在缓存 209 个动词 5 态发音到浏览器…';
        for (const w of ALL_WORDS) {
          if (!w.forms) continue;
          for (const m of VERB_FORM_META) {
            const f = w.forms[m.key];
            if (f) texts.push(f.kana || f.text);
          }
        }
      } else {
        label = `正在缓存全部 ${ALL_WORDS.length} 词发音到浏览器…`;
        for (const w of ALL_WORDS) texts.push(w.tts || w.kana || w.display);
      }
      state.cacheProgress = { label, done: 0, total: texts.length, fetched: 0, skipped: 0, failed: 0 };
      renderModals();
      window.MinnaAudio.cache.precacheTexts(texts, (p) => {
        state.cacheProgress = Object.assign({ label }, p);
        if (state.showDownloadCenter) renderModals();
      }).then((res) => {
        if (res && res.ok) {
          state.cacheProgress = Object.assign({ label: res.aborted ? '已停止缓存' : '✓ 缓存完成！以后均为本地 0 延迟秒播' }, res);
          refreshCacheCount();
          showToast(res.aborted ? `已停止（本次新缓存 ${res.fetched} 条）` : `✓ 已缓存 ${res.fetched + res.skipped} 条音频到浏览器本地磁盘！`);
        }
        if (state.showDownloadCenter) renderModals();
      });
      return;
    }
    if (e.target.closest('[data-cache-stop]') && window.MinnaAudio && window.MinnaAudio.cache) {
      window.MinnaAudio.cache.stopPrecache();
      showToast('正在停止缓存…');
      return;
    }
    if (e.target.closest('[data-cache-clear]') && window.MinnaAudio && window.MinnaAudio.cache) {
      if (!confirm('确定清空浏览器里的离线音频缓存吗？')) return;
      window.MinnaAudio.cache.clear().then(() => {
        state.cacheCount = 0;
        state.cacheProgress = null;
        renderModals();
        showToast('已清空浏览器音频缓存');
      });
      return;
    }
    const qEng = e.target.closest('[data-quick-engine]');
    if (qEng) {
      const eng = qEng.getAttribute('data-quick-engine');
      window.MinnaAudio.updateSettings({ engine: eng });
      renderModals();
      if (state.view === 'dictation') render();
      showToast(eng === 'webspeech' ? '已切为系统本地语音（0延迟）' : eng === 'local_mp3' ? '已切为本地单词 MP3 (./audio/words/)' : '已切为有道在线发音');
      return;
    }
    const qRate = e.target.closest('[data-quick-rate]');
    if (qRate) {
      const r = parseFloat(qRate.getAttribute('data-quick-rate'));
      window.MinnaAudio.updateSettings({ rate: r });
      document.querySelectorAll('[data-quick-rate]').forEach(b => b.classList.toggle('active', parseFloat(b.getAttribute('data-quick-rate')) === r));
      showToast(`单词播报语速已设为 ${r}×`); return;
    }
    const copyCmd = e.target.closest('[data-copy-dl-cmd]');
    if (copyCmd) {
      const cmd = copyCmd.getAttribute('data-copy-dl-cmd');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cmd).then(() => showToast('已复制下载命令，粘贴到终端即可运行')).catch(() => showToast('命令：' + cmd));
      } else {
        showToast('命令：' + cmd);
      }
      return;
    }

    // Cloud Sync Actions (GitHub Private Gist)
    if (e.target.closest('[data-cloud-topbar]')) {
      const st = window.MinnaCloudSync ? window.MinnaCloudSync.getStatus() : { configured: false };
      if (!st.configured) {
        state.showSettings = true; renderModals(); return;
      }
      window.MinnaCloudSync.syncNow(getCloudLocalPayload, applyCloudMergedPayload, { push: true }).then(res => {
        if (res.ok) showToast('✓ 已与 GitHub 云端同步最新进度');
        else if (res.error) showToast('云同步失败：' + res.error);
      });
      return;
    }
    if (e.target.closest('[data-cloud-connect]') && window.MinnaCloudSync) {
      const inp = document.getElementById('cloud-token-input');
      const tk = inp ? inp.value.trim() : '';
      if (!tk) { showToast('请先粘贴 GitHub Token'); return; }
      window.MinnaCloudSync.connect(tk, getCloudLocalPayload, applyCloudMergedPayload).then(res => {
        renderModals();
        if (res.ok) showToast(res.created ? '✓ 已创建私有云端存档，以后自动同步！' : '✓ 已连接云端并合并最新进度！');
        else showToast('连接失败：' + (res.error || '请检查 Token 与网络'));
      }).catch(err => showToast('连接失败：' + (err && err.message ? err.message : '未知错误')));
      return;
    }
    if (e.target.closest('[data-cloud-sync-now]') && window.MinnaCloudSync) {
      window.MinnaCloudSync.syncNow(getCloudLocalPayload, applyCloudMergedPayload, { push: true }).then(res => {
        renderModals();
        if (res.ok) showToast('✓ 云端同步完成');
        else if (res.error) showToast('同步失败：' + res.error);
      });
      return;
    }
    if (e.target.closest('[data-cloud-copy-link]') && window.MinnaCloudSync) {
      const url = window.MinnaCloudSync.buildShareSyncUrl();
      if (!url) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => showToast('✓ 已复制配对链接！发到 iPhone 打开一次即可自动同步')).catch(() => prompt('请手动复制此链接发到 iPhone 打开一次：', url));
      } else {
        prompt('请手动复制此链接发到 iPhone 打开一次：', url);
      }
      return;
    }
    if (e.target.closest('[data-cloud-disconnect]') && window.MinnaCloudSync) {
      if (!confirm('确定断开本设备的 GitHub 云同步吗？（本地和云端记录都不会丢失）')) return;
      window.MinnaCloudSync.disconnect();
      render();
      showToast('已断开云同步');
      return;
    }

    // Theme & Settings
    if (e.target.closest('[data-toggle-theme]')) { state.theme = state.theme === 'light' ? 'dark' : 'light'; applyTheme(); render(); return; }
    if (e.target.closest('[data-open-settings]')) { state.showSettings = true; renderModals(); return; }
    if (e.target.closest('[data-close-settings]') || e.target.id === 'settings-backdrop') { state.showSettings = false; renderModals(); return; }
    if (e.target.closest('[data-toggle-autoplay]')) {
      window.MinnaAudio.updateSettings({ autoPlay: !window.MinnaAudio.getSettings().autoPlay }); renderModals(); return;
    }
    if (e.target.closest('[data-export-progress]')) {
      const blob = new Blob([JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), progress: state.progress, dailyLogs: state.dailyLogs }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `minna_progress_${new Date().toISOString().slice(0, 10)}.json`;
      a.click(); URL.revokeObjectURL(a.href);
      showToast('进度与历史日志已导出，可拷贝到另一台电脑导入'); return;
    }
    if (e.target.closest('[data-import-progress]')) {
      const inp = document.getElementById('import-file-input');
      if (inp) inp.click(); return;
    }
    if (e.target.closest('[data-reset-progress]')) {
      if (confirm('确定要清空所有掌握进度、收藏记录与每日学习日志吗？此操作不可撤销。')) {
        state.syncMeta.globalResetAt = Date.now();
        state.syncMeta.deletedLogIds = {};
        saveSyncMeta(state.syncMeta);
        state.progress = {}; saveProgress(state.progress);
        state.dailyLogs = []; saveDailyLogs(state.dailyLogs);
        state.reviewQueue = []; state.reviewBatchTouched = {}; state.reviewBatchMarked = {}; state.reviewBatchRevealed = {};
        state.verbSessionTouched = {}; state.verbMarkedCells = {}; state.batchSelectedIds = {};
        state.showSettings = false; render(); showToast('已重置全部学习进度与日志');
      }
      return;
    }
  });

  // Right-click on any 4-dot widget -> reset word back to "还没背" (untouched)
  document.addEventListener('contextmenu', (e) => {
    const dotBtn = e.target.closest('[data-dot-word]');
    if (!dotBtn) return;
    e.preventDefault();
    e.stopPropagation();
    const id = dotBtn.getAttribute('data-dot-word');
    resetWordMemory(id);
    if (e.target.closest('#modal-root')) renderModals();
    else render();
    showToast('已重置该词的错误点与记牢点（恢复为「还没背」）');
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'topic-search-input') { state.topicSearch = e.target.value; render(); }
    else if (e.target.id === 'verb-search-input') { state.verbSearch = e.target.value; render(); }
    else if (e.target.id === 'lesson-search-input') { state.lessonSearch = e.target.value; render(); }
    else if (e.target.id === 'review-search-input') { state.reviewSearch = e.target.value; render(); }
    else if (e.target.id === 'global-search-input') { state.globalSearchQuery = e.target.value; renderModals(); }
    else if (e.target.id === 'dict-type-input' && state.dictSession) {
      state.dictSession.typed[state.dictSession.index] = e.target.value;
    }
  });

  document.addEventListener('change', (e) => {
    const bChk = e.target.closest('[data-batch-check]');
    if (bChk) {
      const wid = bChk.getAttribute('data-batch-check');
      if (bChk.checked) state.batchSelectedIds[wid] = true;
      else delete state.batchSelectedIds[wid];
      render();
      return;
    }
    if (e.target.id === 'batch-manage-scope') {
      state.batchManageScope = e.target.value; render(); return;
    }
    if (e.target.id === 'study-scope-select') {
      state.studyScope = e.target.value; buildStudyQueue(state.studyScope, false); render(); autoSpeakCurrentCard();
    } else if (e.target.id === 'study-mode-select') {
      state.studyMode = e.target.value; state.studyFlipped = false; render(); autoSpeakCurrentCard();
    } else if (e.target.id === 'dict-scope-select') {
      state.customDictIds = null; state.dictScope = e.target.value; state.dictPosSelected = []; render();
    } else if (e.target.id === 'quick-audio-engine') {
      window.MinnaAudio.updateSettings({ engine: e.target.value });
      showToast(e.target.value === 'webspeech' ? '已切为系统本地语音（0延迟）' : e.target.value === 'local_mp3' ? '已切为本地单词 MP3 (./audio/words/)' : '已切为有道在线发音（预加载）');
    } else if (e.target.id === 'quick-audio-rate') {
      window.MinnaAudio.updateSettings({ rate: parseFloat(e.target.value) });
      showToast(`播报语速已设为 ${e.target.value}×`);
    } else if (e.target.id === 'dict-count-select') {
      state.dictCount = parseInt(e.target.value, 10);
    } else if (e.target.id === 'dict-paper-select') {
      state.dictPaperMode = e.target.value;
    } else if (e.target.id === 'dict-repeats-select') {
      state.dictRepeats = parseInt(e.target.value, 10);
    } else if (e.target.id === 'dict-interval-select') {
      state.dictInterval = parseInt(e.target.value, 10);
    } else if (e.target.id === 'verb-lesson-select') {
      state.verbLessonFilter = e.target.value; render();
    } else if (e.target.id === 'quiz-type-select') {
      state.quizType = e.target.value; render();
    } else if (e.target.id === 'quiz-scope-select') {
      state.quizScope = e.target.value;
    } else if (e.target.id === 'quiz-count-select') {
      state.quizCount = parseInt(e.target.value, 10);
    } else if (e.target.id === 'set-audio-engine') {
      window.MinnaAudio.updateSettings({ engine: e.target.value });
      showToast(e.target.value === 'webspeech' ? '已切为系统本地语音（0延迟离线）' : e.target.value === 'local_mp3' ? '已切为本地单词 MP3 (./audio/words/)' : '已切为有道在线发音（自动预加载）');
    } else if (e.target.id === 'set-audio-rate') {
      window.MinnaAudio.updateSettings({ rate: parseFloat(e.target.value) });
      showToast(`点读语速已调整为 ${e.target.value}×`);
    } else if (e.target.id === 'custom-audio-input' && e.target.files && e.target.files[0]) {
      if (state.listenCustomUrl) { try { URL.revokeObjectURL(state.listenCustomUrl); } catch {} }
      const file = e.target.files[0];
      state.listenCustomUrl = URL.createObjectURL(file);
      state.listenCustomName = file.name;
      state.listenSource = 'custom';
      state.listenAudioError = false;
      render();
      showToast(`已加载本地音频：${file.name}`);
    } else if (e.target.id === 'import-file-input' && e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          const prog = parsed.progress || parsed;
          if (typeof prog !== 'object') throw new Error('bad format');
          state.progress = Object.assign({}, state.progress, prog);
          saveProgress(state.progress);
          if (Array.isArray(parsed.dailyLogs)) {
            const seen = new Set(state.dailyLogs.map(x => x.id));
            const merged = state.dailyLogs.concat(parsed.dailyLogs.filter(x => x && !seen.has(x.id)));
            merged.sort((a, b) => String(b.id).localeCompare(String(a.id)));
            state.dailyLogs = merged.slice(0, 120);
            saveDailyLogs(state.dailyLogs);
          }
          state.showSettings = false; render();
          showToast('进度与历史日志已成功导入并合并');
        } catch { showToast('导入失败：JSON 文件格式不正确'); }
      };
      reader.readAsText(e.target.files[0]);
    }
  });

  function handleStudyRate(lv) {
    const w = state.studyQueue[state.studyIndex];
    if (!w) return;
    setMastery(w.id, lv);
    state.studySessionDone++;
    if (lv === 1) {
      const insertAt = Math.min(state.studyIndex + 4, state.studyQueue.length);
      state.studyQueue.splice(insertAt, 0, w);
    }
    state.studyIndex++;
    state.studyFlipped = false;
    render();
    autoSpeakCurrentCard();
  }

  document.addEventListener('keydown', (e) => {
    // Global Quick Search: Ctrl+K / Cmd+K
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      state.showGlobalSearch = !state.showGlobalSearch;
      renderModals();
      if (state.showGlobalSearch) setTimeout(() => { const inp = document.getElementById('global-search-input'); if (inp) inp.focus(); }, 20);
      return;
    }
    if (e.key === 'Escape') {
      if (state.detailWord) { closeWordModal(); return; }
      if (state.showGlobalSearch) { state.showGlobalSearch = false; renderModals(); return; }
      if (state.showDownloadCenter) { state.showDownloadCenter = false; renderModals(); return; }
      if (state.showSettings) { state.showSettings = false; renderModals(); return; }
    }
    if (e.target && e.target.id === 'dict-type-input' && e.key === 'Enter') {
      e.preventDefault(); advanceDictation(1); return;
    }
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

    if (e.key === '/' && !state.detailWord && !state.showSettings && !state.showDownloadCenter && !state.showGlobalSearch) {
      e.preventDefault();
      state.showGlobalSearch = true; renderModals();
      setTimeout(() => { const inp = document.getElementById('global-search-input'); if (inp) inp.focus(); }, 20);
      return;
    }

    if (state.view === 'quiz' && state.quizSession && state.quizSession.index < state.quizSession.questions.length && !state.detailWord) {
      const qs = state.quizSession;
      const q = qs.questions[qs.index];
      if (!qs.answered && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        const btn = document.querySelector(`[data-quiz-opt="${idx}"]`);
        if (btn) { e.preventDefault(); btn.click(); }
        return;
      }
      if (qs.answered && (e.key === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        const nxt = document.querySelector('[data-quiz-next]');
        if (nxt) nxt.click();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault(); speakText(q.answerTts, document.getElementById('quiz-speak-btn'));
        return;
      }
    }

    if (state.view === 'dictation' && state.dictSession && state.dictSession.phase === 'active') {
      const ds = state.dictSession;
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        const btn = document.querySelector('[data-dict-replay]');
        if (btn) btn.click();
      } else if (e.key === 'Enter') {
        e.preventDefault(); advanceDictation(1);
      }
      return;
    }

    if (state.view === 'review' && state.reviewSubtab === 'session' && state.reviewCarryMode === 'flashcard' && state.reviewQueue[state.reviewIndex] && !state.detailWord && !state.showSettings && !state.showDownloadCenter && !state.showGlobalSearch) {
      const w = state.reviewQueue[state.reviewIndex];
      if (e.code === 'Space') {
        e.preventDefault(); state.reviewFlipped = !state.reviewFlipped; render();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault(); speakText(w.tts || w.kana, document.getElementById('review-speak-btn'), null, w.id);
      } else if (state.reviewFlipped && e.key === '1') {
        e.preventDefault(); handleReviewDecision(false);
      } else if (state.reviewFlipped && e.key === '3') {
        e.preventDefault(); handleReviewDecision(true);
      }
      return;
    }

    if (state.view === 'study' && state.studyQueue[state.studyIndex] && !state.detailWord && !state.showSettings) {
      const w = state.studyQueue[state.studyIndex];
      if (e.code === 'Space') {
        e.preventDefault();
        state.studyFlipped = !state.studyFlipped; render();
        if (state.studyFlipped && state.studyMode === 'zh2jp') {
          speakText(w.tts || w.kana, document.getElementById('flashcard-speak-btn'), null, w.id);
        }
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault(); speakText(w.tts || w.kana, document.getElementById('flashcard-speak-btn'), null, w.id);
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault(); toggleStar(w.id); render();
      } else if (state.studyFlipped && (e.key === '1' || e.key === '2' || e.key === '3')) {
        e.preventDefault(); handleStudyRate(parseInt(e.key, 10));
      }
    }
  });

  render();

  // Boot GitHub Private Gist Cloud Sync (auto-pair from #cloud_token=... + auto-pull on open & app resume)
  if (window.MinnaCloudSync) {
    window.MinnaCloudSync.onStatusChange(() => {
      // Update topbar cloud badge & settings modal cleanly without disturbing active <audio>
      const btn = document.querySelector('[data-cloud-topbar]');
      if (btn) {
        const c = window.MinnaCloudSync.getStatus();
        const dot = btn.querySelector('.sync-dot');
        const sp = btn.querySelector('span:last-child');
        if (dot) dot.className = 'sync-dot ' + c.state;
        if (sp) sp.textContent = c.configured ? (c.state === 'syncing' ? '同步中' : '已同步') : '云同步';
      }
      if (state.showSettings) renderModals();
    });
    const pairedNow = window.MinnaCloudSync.consumeHashPairing();
    const initStatus = window.MinnaCloudSync.getStatus();
    if (initStatus.configured) {
      window.MinnaCloudSync.syncNow(getCloudLocalPayload, applyCloudMergedPayload, { push: pairedNow }).then(res => {
        if (pairedNow && res.ok) showToast('✓ iPhone/设备云同步配对成功，进度已拉取！');
      });
    }
    let lastResumePull = Date.now();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (!window.MinnaCloudSync.getStatus().configured) return;
      if (Date.now() - lastResumePull < 15000) return;
      lastResumePull = Date.now();
      window.MinnaCloudSync.syncNow(getCloudLocalPayload, applyCloudMergedPayload, { push: false });
    });
  }
})();
