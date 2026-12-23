// GitHub 私有 Gist 云端自动同步引擎（零后端 / 免费 / 跨设备自动合并）
// Token 仅存储在用户当前浏览器的 localStorage 中，绝不写入仓库代码。
(function () {
  'use strict';

  const CFG_KEY = 'minna_cloud_sync_v1';
  const GIST_FILE = 'minna_nihongo_sync_v1.json';
  const GIST_DESC = '大家的日本语 初级1 · 个人学习记录云同步';
  const DEFAULT_PAGES_URL = 'https://xinyisun-creator.github.io/nihonggo_sohard/';

  let cfg = loadCfg();
  let runtime = {
    state: cfg.token ? 'idle' : 'off', // off | idle | syncing | synced | error
    message: cfg.token ? (cfg.lastSyncAt ? '已连接云端' : '待同步') : '未开启云同步',
    lastError: '',
  };
  let statusListeners = [];
  let pushTimer = null;
  let inFlight = false;
  let pendingPush = false;

  function loadCfg() {
    try {
      const raw = JSON.parse(localStorage.getItem(CFG_KEY) || '{}') || {};
      return {
        token: raw.token || '',
        gistId: raw.gistId || '',
        login: raw.login || '',
        lastSyncAt: raw.lastSyncAt || 0,
      };
    } catch {
      return { token: '', gistId: '', login: '', lastSyncAt: 0 };
    }
  }

  function saveCfg() {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch {}
  }

  function emitStatus(patch) {
    runtime = Object.assign({}, runtime, patch);
    for (const fn of statusListeners) {
      try { fn(getStatus()); } catch {}
    }
  }

  function getStatus() {
    return Object.assign({}, runtime, {
      configured: !!cfg.token,
      gistId: cfg.gistId,
      login: cfg.login,
      lastSyncAt: cfg.lastSyncAt,
      tokenMask: cfg.token ? (cfg.token.slice(0, 6) + '••••' + cfg.token.slice(-4)) : '',
    });
  }

  // Parse one-click pairing hash (#cloud_token=...&gist=...) and immediately scrub it from URL bar!
  function consumeHashPairing() {
    try {
      const h = window.location.hash || '';
      if (!h.includes('cloud_token=')) return false;
      const params = new URLSearchParams(h.replace(/^#/, ''));
      const tk = (params.get('cloud_token') || '').trim();
      const gid = (params.get('gist') || '').trim();
      if (!tk) return false;
      cfg.token = tk;
      if (gid) cfg.gistId = gid;
      saveCfg();
      emitStatus({ state: 'idle', message: '已接收配对口令，正在同步…', lastError: '' });
      // Scrub token from address bar immediately
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } else {
        window.location.hash = '';
      }
      return true;
    } catch {
      return false;
    }
  }

  async function ghFetch(path, options) {
    if (!cfg.token) throw new Error('尚未配置 GitHub Token');
    const opts = options || {};
    const headers = Object.assign({
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + cfg.token,
    }, opts.headers || {});
    if (opts.body) headers['Content-Type'] = 'application/json';
    const resp = await fetch('https://api.github.com' + path, {
      method: opts.method || 'GET',
      headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      cache: 'no-store',
    });
    if (resp.status === 401) throw new Error('Token 无效或已过期，请重新生成');
    if (resp.status === 403) throw new Error('权限不足，请确认 Token 勾选了 gist 权限');
    if (resp.status === 404) {
      const err = new Error('NOT_FOUND');
      err.code = 404;
      throw err;
    }
    if (!resp.ok) throw new Error('GitHub 接口错误 (HTTP ' + resp.status + ')');
    return resp.json();
  }

  function mergeCloudData(local, remote) {
    const loc = local || {};
    const rem = remote || {};
    const globalResetAt = Math.max(loc.globalResetAt || 0, rem.globalResetAt || 0);

    // Merge progress records by updatedAt timestamp (resets/clears win when newer!)
    const mergedProgress = {};
    const locProg = loc.progress || {};
    const remProg = rem.progress || {};
    const allWordIds = new Set(Object.keys(locProg).concat(Object.keys(remProg)));

    for (const id of allWordIds) {
      const a = locProg[id];
      const b = remProg[id];
      let chosen = null;
      if (a && !b) chosen = a;
      else if (!a && b) chosen = b;
      else if (a && b) {
        const ta = a.updatedAt || 0;
        const tb = b.updatedAt || 0;
        if (ta !== tb) chosen = ta > tb ? a : b;
        else chosen = (a.reviews || 0) >= (b.reviews || 0) ? a : b;
      }
      if (!chosen) continue;
      if (globalResetAt && (chosen.updatedAt || 0) > 0 && chosen.updatedAt < globalResetAt) continue;
      if (globalResetAt && !chosen.updatedAt) continue;
      mergedProgress[id] = Object.assign({}, chosen);
    }

    // Merge deleted log tombstones
    const mergedDeleted = Object.assign({}, rem.deletedLogIds || {}, loc.deletedLogIds || {});
    for (const k of Object.keys(mergedDeleted)) {
      const lv = (loc.deletedLogIds && loc.deletedLogIds[k]) || 0;
      const rv = (rem.deletedLogIds && rem.deletedLogIds[k]) || 0;
      mergedDeleted[k] = Math.max(lv, rv);
    }

    // Merge dailyLogs (union minus deleted tombstones minus pre-globalResetAt)
    const logMap = new Map();
    for (const arr of [rem.dailyLogs || [], loc.dailyLogs || []]) {
      for (const item of arr) {
        if (!item || !item.id) continue;
        if (mergedDeleted[item.id]) continue;
        const logTs = parseInt(String(item.id).replace(/^log-/, ''), 10) || 0;
        if (globalResetAt && logTs > 0 && logTs < globalResetAt) continue;
        if (!logMap.has(item.id)) logMap.set(item.id, item);
      }
    }
    const mergedLogs = Array.from(logMap.values())
      .sort((a, b) => String(b.id).localeCompare(String(a.id)))
      .slice(0, 120);

    return {
      version: 3,
      updatedAt: Date.now(),
      globalResetAt,
      deletedLogIds: mergedDeleted,
      progress: mergedProgress,
      dailyLogs: mergedLogs,
    };
  }

  async function findOrCreateGist(initialPayload) {
    // 1. Verify token & get account login
    const user = await ghFetch('/user');
    cfg.login = user.login || '';

    // 2. Try existing gistId first
    if (cfg.gistId) {
      try {
        const g = await ghFetch('/gists/' + encodeURIComponent(cfg.gistId));
        if (g && g.files && g.files[GIST_FILE]) {
          saveCfg();
          return { gist: g, created: false };
        }
      } catch (e) {
        if (e.code !== 404) throw e;
        cfg.gistId = '';
      }
    }

    // 3. Search user's gists for GIST_FILE so a 2nd device finds the exact same Gist automatically!
    const list = await ghFetch('/gists?per_page=100');
    if (Array.isArray(list)) {
      const match = list.find(g => g && g.files && g.files[GIST_FILE]);
      if (match) {
        cfg.gistId = match.id;
        saveCfg();
        const full = await ghFetch('/gists/' + encodeURIComponent(match.id));
        return { gist: full, created: false };
      }
    }

    // 4. Create brand new private Gist
    const created = await ghFetch('/gists', {
      method: 'POST',
      body: {
        description: GIST_DESC,
        public: false,
        files: {
          [GIST_FILE]: { content: JSON.stringify(initialPayload) },
        },
      },
    });
    cfg.gistId = created.id;
    cfg.lastSyncAt = Date.now();
    saveCfg();
    return { gist: created, created: true };
  }

  async function extractGistPayload(gist) {
    const file = gist && gist.files && gist.files[GIST_FILE];
    if (!file) return null;
    let rawText = file.content || '';
    if (file.truncated && file.raw_url) {
      const r = await fetch(file.raw_url, { cache: 'no-store' });
      if (r.ok) rawText = await r.text();
    }
    try { return JSON.parse(rawText); } catch { return null; }
  }

  async function syncNow(getLocalPayload, applyMergedPayload, opts) {
    if (!cfg.token) return { ok: false, reason: 'not_configured' };
    if (inFlight) {
      pendingPush = true;
      return { ok: false, reason: 'busy' };
    }
    inFlight = true;
    emitStatus({ state: 'syncing', message: '正在云同步…', lastError: '' });

    try {
      const localData = getLocalPayload();
      const { gist, created } = await findOrCreateGist(localData);
      if (created) {
        emitStatus({ state: 'synced', message: '已建云端存档', lastError: '' });
        return { ok: true, created: true };
      }

      const remoteData = await extractGistPayload(gist);
      const merged = mergeCloudData(localData, remoteData || {});
      applyMergedPayload(merged);

      // Push merged back if local had changes or push requested
      const shouldPush = !opts || opts.push !== false;
      if (shouldPush) {
        await ghFetch('/gists/' + encodeURIComponent(cfg.gistId), {
          method: 'PATCH',
          body: {
            description: GIST_DESC,
            files: {
              [GIST_FILE]: { content: JSON.stringify(merged) },
            },
          },
        });
      }
      cfg.lastSyncAt = Date.now();
      saveCfg();
      emitStatus({ state: 'synced', message: '已云同步', lastError: '' });
      return { ok: true, merged };
    } catch (e) {
      const msg = (e && e.message) ? e.message : '网络异常，暂存本地';
      emitStatus({ state: 'error', message: '同步失败', lastError: msg });
      return { ok: false, error: msg };
    } finally {
      inFlight = false;
      if (pendingPush) {
        pendingPush = false;
        setTimeout(() => syncNow(getLocalPayload, applyMergedPayload, { push: true }), 800);
      }
    }
  }

  async function connect(token, getLocalPayload, applyMergedPayload) {
    const clean = String(token || '').trim();
    if (!clean) throw new Error('请先粘贴 GitHub Token');
    cfg.token = clean;
    cfg.gistId = '';
    saveCfg();
    const res = await syncNow(getLocalPayload, applyMergedPayload, { push: true });
    if (!res.ok) {
      // Revert invalid token so user isn't stuck in error loop
      if (res.error && (res.error.includes('无效') || res.error.includes('权限'))) {
        cfg.token = '';
        cfg.gistId = '';
        saveCfg();
        emitStatus({ state: 'off', message: '未开启云同步', lastError: res.error });
      }
    }
    return res;
  }

  function schedulePush(getLocalPayload, applyMergedPayload) {
    if (!cfg.token) return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushTimer = null;
      syncNow(getLocalPayload, applyMergedPayload, { push: true });
    }, 2200);
  }

  function disconnect() {
    if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
    cfg = { token: '', gistId: '', login: '', lastSyncAt: 0 };
    saveCfg();
    emitStatus({ state: 'off', message: '未开启云同步', lastError: '' });
  }

  function buildShareSyncUrl() {
    if (!cfg.token) return '';
    const base = (window.location.protocol === 'http:' || window.location.protocol === 'https:')
      ? (window.location.origin + window.location.pathname)
      : DEFAULT_PAGES_URL;
    const qs = new URLSearchParams({ cloud_token: cfg.token });
    if (cfg.gistId) qs.set('gist', cfg.gistId);
    return base + '#' + qs.toString();
  }

  window.MinnaCloudSync = {
    getStatus,
    consumeHashPairing,
    connect,
    syncNow,
    schedulePush,
    disconnect,
    buildShareSyncUrl,
    onStatusChange: (fn) => { if (typeof fn === 'function') statusListeners.push(fn); },
  };
})();
