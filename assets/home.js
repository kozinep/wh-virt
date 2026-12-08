/* ============================================================
   Академия Архитектора — главная страница
   ============================================================ */
(function () {
  'use strict';

  const A = window.Academy;
  if (!A) return;

  const books = window.ACADEMY_BOOKS || {};
  const moduleBookUse = {};

  A.modules.forEach((mod) => {
    (mod.sources || []).forEach((s) => {
      if (!moduleBookUse[s.book]) moduleBookUse[s.book] = [];
      if (moduleBookUse[s.book].indexOf(mod.id) < 0) moduleBookUse[s.book].push(mod.id);
    });
  });

  function stat(value, label, accent) {
    return '<div class="home-stat ' + (accent || '') + '"><b>' + value + '</b><span>' + label + '</span></div>';
  }

  function moduleCard(mod, index) {
    const m = A.moduleProgress(mod.id);
    const sections = (mod.sections || []).map((s) => s.id);
    let visited = 0;
    sections.forEach((id) => { if (m.visited[id]) visited++; });
    if (m.visited.quiz) visited++;
    if (m.visited.cards) visited++;
    const total = sections.length + 2;
    const pct = total ? Math.round((visited / total) * 100) : 0;
    const done = !!m.completedAt;
    const answered = Object.keys(m.quiz.answers).length;

    let stateTitle = 'Не начат';
    if (done) stateTitle = 'Модуль пройден';
    else if (pct > 0) stateTitle = pct + '% пройдено';
    else if (answered > 0) stateTitle = 'Начат';

    const scoreInfo = m.quiz.best
      ? 'лучший результат ' + m.quiz.best + ' / ' + (mod.quiz || []).length
      : (answered > 0
        ? 'отвечено ' + answered + ' / ' + (mod.quiz || []).length
        : (mod.quiz ? mod.quiz.length + ' вопросов' : ''));

    return `
      <a class="module-card${done ? ' done' : ''}" href="lesson.html?m=${encodeURIComponent(mod.id)}" data-accent="${mod.accent || 'cyan'}">
        <div class="module-num">${mod.num}</div>
        <div class="module-body">
          <h3>${mod.title}</h3>
          <p>${mod.tagline}</p>
          <div class="module-meta">
            <span class="meta-chip">${mod.level}</span>
            <span class="meta-chip">${mod.duration}</span>
            <span class="meta-chip">${(mod.sections || []).length} раздела</span>
            <span class="meta-chip">${(mod.quiz || []).length} вопросов</span>
            ${mod.track ? '<span class="meta-chip">AI-трек</span>' : ''}
          </div>
        </div>
        <div class="module-state">
          <b>${stateTitle}</b>
          <span>${scoreInfo}</span>
          <div class="mini-track"><i style="width:${pct}%"></i></div>
        </div>
      </a>`;
  }

  function render() {
    const root = document.getElementById('homeRoot');
    if (!root) return;

    const modules = A.modules;
    const sectionCount = modules.reduce((sum, mod) => sum + (mod.sections || []).length, 0);
    const quizCount = modules.reduce((sum, mod) => sum + (mod.quiz || []).length, 0);
    const cardsCount = modules.reduce((sum, mod) => sum + (mod.cards || []).length, 0);
    const bookCount = Object.keys(books).length;
    const last = A.lastModuleId();
    const lastMod = last ? A.getModule(last) : null;
    const percent = A.overallPercent;

    root.innerHTML = `
      <section class="home-hero container">
        <div class="eyebrow"><span class="pulse-dot"></span> интерактивный курс · по книгам, а не по слухам</div>
        <h1>Академия <span class="grad-amber">Архитектора</span></h1>
        <p class="lead">Тринадцать модулей: семь базовых по архитектуре и шесть по AI-системам — от LLM и RAG до агентов, evals, безопасности и GenAI System Design. Каждое утверждение — со ссылкой на книгу и страницу.</p>
        <div class="home-actions">
          <a class="btn primary" href="${lastMod ? 'lesson.html?m=' + encodeURIComponent(lastMod.id) : '#route'}">${percent > 0 || lastMod ? 'Продолжить маршрут' : 'Начать маршрут'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </a>
          ${lastMod ? `<a class="btn ghost" href="#route">Весь маршрут</a>` : ''}
          <a class="btn ghost" href="lesson-webhooks.html">Практикум: webhook и WebSocket</a>
        </div>
        <div class="home-stats">
          ${stat(modules.length, 'модулей', 'amber')}
          ${stat(bookCount, 'книг-источников', 'cyan')}
          ${stat(sectionCount, 'разделов с проверкой фактов', 'violet')}
          ${stat(quizCount + cardsCount, 'вопросов и карточек', 'green')}
        </div>
      </section>

      <section class="section" id="route">
        <div class="container">
          <div class="section-head">
            <div class="eyebrow">маршрут · база + AI-трек</div>
            <h2>От роли архитектора до AI-систем</h2>
            <p class="lead">Сначала база: роль, характеристики, компромиссы, стили, интеграции, данные и документация. Затем AI-трек: как устроены LLM, RAG, агенты, оценка качества и безопасность.</p>
          </div>
          <div class="route">
            ${modules.map((mod, i) => {
              const aiStart = modules.findIndex((m) => m.track === 'AI');
              const divider = i === aiStart
                ? '<div class="route-divider"><span>AI-трек · от LLM до эксплуатации</span></div>'
                : '';
              return divider + moduleCard(mod, i);
            }).join('')}
          </div>
          <div class="callout cyan" style="margin-top:22px">
            <div><strong>Как проходить.</strong> Читайте раздел, проверяйте себя на интерактиве и отвечайте на вопросы квиза. Карточки в конце модуля — для повторения перед встречей или собеседованием.</div>
          </div>
        </div>
      </section>

      <section class="section alt" id="method">
        <div class="container">
          <div class="section-head">
            <div class="eyebrow">методика · почему так</div>
            <h2>Не конспект, а тренажёр решений</h2>
            <p class="lead">Цель — не запомнить определения, а научиться видеть компромиссы и объяснять выбор. Поэтому в каждом модуле есть источники, интерактив и проверка.</p>
          </div>
          <div class="method-grid">
            <article class="method-card">
              <div class="m-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>
              </div>
              <h3>Источник + страница</h3>
              <p>Каждый тезис опирается на конкретную книгу и страницу. Методические интерпретации помечены отдельно: их можно оспорить.</p>
            </article>
            <article class="method-card">
              <div class="m-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="4"/></svg>
              </div>
              <h3>Интерактив вместо текста</h3>
              <p>Соберите описание по четырём измерениям, выберите характеристики, проведите сагу и посчитайте нагрузку — решения видны на схеме.</p>
            </article>
            <article class="method-card">
              <div class="m-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3 8-8"/><path d="M21 12a9 9 0 1 1-5.6-8.3"/></svg>
              </div>
              <h3>Проверка с объяснением</h3>
              <p>Квиз не ставит оценку, а показывает, какой раздел стоит перечитать. Прогресс сохраняется локально или в аккаунте.</p>
            </article>
          </div>
        </div>
      </section>

      <section class="section" id="books">
        <div class="container">
          <div class="section-head">
            <div class="eyebrow">библиотека · источники</div>
            <h2>Книги, на которых построен курс</h2>
            <p class="lead">Используются только книги из личной библиотеки. Страницы указаны по печатному изданию; в модулях есть точные ссылки на главы.</p>
          </div>
          <div class="book-grid">
            ${Object.keys(books).map((id) => {
              const book = books[id];
              const used = (moduleBookUse[id] || []).map((mid) => {
                const mod = A.getModule(mid);
                return mod ? mod.num : mid;
              }).join(', ');
              return `
                <article class="book-card">
                  <div class="book-tag">${book.year}</div>
                  <h3>${book.title}</h3>
                  <p>${book.authors}</p>
                  <p>${book.note}</p>
                  <div class="used">В модулях: <b>${used || '—'}</b></div>
                </article>`;
            }).join('')}
          </div>
          <p class="widget-note" style="margin-top:16px"><b>О нумерации.</b> Страницы указаны по печатным изданиям. В PDF-файлах нумерация может отличаться; для книг с иным смещением оно проверено по оглавлению и колонцифрам.</p>
        </div>
      </section>

      <section class="section" id="practice">
        <div class="container">
          <div class="practice-band">
            <div>
              <div class="eyebrow"><span class="pulse-dot"></span> отдельный практикум</div>
              <h2>Webhook и WebSocket: живая схема</h2>
              <p>Старый интерактивный урок сохранён как практикум: опрос, webhook, WebSocket, SSE, retry, DLQ и идемпотентность. Он не входит в маршрут академии, но отлично дополняет модуль об интеграциях.</p>
              <div class="chips">
                <span class="meta-chip">живая схема</span>
                <span class="meta-chip">квиз</span>
                <span class="meta-chip">шпаргалка</span>
              </div>
            </div>
            <a class="btn primary" href="lesson-webhooks.html">Открыть практикум
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            </a>
          </div>
        </div>
      </section>`;

    A.onProgress(() => {
      // Перерисовываем только состояние карточек, не всю страницу.
      document.querySelectorAll('.module-card').forEach((card, i) => {
        const mod = modules[i];
        if (!mod) return;
        const replacement = document.createElement('div');
        replacement.innerHTML = moduleCard(mod, i);
        const fresh = replacement.firstElementChild;
        card.replaceWith(fresh);
      });
    });
  }

  render();
})();
