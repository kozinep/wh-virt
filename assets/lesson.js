/* ============================================================
   Академия Архитектора — страница модуля
   ============================================================ */
(function () {
  'use strict';

  const A = window.Academy;
  if (!A) return;

  const params = new URLSearchParams(location.search);
  const requested = params.get('m');
  const mod = A.getModule(requested) || A.modules[0];
  if (!mod) return;

  const units = (mod.sections || []).map((s) => s.id).concat(['quiz', 'cards']);
  const totalUnits = units.length;

  document.title = mod.num + '. ' + mod.title + ' — Академия Архитектора';

  function bookTitle(id) {
    const book = (window.ACADEMY_BOOKS || {})[id];
    return book ? book.short : id;
  }

  function renderSources() {
    return (mod.sources || []).map((s) =>
      '<div style="margin-bottom:10px">' +
        '<b>' + bookTitle(s.book) + ' · ' + s.chapter + '</b>' +
        s.pages + (s.note ? '<br><span style="color:var(--muted-2)">' + s.note + '</span>' : '') +
      '</div>'
    ).join('');
  }

  function chips() {
    return [
      ['Модуль ' + mod.num, ''],
      [mod.level, ''],
      [mod.duration, ''],
      [(mod.sections || []).length + ' раздела', ''],
      [(mod.quiz || []).length + ' вопросов', '']
    ].map(([label]) =>
      '<span class="meta-chip">' + label + '</span>'
    ).join('');
  }

  function renderHero() {
    return `
    <section class="lesson-hero">
      <div class="container">
        <div class="crumbs">
          <a href="index.html">Академия</a><span>/</span>
          <a href="index.html#route">Маршрут</a><span>/</span>
          <span>Модуль ${mod.num}</span>
        </div>
        <h1>${mod.title}</h1>
        <p class="lead">${mod.tagline}</p>
        <div class="lesson-meta">${chips()}</div>
        <div class="lesson-progress">
          <div class="ring" data-ring><i data-ring-label>0%</i></div>
          <div class="bar"><i data-progress-bar></i></div>
          <span data-progress-label>0 из ${totalUnits} шагов</span>
        </div>
      </div>
    </section>`;
  }

  function renderSection(section) {
    const widget = section.widget && window.AcademyWidgets && window.AcademyWidgets.has(section.widget)
      ? window.AcademyWidgets.html(section.widget)
      : '';
    return `
      <section class="content-section" id="${section.id}">
        <div class="kicker">${section.kicker || ''}</div>
        <h2>${section.title}</h2>
        <p class="lead">${section.lead || ''}</p>
        ${section.html || ''}
        ${widget}
      </section>`;
  }

  function renderQuizSection() {
    return `
      <section class="content-section" id="quiz">
        <div class="kicker">проверка · ${(mod.quiz || []).length} вопросов</div>
        <h2>Проверьте себя</h2>
        <p class="lead">Один вариант из четырёх. После ответа появится объяснение со ссылкой на источник.</p>
        <div class="quiz-bar">
          <span data-quiz-progress>0 / ${(mod.quiz || []).length}</span>
          <div class="quiz-track"><i data-quiz-bar></i></div>
        </div>
        <div class="quiz" data-quiz-list></div>
        <div class="quiz-result" data-quiz-result hidden>
          <div class="score" data-quiz-score></div>
          <p data-quiz-verdict></p>
          <button class="btn ghost small" type="button" data-quiz-restart>Пройти заново</button>
        </div>
      </section>`;
  }

  function renderCardsSection() {
    return `
      <section class="content-section" id="cards">
        <div class="kcards-head">
          <div>
            <div class="kicker">шпаргалка · карточки</div>
            <h2>Карточки знаний</h2>
          </div>
          <p>Нажмите на карточку, чтобы перевернуть</p>
        </div>
        <div class="kcards">
          ${(mod.cards || []).map((card) => `
            <button class="kcard" type="button">
              <span class="kcard-inner">
                <span class="kcard-face">
                  <span class="k-label">термин</span>
                  <span class="k-term">${card.term}</span>
                  <span class="k-hint">показать определение →</span>
                </span>
                <span class="kcard-face kcard-back">
                  <span class="k-def">${card.def}</span>
                  <span class="k-src">${card.source}</span>
                </span>
              </span>
            </button>`).join('')}
        </div>
      </section>`;
  }

  function renderSummarySection() {
    const index = A.modules.indexOf(mod);
    const next = A.modules[index + 1];
    return `
      <section class="content-section" id="summary">
        <div class="kicker">итог модуля</div>
        <h2>Коротко</h2>
        <div class="cheat-list">
          ${(mod.summary || []).map((item) => '<div>' + item + '</div>').join('')}
        </div>
        <div class="callout cyan" style="margin-top:20px">
          <div><strong>Практика.</strong> ${mod.artifact || ''}</div>
        </div>
        <div class="next-band">
          <div>
            <div class="nb-label">${next ? 'следующий модуль' : 'маршрут завершён'}</div>
            <h3>${next ? next.num + '. ' + next.title : 'Вернуться к маршруту'}</h3>
            <p>${next ? next.tagline : 'Можно повторить любой модуль или перейти к практикуму по webhook и WebSocket.'}</p>
          </div>
          <a class="btn primary" href="${next ? 'lesson.html?m=' + encodeURIComponent(next.id) : 'index.html#route'}">
            ${next ? 'Дальше' : 'К маршруту'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </a>
        </div>
      </section>`;
  }

  function renderAside() {
    const links = (mod.sections || []).map((s) =>
      '<a href="#' + s.id + '" data-toc="' + s.id + '">' + s.title + '</a>'
    ).join('') +
      '<a href="#quiz" data-toc="quiz">Проверка себя</a>' +
      '<a href="#cards" data-toc="cards">Карточки знаний</a>' +
      '<a href="#summary" data-toc="summary">Коротко</a>';

    return `
      <nav class="toc" aria-label="Содержание модуля">
        <div class="toc-title">содержание</div>
        ${links}
      </nav>
      <div class="aside-card">
        <b>Источники модуля</b>
        ${renderSources()}
      </div>
      <div class="aside-card">
        <b>Как устроен модуль</b>
        Разделы с проверкой фактов, интерактив, квиз с объяснениями и карточки для повторения. Прогресс сохраняется ${A.signedIn ? 'в аккаунте' : 'в браузере'}.
      </div>`;
  }

  function renderGoals() {
    if (!mod.goals || !mod.goals.length) return '';
    return `
      <div class="callout green lesson-goals">
        <div>
          <strong>После модуля вы сможете</strong>
          <ul>${mod.goals.map((goal) => '<li>' + goal + '</li>').join('')}</ul>
        </div>
      </div>`;
  }

  function render() {
    const root = document.getElementById('lessonRoot');
    if (!root) return;

    root.innerHTML = renderHero() + `
      <div class="container lesson-layout">
        <div class="lesson-body">
          ${renderGoals()}
          ${(mod.sections || []).map(renderSection).join('')}
          ${renderQuizSection()}
          ${renderCardsSection()}
          ${renderSummarySection()}
        </div>
        <aside class="lesson-aside">${renderAside()}</aside>
      </div>`;

    (mod.sections || []).forEach((section) => {
      if (!section.widget || !window.AcademyWidgets || !window.AcademyWidgets.has(section.widget)) return;
      const el = document.getElementById(section.id);
      if (el) window.AcademyWidgets.init(el, section.widget);
    });

    initQuiz();
    initCards();
    initToc();
    initVisitTracking();
    updateProgress();

    if (A.signedIn) {
      const note = document.querySelector('[data-progress-label]');
      if (note) note.title = 'Прогресс синхронизируется с аккаунтом';
    }
  }

  /* ============================================================
     PROGRESS
     ============================================================ */
  function updateProgress() {
    const m = A.moduleProgress(mod.id);
    const visited = units.filter((id) => m.visited[id]).length;
    const pct = Math.round((visited / totalUnits) * 100);

    const ring = document.querySelector('[data-ring]');
    const label = document.querySelector('[data-ring-label]');
    const bar = document.querySelector('[data-progress-bar]');
    const text = document.querySelector('[data-progress-label]');

    if (ring) ring.style.setProperty('--p', pct);
    if (label) label.textContent = pct + '%';
    if (bar) bar.style.width = pct + '%';
    if (text) text.textContent = visited + ' из ' + totalUnits + ' шагов · ' +
      (A.signedIn ? 'аккаунт' : 'локально');
  }

  function initVisitTracking() {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        if (id !== 'quiz') A.markVisited(mod.id, id);
        const toc = document.querySelector('[data-toc="' + entry.target.id + '"]');
        if (toc) {
          document.querySelectorAll('.toc a').forEach((a) => a.classList.remove('active'));
          toc.classList.add('active');
        }
      });
    }, { rootMargin: '-15% 0px -60% 0px', threshold: 0 });

    document.querySelectorAll('.lesson-body .content-section[id]').forEach((section) => {
      observer.observe(section);
    });
  }

  function initToc() {
    document.querySelectorAll('.toc a').forEach((link) => {
      link.addEventListener('click', () => {
        const id = link.getAttribute('href').slice(1);
        if (id !== 'quiz') A.markVisited(mod.id, id);
      });
    });
  }

  /* ============================================================
     CARDS
     ============================================================ */
  function initCards() {
    document.querySelectorAll('.kcard').forEach((card) => {
      card.addEventListener('click', () => card.classList.toggle('flipped'));
    });
  }

  /* ============================================================
     QUIZ
     ============================================================ */
  let quizList, quizResult, quizScoreEl, quizVerdictEl, quizProgressEl, quizBarEl;
  let quizSig = '';

  function validAnswer(qi, oi) {
    return Number.isInteger(qi) && qi >= 0 && qi < (mod.quiz || []).length &&
      Number.isInteger(oi) && oi >= 0 && oi < mod.quiz[qi].options.length;
  }

  function entries() {
    const m = A.moduleProgress(mod.id);
    return Object.keys(m.quiz.answers)
      .map((key) => ({ q: Number(key), o: m.quiz.answers[key].o }))
      .filter((e) => validAnswer(e.q, e.o));
  }

  function score() {
    return entries().filter((e) => e.o === mod.quiz[e.q].answer).length;
  }

  function markAnswer(qi, oi) {
    const item = mod.quiz[qi];
    const card = quizList.querySelector('.quiz-card[data-q="' + qi + '"]');
    if (!item || !card) return;

    [...card.querySelectorAll('.option')].forEach((button) => {
      const optionIndex = Number(button.dataset.o);
      button.disabled = true;
      if (optionIndex === item.answer) button.classList.add('correct');
      else if (optionIndex === oi) button.classList.add('wrong');
      else button.classList.add('dim');
    });

    const right = oi === item.answer;
    const explain = card.querySelector('.explain');
    explain.hidden = false;
    explain.classList.toggle('bad', !right);
    explain.innerHTML = '<b>' + (right ? 'Верно.' : 'Не совсем.') + '</b> ' + item.why +
      (item.source ? '<br><span style="font-family:var(--mono);font-size:.68rem;color:var(--muted-2)">§ ' + item.source + '</span>' : '');
  }

  function updateQuizProgress(answered, total) {
    if (quizProgressEl) quizProgressEl.textContent = answered + ' / ' + total;
    if (quizBarEl) quizBarEl.style.width = (answered / total) * 100 + '%';
  }

  function showResult() {
    const total = mod.quiz.length;
    const correct = score();
    quizResult.hidden = false;
    quizScoreEl.textContent = correct + ' / ' + total;

    if (correct === total) {
      quizResult.querySelector('p').textContent = 'Идеально. Можно двигаться дальше и переносить идеи в свой проект.';
    } else if (correct >= total - 1) {
      quizResult.querySelector('p').textContent = 'Отлично. Один нюанс стоит перечитать — но база уверенная.';
    } else if (correct >= Math.ceil(total * 0.6)) {
      quizResult.querySelector('p').textContent = 'Хорошо. Вернитесь к разделам с объяснениями и карточкам — там ответы на оставшиеся вопросы.';
    } else {
      quizResult.querySelector('p').textContent = 'Стоит пройти модуль ещё раз. Начните с интерактива и карточек: так проще уложить идеи.';
    }
  }

  function renderQuiz() {
    const total = mod.quiz.length;
    quizList.innerHTML = mod.quiz.map((item, qi) =>
      '<div class="quiz-card" data-q="' + qi + '">' +
        '<div class="quiz-num">Вопрос ' + (qi + 1) + ' из ' + total + '</div>' +
        '<h3>' + item.q + '</h3>' +
        '<div class="options">' +
          item.options.map((option, oi) =>
            '<button class="option" type="button" data-q="' + qi + '" data-o="' + oi + '">' +
              '<span class="mark">✓</span><span>' + option + '</span>' +
            '</button>'
          ).join('') +
        '</div>' +
        '<div class="explain" hidden></div>' +
      '</div>'
    ).join('');

    entries().forEach((entry) => markAnswer(entry.q, entry.o));
    quizResult.hidden = true;
    updateQuizProgress(entries().length, total);
    if (entries().length === total) {
      showResult();
      A.markVisited(mod.id, 'quiz');
      A.markCompleted(mod.id);
    }
    quizSig = JSON.stringify(A.moduleProgress(mod.id).quiz.answers);
  }

  function initQuiz() {
    quizList = document.querySelector('[data-quiz-list]');
    quizResult = document.querySelector('[data-quiz-result]');
    quizScoreEl = document.querySelector('[data-quiz-score]');
    quizProgressEl = document.querySelector('[data-quiz-progress]');
    quizBarEl = document.querySelector('[data-quiz-bar]');
    quizVerdictEl = quizResult.querySelector('p');

    renderQuiz();

    quizList.addEventListener('click', (event) => {
      const button = event.target.closest('.option');
      if (!button || button.disabled) return;
      const qi = Number(button.dataset.q);
      const oi = Number(button.dataset.o);
      if (!validAnswer(qi, oi)) return;

      A.saveAnswer(mod.id, qi, oi);
      markAnswer(qi, oi);
      updateQuizProgress(entries().length, mod.quiz.length);

      if (entries().length === mod.quiz.length) {
        showResult();
        A.markVisited(mod.id, 'quiz');
        A.markCompleted(mod.id);
      }
    });

    quizResult.querySelector('[data-quiz-restart]').addEventListener('click', () => {
      A.resetQuiz(mod.id);
      renderQuiz();
    });

    A.onProgress(() => {
      updateProgress();
      const sig = JSON.stringify(A.moduleProgress(mod.id).quiz.answers);
      if (sig === quizSig) return;
      // Сброс (например, вход в другой аккаунт): перерисовываем полностью.
      if (sig === '{}' && quizList.querySelector('.option:disabled')) {
        renderQuiz();
        return;
      }
      // Обычное добавление ответов: не перестраиваем DOM, чтобы не прыгал скролл.
      entries().forEach((entry) => {
        const card = quizList.querySelector('.quiz-card[data-q="' + entry.q + '"]');
        if (card && !card.querySelector('.option:disabled')) markAnswer(entry.q, entry.o);
      });
      updateQuizProgress(entries().length, mod.quiz.length);
      if (entries().length === mod.quiz.length) showResult();
      quizSig = sig;
    });
  }

  render();
})();
