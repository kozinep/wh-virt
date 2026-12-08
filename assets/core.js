/* ============================================================
   Академия Архитектора — ядро
   Прогресс, Supabase Auth, синхронизация, навигация, тосты.
   Зависимости: data.js и модули должны быть подключены раньше.
   ============================================================ */
(function () {
  'use strict';

  const SUPABASE_URL = 'https://ewvgoniyfpqvwtdutrwm.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_SydVAvQFiSI6wKeqnasbaQ_2HQah3X1';

  const PROGRESS_KEY = 'academy.progress.v1';
  const SESSION_KEY = 'academy.session.v1';
  const CLOUD_TABLE = 'academy_progress';

  const modules = () => window.ACADEMY_MODULES || [];

  function getModule(id) {
    return modules().find((m) => m.id === id) || null;
  }

  /* ============================================================
     PROGRESS MODEL
     ============================================================ */
  function blankModule() {
    return {
      visited: {},
      lastSection: null,
      quiz: { answers: {}, best: 0, clearedAt: 0 },
      completedAt: null,
      lastActiveAt: null
    };
  }

  function blankProgress() {
    return { version: 1, ownerId: null, modules: {}, updatedAt: null };
  }

  function normalizeModule(raw) {
    const m = blankModule();
    if (!raw || typeof raw !== 'object') return m;

    m.lastSection = typeof raw.lastSection === 'string' ? raw.lastSection : null;
    m.completedAt = Number.isFinite(raw.completedAt) ? raw.completedAt : null;
    m.lastActiveAt = Number.isFinite(raw.lastActiveAt) ? raw.lastActiveAt : null;

    if (raw.visited && typeof raw.visited === 'object') {
      Object.keys(raw.visited).forEach((id) => {
        if (raw.visited[id]) m.visited[id] = true;
      });
    }

    const q = raw.quiz && typeof raw.quiz === 'object' ? raw.quiz : {};
    m.quiz.best = Number.isFinite(q.best) ? Math.max(0, q.best) : 0;
    m.quiz.clearedAt = Number.isFinite(q.clearedAt) ? q.clearedAt : 0;

    if (q.answers && typeof q.answers === 'object') {
      Object.keys(q.answers).forEach((key) => {
        const qi = Number(key);
        const value = q.answers[key];
        const oi = typeof value === 'number' ? value : value && Number(value.o);
        const at = value && typeof value === 'object' && Number.isFinite(value.at) ? value.at : 0;
        if (Number.isInteger(qi) && qi >= 0 && Number.isInteger(oi) && oi >= 0) {
          m.quiz.answers[String(qi)] = { o: oi, at };
        }
      });
    }
    return m;
  }

  function normalizeProgress(raw) {
    const p = blankProgress();
    if (!raw || typeof raw !== 'object') return p;

    p.ownerId = typeof raw.ownerId === 'string' ? raw.ownerId : null;
    p.updatedAt = typeof raw.updatedAt === 'string' ? raw.updatedAt : null;

    if (raw.modules && typeof raw.modules === 'object') {
      Object.keys(raw.modules).forEach((id) => {
        p.modules[id] = normalizeModule(raw.modules[id]);
      });
    }
    return p;
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      return normalizeProgress(raw ? JSON.parse(raw) : null);
    } catch (e) {
      return blankProgress();
    }
  }

  let progress = loadProgress();
  const listeners = [];

  function notify() {
    listeners.forEach((fn) => {
      try { fn(progress); } catch (e) { console.warn('[academy]', e); }
    });
  }

  function moduleProgress(id) {
    if (!progress.modules[id]) progress.modules[id] = blankModule();
    return progress.modules[id];
  }

  function writeLocalProgress() {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)); } catch (e) {}
    notify();
  }

  function persistProgress() {
    progress.updatedAt = new Date().toISOString();
    writeLocalProgress();
    scheduleCloudSync();
  }

  function markVisited(moduleId, sectionId) {
    if (!moduleId || !sectionId) return;
    const m = moduleProgress(moduleId);
    let changed = false;
    if (!m.visited[sectionId]) {
      m.visited[sectionId] = true;
      changed = true;
    }
    if (m.lastSection !== sectionId) {
      m.lastSection = sectionId;
      changed = true;
    }
    if (changed) {
      m.lastActiveAt = Date.now();
      checkCompletion(moduleId);
      persistProgress();
    }
  }

  function checkCompletion(moduleId) {
    const mod = getModule(moduleId);
    if (!mod) return;
    const m = moduleProgress(moduleId);
    const units = (mod.sections || []).map((s) => s.id).concat(['quiz', 'cards']);
    const visitedAll = units.every((id) => m.visited[id]);
    const quizDone = !mod.quiz || Object.keys(m.quiz.answers).length === mod.quiz.length;
    if (visitedAll && quizDone && !m.completedAt) {
      m.completedAt = Date.now();
      m.quiz.best = Math.max(m.quiz.best || 0, scoreFromAnswers(moduleId));
    }
  }

  function scoreFromAnswers(moduleId) {
    const mod = getModule(moduleId);
    const m = moduleProgress(moduleId);
    if (!mod || !mod.quiz) return 0;
    return Object.keys(m.quiz.answers).filter((key) => {
      const item = mod.quiz[Number(key)];
      return item && m.quiz.answers[key].o === item.answer;
    }).length;
  }

  function answeredCount(moduleId) {
    return Object.keys(moduleProgress(moduleId).quiz.answers).length;
  }

  function saveAnswer(moduleId, qi, oi) {
    const mod = getModule(moduleId);
    if (!mod || !mod.quiz || !mod.quiz[qi]) return;
    if (!Number.isInteger(oi) || oi < 0 || oi >= mod.quiz[qi].options.length) return;

    const m = moduleProgress(moduleId);
    m.quiz.answers[String(qi)] = { o: oi, at: Date.now() };
    m.lastActiveAt = Date.now();

    if (Object.keys(m.quiz.answers).length === mod.quiz.length) {
      m.quiz.best = Math.max(m.quiz.best || 0, scoreFromAnswers(moduleId));
    }
    checkCompletion(moduleId);
    persistProgress();
  }

  function resetQuiz(moduleId) {
    const m = moduleProgress(moduleId);
    m.quiz.answers = {};
    m.quiz.clearedAt = Date.now();
    m.completedAt = null;
    persistProgress();
  }

  function markCompleted(moduleId) {
    const m = moduleProgress(moduleId);
    const before = m.completedAt;
    checkCompletion(moduleId);
    if (m.completedAt !== before) persistProgress();
  }

  function visitedShare(moduleId, sectionIds) {
    if (!sectionIds || !sectionIds.length) return 0;
    const m = moduleProgress(moduleId);
    const n = sectionIds.filter((id) => m.visited[id]).length;
    return Math.round((n / sectionIds.length) * 100);
  }

  function overallPercent() {
    const all = modules();
    if (!all.length) return 0;
    let sum = 0;
    all.forEach((mod) => {
      const m = progress.modules[mod.id];
      if (m && m.completedAt) {
        sum += 1;
        return;
      }
      const sections = (mod.sections || []).map((s) => s.id);
      const total = sections.length + 2;
      const visited = m
        ? sections.filter((id) => m.visited[id]).length +
          (m.visited.quiz ? 1 : 0) +
          (m.visited.cards ? 1 : 0)
        : 0;
      sum += total ? visited / total : 0;
    });
    return Math.round((sum / all.length) * 100);
  }

  function lastModuleId() {
    let found = null;
    let stamp = 0;
    modules().forEach((mod) => {
      const m = progress.modules[mod.id];
      if (!m) return;
      const t = m.lastActiveAt || m.completedAt || 0;
      if (t >= stamp && t > 0) {
        stamp = t;
        found = mod.id;
      }
    });
    return found;
  }

  /* ============================================================
     CLOUD SESSION
     ============================================================ */
  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || !s.access_token || !s.refresh_token || !s.user || !s.user.id) return null;
      return s;
    } catch (e) {
      return null;
    }
  }

  let cloudSession = loadSession();
  let cloudState = 'local';
  let cloudError = '';
  let cloudSyncTimer = null;
  let cloudInFlight = null;
  let cloudPending = false;
  let refreshPromise = null;
  let cloudMode = 'table';
  let authMode = 'login';
  let authDialog = null;

  function storeSession(session) {
    cloudSession = session;
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  function sessionFromAuth(data) {
    if (!data) return null;
    const payload = data.session || data;
    if (!payload.access_token || !payload.refresh_token || !payload.user) return null;
    return {
      access_token: payload.access_token,
      refresh_token: payload.refresh_token,
      expires_at: Date.now() + (Number(payload.expires_in) || 3600) * 1000,
      user: { id: payload.user.id, email: payload.user.email || '' }
    };
  }

  class CloudError extends Error {
    constructor(message, status, code) {
      super(message);
      this.name = 'CloudError';
      this.status = status;
      this.code = code;
    }
  }

  function cloudErrorMessage(status, data) {
    const code = data && (data.error_code || data.code || data.error);
    const msg = (data && (data.msg || data.message || data.error_description)) || '';

    if (status === 0) return 'Нет связи с Supabase. Проверьте интернет.';
    if (code === 'invalid_credentials' || /invalid login credentials/i.test(msg)) return 'Неверный email или пароль.';
    if (code === 'user_already_exists' || /already registered/i.test(msg)) return 'Пользователь с таким email уже зарегистрирован.';
    if (/password should be at least/i.test(msg)) return 'Пароль должен быть не короче 6 символов.';
    if (/unable to validate email/i.test(msg)) return 'Проверьте формат email.';
    if (code === 'email_not_confirmed') return 'Сначала подтвердите email по письму.';
    if (status === 429) return 'Слишком много попыток. Подождите минуту.';
    if (code === 'PGRST205' || /could not find the table|schema cache/i.test(msg)) return 'Таблица прогресса ещё не создана.';
    if (status === 401) return 'Сессия истекла. Войдите снова.';
    return msg || ('Ошибка Supabase (' + status + ').');
  }

  async function cloudRequest(path, options) {
    options = options || {};
    const headers = Object.assign({
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json'
    }, options.headers || {});
    if (options.token) headers.Authorization = 'Bearer ' + options.token;

    let response;
    try {
      response = await fetch(SUPABASE_URL + path, {
        method: options.method || 'GET',
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        keepalive: !!options.keepalive
      });
    } catch (e) {
      throw new CloudError('Нет связи с Supabase. Проверьте интернет.', 0, 'network');
    }

    const text = await response.text();
    let data = null;
    if (text) {
      try { data = JSON.parse(text); } catch (e) { data = { message: text.slice(0, 200) }; }
    }

    if (!response.ok) {
      throw new CloudError(
        cloudErrorMessage(response.status, data),
        response.status,
        data && (data.code || data.error_code || data.error)
      );
    }
    return data;
  }

  async function ensureAccessToken() {
    if (!cloudSession) throw new CloudError('Войдите в аккаунт.', 401, 'no_session');
    if (cloudSession.expires_at && cloudSession.expires_at - 60000 > Date.now()) {
      return cloudSession.access_token;
    }
    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const data = await cloudRequest('/auth/v1/token?grant_type=refresh_token', {
            method: 'POST',
            body: { refresh_token: cloudSession.refresh_token }
          });
          const next = sessionFromAuth(data);
          if (!next) throw new CloudError('Не удалось продлить сессию.', 401, 'refresh_failed');
          storeSession(next);
          return next.access_token;
        } catch (e) {
          if (e.status === 400 || e.status === 401) {
            storeSession(null);
            throw new CloudError('Сессия истекла. Войдите снова.', 401, 'session_expired');
          }
          throw e;
        }
      })().finally(() => { refreshPromise = null; });
    }
    return refreshPromise;
  }

  function cloudPayload(p) {
    return { version: 1, modules: p.modules, updatedAt: p.updatedAt };
  }

  function mergeProgress(local, remote) {
    if (!remote) return local;

    const out = blankProgress();
    out.ownerId = local.ownerId;
    const ids = new Set(Object.keys(local.modules).concat(Object.keys(remote.modules)));

    ids.forEach((id) => {
      const l = local.modules[id] || blankModule();
      const r = remote.modules[id] || blankModule();
      const clearedAt = Math.max(l.quiz.clearedAt || 0, r.quiz.clearedAt || 0);
      const answers = {};
      const keys = new Set(Object.keys(l.quiz.answers).concat(Object.keys(r.quiz.answers)));

      keys.forEach((key) => {
        const candidates = [l.quiz.answers[key], r.quiz.answers[key]]
          .filter((entry) => entry && (entry.at || 0) >= clearedAt)
          .sort((a, b) => (b.at || 0) - (a.at || 0));
        if (candidates.length) answers[key] = { o: candidates[0].o, at: candidates[0].at || 0 };
      });

      out.modules[id] = {
        visited: Object.assign({}, r.visited, l.visited),
        lastSection: r.lastSection || l.lastSection,
        quiz: {
          answers,
          best: Math.max(l.quiz.best || 0, r.quiz.best || 0),
          clearedAt
        },
        completedAt: Math.max(l.completedAt || 0, r.completedAt || 0) || null,
        lastActiveAt: Math.max(l.lastActiveAt || 0, r.lastActiveAt || 0) || null
      };
    });

    out.updatedAt = (remote.updatedAt || '') > (local.updatedAt || '') ? remote.updatedAt : local.updatedAt;
    return out;
  }

  async function fetchMetadataProgress(token) {
    const me = await cloudRequest('/auth/v1/user', { token });
    const meta = me && me.user_metadata;
    const data = meta && meta.academy_progress;
    if (!data) return null;
    return { data, updated_at: data.updatedAt || null };
  }

  async function fetchCloudProgress(token) {
    if (cloudMode === 'metadata') return fetchMetadataProgress(token);
    try {
      const rows = await cloudRequest(
        '/rest/v1/' + CLOUD_TABLE + '?select=data,updated_at&limit=1&user_id=eq.' + encodeURIComponent(cloudSession.user.id),
        { token }
      );
      if (Array.isArray(rows) && rows[0]) return rows[0];
      return await fetchMetadataProgress(token);
    } catch (e) {
      if (e.status === 404) {
        cloudMode = 'metadata';
        return await fetchMetadataProgress(token);
      }
      throw e;
    }
  }

  async function saveMetadataProgress(token, data) {
    const me = await cloudRequest('/auth/v1/user', { token });
    const meta = Object.assign({}, (me && me.user_metadata) || {});
    meta.academy_progress = data;
    await cloudRequest('/auth/v1/user', { method: 'PUT', token, body: { data: meta } });
  }

  async function saveCloudProgress(token, p) {
    if (cloudMode !== 'metadata') {
      try {
        await cloudRequest('/rest/v1/' + CLOUD_TABLE + '?on_conflict=user_id', {
          method: 'POST',
          token,
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: {
            user_id: cloudSession.user.id,
            data: cloudPayload(p),
            updated_at: new Date().toISOString()
          }
        });
        return;
      } catch (e) {
        if (e.status !== 404) throw e;
        cloudMode = 'metadata';
      }
    }
    await saveMetadataProgress(token, cloudPayload(p));
  }

  function scheduleCloudSync(delay) {
    if (!cloudSession) return;
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => {
      cloudSyncTimer = null;
      syncCloud();
    }, delay === undefined ? 1400 : delay);
  }

  async function syncCloud(options) {
    options = options || {};
    if (!cloudSession) return null;
    if (options.manual) cloudMode = 'table';
    if (cloudInFlight) {
      cloudPending = true;
      return cloudInFlight;
    }

    setCloudState('syncing');
    cloudInFlight = (async () => {
      try {
        const token = await ensureAccessToken();
        const remoteRow = await fetchCloudProgress(token);
        const remote = remoteRow ? normalizeProgress(remoteRow.data) : null;
        const merged = mergeProgress(progress, remote);
        merged.ownerId = cloudSession.user.id;

        progress = merged;
        progress.updatedAt = new Date().toISOString();
        writeLocalProgress();

        await saveCloudProgress(token, progress);
        setCloudState('synced');
        if (options.manual) showToast('Прогресс синхронизирован.', 'ok');
      } catch (e) {
        if (e.code === 'session_expired') {
          storeSession(null);
          setCloudState('local');
          if (options.manual) showToast('Сессия истекла. Войдите снова.', 'info');
        } else {
          setCloudState('error', e.message);
          if (options.manual) showToast(e.message, 'err');
          else console.warn('[cloud]', e);
        }
      } finally {
        cloudInFlight = null;
        if (cloudPending) {
          cloudPending = false;
          scheduleCloudSync(300);
        }
      }
    })();

    return cloudInFlight;
  }

  async function onSignedIn() {
    const id = cloudSession.user.id;
    if (progress.ownerId && progress.ownerId !== id) {
      progress = blankProgress();
      showToast('Прогресс другого аккаунта не переносится.', 'info');
    }
    progress.ownerId = id;
    writeLocalProgress();
    renderAuth();
    await syncCloud({ initial: true });
    renderAuth();
  }

  async function signIn(email, password) {
    const data = await cloudRequest('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: { email, password }
    });
    const session = sessionFromAuth(data);
    if (!session) throw new CloudError('Не удалось войти. Попробуйте ещё раз.', 401, 'no_session');
    storeSession(session);
    await onSignedIn();
  }

  async function signUp(email, password) {
    const data = await cloudRequest('/auth/v1/signup', {
      method: 'POST',
      body: { email, password }
    });
    const session = sessionFromAuth(data);
    if (!session) {
      if (data && (data.user || data.id)) {
        throw new CloudError('Аккаунт создан. Подтвердите email по письму и войдите.', 200, 'confirm_email');
      }
      throw new CloudError('Не удалось создать аккаунт.', 400, 'signup_failed');
    }
    storeSession(session);
    await onSignedIn();
  }

  function clearSession() {
    storeSession(null);
    setCloudState('local');
  }

  async function initCloud() {
    renderAuth();
    if (!cloudSession) {
      setCloudState('local');
      return;
    }
    if (progress.ownerId && progress.ownerId !== cloudSession.user.id) {
      progress = blankProgress();
    }
    progress.ownerId = cloudSession.user.id;
    writeLocalProgress();
    setCloudState('syncing');
    await syncCloud({ initial: true });
  }

  /* ============================================================
     UI — TOASTS
     ============================================================ */
  function ensureToastStack() {
    let stack = document.getElementById('toastStack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      stack.id = 'toastStack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    return stack;
  }

  function showToast(text, type) {
    const stack = ensureToastStack();
    const el = document.createElement('div');
    el.className = 'toast ' + (type || 'info');
    const icon = document.createElement('span');
    icon.className = 'toast-ico';
    icon.textContent = type === 'err' ? '!' : (type === 'ok' ? '✓' : '·');
    const message = document.createElement('span');
    message.textContent = text;
    el.appendChild(icon);
    el.appendChild(message);
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      setTimeout(() => el.remove(), 200);
    }, 3600);
  }

  /* ============================================================
     UI — AUTH DIALOG
     ============================================================ */
  const AUTH_MARKUP = `
  <div class="auth-shell">
    <button class="auth-close" data-auth-close type="button" aria-label="Закрыть">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
    </button>
    <div class="auth-kicker">аккаунт · синхронизация</div>
    <h2 data-auth-title>Сохранить прогресс</h2>
    <p class="auth-sub" data-auth-sub>Войдите или создайте аккаунт — прогресс курса откроется на другом устройстве.</p>

    <div class="auth-tabs" data-auth-tabs role="tablist" aria-label="Вход или регистрация">
      <button class="auth-tab active" type="button" data-auth-tab="login" role="tab" aria-selected="true">Вход</button>
      <button class="auth-tab" type="button" data-auth-tab="register" role="tab" aria-selected="false">Регистрация</button>
    </div>

    <form class="auth-form" data-auth-form novalidate>
      <label class="auth-field">Email
        <input type="email" data-auth-email autocomplete="email" inputmode="email" placeholder="you@example.com" required>
      </label>
      <label class="auth-field">Пароль
        <input type="password" data-auth-password autocomplete="current-password" minlength="6" placeholder="Минимум 6 символов" required>
      </label>
      <label class="auth-field" data-auth-confirm-wrap hidden>Повторите пароль
        <input type="password" data-auth-confirm autocomplete="new-password" minlength="6" placeholder="Ещё раз">
      </label>
      <p class="auth-msg" data-auth-msg role="alert" hidden></p>
      <button class="btn primary auth-submit" data-auth-submit type="submit">Войти</button>
    </form>

    <div class="auth-account" data-auth-account hidden>
      <div class="auth-account-card">
        <div class="auth-account-email" data-auth-account-email></div>
        <div class="auth-sync" data-auth-sync data-state="local">
          <span class="auth-sync-dot" aria-hidden="true"></span>
          <span data-auth-sync-text>Локальный режим</span>
        </div>
      </div>
      <div class="auth-actions">
        <button class="btn ghost small" data-auth-sync-btn type="button">Синхронизировать</button>
        <button class="btn ghost small" data-auth-logout-btn type="button">Выйти</button>
      </div>
    </div>

    <p class="auth-note" data-auth-note>Пароль обрабатывается Supabase Auth и не хранится на сайте. Без входа прогресс остаётся в этом браузере.</p>
  </div>`;

  function ensureAuthDialog() {
    if (authDialog) return authDialog;
    authDialog = document.createElement('dialog');
    authDialog.className = 'auth-dialog';
    authDialog.id = 'authDialog';
    authDialog.setAttribute('aria-labelledby', 'authTitle');
    authDialog.innerHTML = AUTH_MARKUP;
    document.body.appendChild(authDialog);

    const q = (sel) => authDialog.querySelector(sel);
    q('[data-auth-title]').id = 'authTitle';

    const tabs = [...authDialog.querySelectorAll('[data-auth-tab]')];
    const form = q('[data-auth-form]');
    const email = q('[data-auth-email]');
    const password = q('[data-auth-password]');
    const confirm = q('[data-auth-confirm]');
    const confirmWrap = q('[data-auth-confirm-wrap]');
    const msg = q('[data-auth-msg]');
    const submit = q('[data-auth-submit]');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => setAuthMode(tab.dataset.authTab));
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const address = email.value.trim().toLowerCase();
      const pass = password.value;

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return showAuthMsg('Проверьте формат email.');
      if (pass.length < 6) return showAuthMsg('Пароль должен быть не короче 6 символов.');
      if (authMode === 'register' && pass !== confirm.value) return showAuthMsg('Пароли не совпадают.');

      setAuthBusy(true);
      try {
        if (authMode === 'register') await signUp(address, pass);
        else await signIn(address, pass);

        password.value = '';
        confirm.value = '';
        authDialog.close();
        const synced = cloudState === 'synced';
        showToast(
          synced
            ? (authMode === 'register' ? 'Аккаунт создан. Прогресс синхронизирован.' : 'Вы вошли. Прогресс синхронизирован.')
            : 'Вы вошли. Прогресс сохранён локально и отправится в облако позже.',
          synced ? 'ok' : 'info'
        );
      } catch (err) {
        showAuthMsg(err.message || 'Не удалось выполнить вход.', err.code === 'confirm_email' ? 'ok' : 'err');
      } finally {
        setAuthBusy(false);
      }
    });

    q('[data-auth-close]').addEventListener('click', () => authDialog.close());
    authDialog.addEventListener('click', (event) => {
      if (event.target === authDialog) authDialog.close();
    });
    authDialog.addEventListener('close', () => {
      msg.hidden = true;
      if (!cloudSession) setAuthMode('login');
    });
    q('[data-auth-sync-btn]').addEventListener('click', () => syncCloud({ manual: true }));
    q('[data-auth-logout-btn]').addEventListener('click', handleLogout);
    return authDialog;
  }

  function showAuthMsg(text, type) {
    const msg = authDialog && authDialog.querySelector('[data-auth-msg]');
    if (!msg) return;
    msg.hidden = false;
    msg.className = 'auth-msg ' + (type || 'err');
    msg.textContent = text;
  }

  function setAuthBusy(busy) {
    if (!authDialog) return;
    const els = authDialog.querySelectorAll('[data-auth-form] input, [data-auth-submit], [data-auth-tab]');
    [...els].forEach((el) => { el.disabled = busy; });
    const submit = authDialog.querySelector('[data-auth-submit]');
    if (submit) {
      submit.textContent = busy ? 'Подождите…' : (authMode === 'register' ? 'Создать аккаунт' : 'Войти');
    }
  }

  function setAuthMode(mode) {
    authMode = mode;
    if (!authDialog) return;
    authDialog.querySelectorAll('[data-auth-tab]').forEach((tab) => {
      const active = tab.dataset.authTab === mode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    authDialog.querySelector('[data-auth-confirm-wrap]').hidden = mode !== 'register';
    const password = authDialog.querySelector('[data-auth-password]');
    password.setAttribute('autocomplete', mode === 'register' ? 'new-password' : 'current-password');
    authDialog.querySelector('[data-auth-submit]').textContent = mode === 'register' ? 'Создать аккаунт' : 'Войти';
    authDialog.querySelector('[data-auth-title]').textContent = mode === 'register' ? 'Создать аккаунт' : 'Войти в аккаунт';
    authDialog.querySelector('[data-auth-msg]').hidden = true;
  }

  function shortEmail(email) {
    if (!email) return 'Аккаунт';
    const name = email.split('@')[0];
    return name.length > 11 ? name.slice(0, 11) + '…' : name;
  }

  function syncLabel() {
    if (cloudState === 'syncing') return 'Сохранение…';
    if (cloudState === 'synced') return 'Синхронизировано';
    if (cloudState === 'error') return cloudError || 'Ошибка синхронизации';
    return cloudSession ? 'Ожидает синхронизации' : 'Локальный режим';
  }

  function renderAuth() {
    const signedIn = !!cloudSession;
    document.querySelectorAll('[data-account-btn]').forEach((btn) => {
      const label = btn.querySelector('[data-account-label]');
      if (label) label.textContent = signedIn ? shortEmail(cloudSession.user.email) : 'Войти';
      btn.dataset.state = cloudState;
      btn.setAttribute('aria-label', signedIn ? 'Аккаунт: ' + cloudSession.user.email : 'Войти в аккаунт');
      btn.title = signedIn ? syncLabel() : 'Войти в аккаунт';
    });

    if (!authDialog) return;
    const tabs = authDialog.querySelector('[data-auth-tabs]');
    const form = authDialog.querySelector('[data-auth-form]');
    const note = authDialog.querySelector('[data-auth-note]');
    const account = authDialog.querySelector('[data-auth-account]');
    const title = authDialog.querySelector('[data-auth-title]');
    const sub = authDialog.querySelector('[data-auth-sub]');

    tabs.hidden = signedIn;
    form.hidden = signedIn;
    note.hidden = signedIn;
    account.hidden = !signedIn;

    title.textContent = signedIn ? 'Аккаунт' : (authMode === 'register' ? 'Создать аккаунт' : 'Войти в аккаунт');
    sub.textContent = signedIn
      ? 'Прогресс курса сохраняется в облаке и открывается на всех устройствах.'
      : 'Войдите или создайте аккаунт — прогресс курса откроется на другом устройстве.';

    if (signedIn) {
      authDialog.querySelector('[data-auth-account-email]').textContent = cloudSession.user.email || 'Аккаунт';
      const sync = authDialog.querySelector('[data-auth-sync]');
      sync.dataset.state = cloudState;
      authDialog.querySelector('[data-auth-sync-text]').textContent = syncLabel();
    }
  }

  function setCloudState(state, message) {
    cloudState = state;
    cloudError = message || '';
    renderAuth();
    notify();
  }

  async function handleLogout() {
    const token = cloudSession && cloudSession.access_token;
    try {
      if (token) await cloudRequest('/auth/v1/logout', { method: 'POST', token, body: {} });
    } catch (e) {}
    clearSession();
    if (authDialog && authDialog.open) authDialog.close();
    showToast('Вы вышли. Прогресс остался в браузере.', 'info');
  }

  function openAuth() {
    ensureAuthDialog();
    if (authDialog.open) return;
    renderAuth();
    if (typeof authDialog.showModal === 'function') authDialog.showModal();
    else authDialog.setAttribute('open', '');
    if (!cloudSession) setTimeout(() => authDialog.querySelector('[data-auth-email]').focus(), 60);
  }

  /* ============================================================
     NAV / SCROLL
     ============================================================ */
  function initNav() {
    const bar = document.querySelector('[data-nav-progress]');
    if (bar) {
      const update = () => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        bar.style.width = (max > 0 ? (doc.scrollTop / max) * 100 : 0).toFixed(2) + '%';
      };
      addEventListener('scroll', update, { passive: true });
      update();
    }

    document.querySelectorAll('[data-account-btn]').forEach((btn) => {
      btn.addEventListener('click', openAuth);
    });
  }

  function onProgress(fn) {
    listeners.push(fn);
    return () => {
      const i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  function init() {
    ensureAuthDialog();
    ensureToastStack();
    initNav();
    renderAuth();

    addEventListener('online', () => {
      if (cloudSession) syncCloud();
    });

    addEventListener('pagehide', () => {
      if (!cloudSession) return;
      clearTimeout(cloudSyncTimer);
      cloudSyncTimer = null;
      syncCloud();
    });

    initCloud();
  }

  window.Academy = {
    get modules() { return modules(); },
    get progress() { return progress; },
    get percent() { return overallPercent(); },
    get cloudState() { return cloudState; },
    get signedIn() { return !!cloudSession; },
    getModule,
    moduleProgress,
    markVisited,
    saveAnswer,
    resetQuiz,
    markCompleted,
    visitedShare,
    answeredCount,
    scoreFromAnswers,
    overallPercent,
    lastModuleId,
    persistProgress,
    onProgress,
    showToast,
    openAuth,
    syncCloud
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
