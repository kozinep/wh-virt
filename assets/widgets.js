/* ============================================================
   Академия Архитектора — интерактивные виджеты модулей
   Каждый виджет — HTML + функция инициализации.
   ============================================================ */
(function () {
  'use strict';

  const fmt = (n, digits) => {
    const value = Number(n);
    if (!Number.isFinite(value)) return '—';
    return value.toLocaleString('ru-RU', {
      maximumFractionDigits: digits === undefined ? 0 : digits,
      minimumFractionDigits: 0
    });
  };

  /* ============================================================
     HTML
     ============================================================ */
  function dimensionsHtml() {
    return `
    <div class="widget">
      <div class="widget-head">
        <div>
          <div class="wk">интерактив · четыре измерения</div>
          <h3>Соберите полное описание архитектуры</h3>
        </div>
      </div>
      <div class="widget-body">
        <div class="dim-grid">
          <button class="dim-card" type="button" data-dim="characteristics">
            <div class="dim-k">01 · характеристики</div>
            <b>Какие качества важны</b>
            <p>Масштабируемость, доступность, безопасность, производительность.</p>
          </button>
          <button class="dim-card" type="button" data-dim="decisions">
            <div class="dim-k">02 · решения</div>
            <b>Что выбрали и почему</b>
            <p>База данных, брокер, способ интеграции, границы сервисов.</p>
          </button>
          <button class="dim-card" type="button" data-dim="components">
            <div class="dim-k">03 · компоненты</div>
            <b>Из чего состоит система</b>
            <p>Заказы, оплата, каталог, доставка, уведомления.</p>
          </button>
          <button class="dim-card" type="button" data-dim="style">
            <div class="dim-k">04 · стиль</div>
            <b>Общая форма системы</b>
            <p>Слоистый монолит, модульный монолит, микросервисы, события.</p>
          </button>
        </div>
        <div class="dim-out" data-dim-out></div>
        <p class="widget-note"><b>Проверка:</b> если описание отвечает только на один вопрос — это ещё не архитектура, а её фрагмент.</p>
      </div>
    </div>`;
  }

  const DIM_TEXT = {
    characteristics: 'Характеристики отвечают на вопрос «насколько хорошо система работает». Без них нельзя сравнить варианты: микросервисы «лучше» только относительно конкретных качеств.',
    decisions: 'Решения фиксируют выбор и его причины. Именно здесь появляются ADR: контекст, альтернативы, последствия.',
    components: 'Компоненты показывают, из каких функциональных блоков состоит система. Это ответственности, а не папки и не сервисы.',
    style: 'Стиль задаёт общую форму: как организован код и как развёртывается система. Сам по себе он не описывает архитектуру целиком.'
  };

  function nfrHtml() {
    const chips = [
      ['scale', 'масштабируемость'],
      ['availability', 'доступность'],
      ['security', 'безопасность'],
      ['performance', 'производительность'],
      ['maintainability', 'простота сопровождения'],
      ['cost', 'стоимость']
    ];
    return `
    <div class="widget">
      <div class="widget-head">
        <div>
          <div class="wk">интерактив · приоритизация</div>
          <h3>Выберите характеристики продукта</h3>
        </div>
      </div>
      <div class="widget-body">
        <div class="nfr-list">
          ${chips.map(([id, label]) => `<button class="nfr-chip" type="button" data-nfr="${id}">${label}</button>`).join('')}
        </div>
        <div class="nfr-summary" data-nfr-summary>Нажмите на 3–5 характеристик, которые действительно определяют успех вашего продукта.</div>
        <p class="widget-note"><b>Подсказка:</b> конфликтующие пары подсвечиваются янтарным. Это не ошибка выбора, а место, где понадобится компромисс и ADR.</p>
      </div>
    </div>`;
  }

  const NFR_CONFLICTS = [
    ['scale', 'maintainability', 'Масштабирование обычно добавляет распределённости и усложняет сопровождение.'],
    ['availability', 'maintainability', 'Высокая доступность требует резервирования и дежурств — цена в сложности эксплуатации.'],
    ['security', 'performance', 'Дополнительные проверки и шифрование добавляют задержку.'],
    ['performance', 'cost', 'Более быстрые решения часто дороже: кеши, реплики, выделенное железо.'],
    ['scale', 'cost', 'Горизонтальное масштабирование увеличивает инфраструктурные расходы.'],
    ['availability', 'cost', 'Резервирование и несколько зон доступности стоят денег.']
  ];

  function tradeoffHtml() {
    return `
    <div class="widget">
      <div class="widget-head">
        <div>
          <div class="wk">интерактив · анализ компромиссов</div>
          <h3>Очередь или тема для сервиса уведомлений?</h3>
        </div>
      </div>
      <div class="widget-body">
        <div class="tradeoff-grid">
          <button class="tradeoff-opt" type="button" data-tradeoff="queue">
            <b>Очередь (queue)</b>
            <ul>
              <li class="good">Каждое сообщение получает один потребитель</li>
              <li class="good">Проще гарантировать порядок и повторную обработку</li>
              <li class="bad">Не подходит для вещания нескольким сервисам</li>
              <li class="bad">Потребитель жёстко связан с очередью</li>
            </ul>
          </button>
          <button class="tradeoff-opt" type="button" data-tradeoff="topic">
            <b>Тема (topic)</b>
            <ul>
              <li class="good">Одно событие получают несколько подписчиков</li>
              <li class="good">Новые потребители подключаются без изменения издателя</li>
              <li class="bad">Сложнее отслеживать порядок и повторную доставку</li>
              <li class="bad">Нужна дисциплина по контракту события</li>
            </ul>
          </button>
        </div>
        <div class="tradeoff-result" data-tradeoff-result></div>
        <p class="widget-note"><b>Методическая интерпретация:</b> «правильного» варианта нет. Выбор зависит от того, сколько потребителей у события и насколько важен порядок. Зафиксируйте причины в ADR.</p>
      </div>
    </div>`;
  }

  const STYLES = [
    {
      id: 'layered',
      label: 'Многоуровневая',
      title: 'Многоуровневая (layered)',
      text: 'Код разделён на технические слои: представление, бизнес-логика, доступ к данным. Каждый слой зависит от следующего. Просто начать, но изменения проходят через несколько слоёв.',
      cells: [
        ['Организация кода', 'Техническая: по слоям'],
        ['Развёртывание', 'Монолитное'],
        ['Когда выбирать', 'Небольшая команда, простой домен, быстрый старт'],
        ['Главный риск', 'Связанность слоёв, «божественные» сервисы']
      ]
    },
    {
      id: 'modular',
      label: 'Модульный монолит',
      title: 'Модульный монолит',
      text: 'Одно развёртывание, но код организован по предметным областям. Модули общаются через явные интерфейсы и слабо связаны. Компромисс между простотой монолита и границами домена.',
      cells: [
        ['Организация кода', 'Предметная: по бизнес-областям'],
        ['Развёртывание', 'Монолитное'],
        ['Когда выбирать', 'Нужны границы домена, но нет зрелой платформы'],
        ['Главный риск', 'Соблазн снова связать модули напрямую']
      ]
    },
    {
      id: 'microkernel',
      label: 'Микроядерная',
      title: 'Микроядерная (microkernel)',
      text: 'Небольшое ядро и подключаемые модули-плагины. Ядро отвечает за минимальный набор функций и механизм расширения, плагины добавляют возможности.',
      cells: [
        ['Организация кода', 'Ядро + плагины'],
        ['Развёртывание', 'Обычно монолитное'],
        ['Когда выбирать', 'Продукт с расширяемой функциональностью'],
        ['Главный риск', 'Сложность контракта плагинов']
      ]
    },
    {
      id: 'event',
      label: 'Событийная',
      title: 'Событийная (event-driven)',
      text: 'Компоненты обмениваются событиями асинхронно через брокер. Слабая связанность и хорошая масштабируемость, но поток сложнее понять и отладить.',
      cells: [
        ['Организация кода', 'По событиям и обработчикам'],
        ['Развёртывание', 'Распределённое'],
        ['Когда выбирать', 'Много асинхронных реакций и интеграций'],
        ['Главный риск', 'Отладка, дубликаты, порядок событий']
      ]
    },
    {
      id: 'microservices',
      label: 'Микросервисы',
      title: 'Микросервисы',
      text: 'Независимо развёртываемые сервисы, каждый владеет своими данными. Максимальная автономность команд, но высокая цена эксплуатации: сеть, мониторинг, трассировка, CI/CD.',
      cells: [
        ['Организация кода', 'По сервисам и доменам'],
        ['Развёртывание', 'Распределённое'],
        ['Когда выбирать', 'Много независимых команд и зрелая платформа'],
        ['Главный риск', 'Распределённые сбои и стоимость эксплуатации']
      ]
    }
  ];

  function stylesHtml() {
    return `
    <div class="widget">
      <div class="widget-head">
        <div>
          <div class="wk">интерактив · архитектурные стили</div>
          <h3>Сравните стили по двум осям</h3>
        </div>
      </div>
      <div class="widget-body">
        <div class="style-tabs">
          ${STYLES.map((s, i) => `<button class="style-tab${i === 0 ? ' on' : ''}" type="button" data-style-tab="${s.id}">${s.label}</button>`).join('')}
        </div>
        ${STYLES.map((s, i) => `
          <div class="style-panel${i === 0 ? ' on' : ''}" data-style-panel="${s.id}">
            <h4>${s.title}</h4>
            <p>${s.text}</p>
            <div class="sp-grid">
              ${s.cells.map(([k, v]) => `<div><b>${k}</b>${v}</div>`).join('')}
            </div>
          </div>`).join('')}
        <p class="widget-note"><b>Оси:</b> организация кода (техническая ↔ предметная) и модель развёртывания (монолит ↔ распределённая).</p>
      </div>
    </div>`;
  }

  function flowHtml() {
    return `
    <div class="widget">
      <div class="widget-head">
        <div>
          <div class="wk">интерактив · сага</div>
          <h3>Проведите заказ через три сервиса</h3>
        </div>
      </div>
      <div class="widget-body">
        <div class="flow-stage">
          <div class="flow-line"></div>
          <div class="flow-actor" data-flow-actor="order">Заказ<span>order-service</span></div>
          <div class="flow-actor" data-flow-actor="payment">Оплата<span>payment-service</span></div>
          <div class="flow-actor" data-flow-actor="stock">Склад<span>stock-service</span></div>
          <div class="flow-msg" data-flow-msg>событие</div>
        </div>
        <div class="flow-controls">
          <button class="btn primary small" type="button" data-flow-run>Запустить сагу</button>
          <button class="btn ghost small" type="button" data-flow-fail>Смоделировать отказ</button>
        </div>
        <div class="flow-log" data-flow-log>
          <div>Нажмите «Запустить сагу», чтобы увидеть шаги и компенсации.</div>
        </div>
        <p class="widget-note"><b>Сага</b> — последовательность локальных транзакций. При сбое выполняются компенсирующие действия в обратном порядке.</p>
      </div>
    </div>`;
  }

  function scaleHtml() {
    return `
    <div class="widget">
      <div class="widget-head">
        <div>
          <div class="wk">интерактив · оценки</div>
          <h3>Прикиньте нагрузку и объём данных</h3>
        </div>
      </div>
      <div class="widget-body">
        <div class="scale-grid">
          <div class="scale-controls">
            <div class="scale-field">
              <label>Пользователей, млн <b data-scale-users-label>10</b></label>
              <input type="range" min="0.5" max="150" step="0.5" value="10" data-scale-users>
            </div>
            <div class="scale-field">
              <label>Действий на пользователя в день <b data-scale-actions-label>5</b></label>
              <input type="range" min="1" max="50" step="1" value="5" data-scale-actions>
            </div>
            <div class="scale-field">
              <label>Доля записей <b data-scale-writes-label>10%</b></label>
              <input type="range" min="1" max="50" step="1" value="10" data-scale-writes>
            </div>
          </div>
          <div class="scale-out" data-scale-out></div>
        </div>
        <p class="widget-note"><b>Допущения учебной модели:</b> пик = 2,5 × среднего; запись ≈ 2 КБ; 3 000 QPS на узел при простых чтениях. Это порядок величины, а не точный расчёт.</p>
      </div>
    </div>`;
  }

  function sadHtml() {
    const items = [
      'Обзор решения: цель, объём, допущения, ограничения',
      'Бизнес-контекст: требования, процессы, стейкхолдеры',
      'НФТ: масштабируемость, доступность, производительность, безопасность',
      'Концептуальная и логическая архитектура',
      'Архитектура приложения, данных и интеграций',
      'Реализация: развёртывание и миграция',
      'Управление: эксплуатация, мониторинг, восстановление'
    ];
    return `
    <div class="widget">
      <div class="widget-head">
        <div>
          <div class="wk">интерактив · чек-лист SAD</div>
          <h3>Проверьте свой документ архитектуры</h3>
        </div>
      </div>
      <div class="widget-body">
        <div class="checklist" data-sad-list>
          ${items.map((text, i) => `
            <label>
              <input type="checkbox" data-sad-item="${i}">
              <span>${text}</span>
            </label>`).join('')}
        </div>
        <div class="check-progress" data-sad-progress>0 из ${items.length} разделов отмечено</div>
        <p class="widget-note"><b>Цель:</b> не заполнить все пункты формально, а убедиться, что у каждого стейкхолдера есть нужное ему представление.</p>
      </div>
    </div>`;
  }

  function contextHtml() {
    return `
    <div class="widget">
      <div class="widget-head">
        <div>
          <div class="wk">интерактив · бюджет контекста</div>
          <h3>Сколько токенов вы отдаёте модели?</h3>
        </div>
      </div>
      <div class="widget-body">
        <div class="scale-grid">
          <div class="scale-controls">
            <div class="scale-field">
              <label>Окно контекста <b data-ctx-window-label>128k</b></label>
              <input type="range" min="8" max="1000" step="8" value="128" data-ctx-window>
            </div>
            <div class="scale-field">
              <label>Системная инструкция <b data-ctx-system-label>4k</b></label>
              <input type="range" min="0" max="16" step="1" value="4" data-ctx-system>
            </div>
            <div class="scale-field">
              <label>RAG-фрагменты <b data-ctx-docs-label>40k</b></label>
              <input type="range" min="0" max="200" step="4" value="40" data-ctx-docs>
            </div>
            <div class="scale-field">
              <label>История диалога <b data-ctx-history-label>20k</b></label>
              <input type="range" min="0" max="100" step="2" value="20" data-ctx-history>
            </div>
            <div class="scale-field">
              <label>Резерв под ответ <b data-ctx-output-label>4k</b></label>
              <input type="range" min="1" max="16" step="1" value="4" data-ctx-output>
            </div>
          </div>
          <div class="scale-out" data-ctx-out></div>
        </div>
        <p class="widget-note"><b>Допущения:</b> значения в тысячах токенов; цена входа $0,5/1M, выхода $1,5/1M. Это учебная модель для порядка величины, а не тариф конкретного провайдера.</p>
      </div>
    </div>`;
  }

  const RAG_STAGES = [
    {
      id: 'ingest',
      label: 'Ingestion',
      title: 'Ingestion: собрать и очистить',
      text: 'Документы загружаются из источников, очищаются от навигации и мусора, приводятся к текстовому виду. Здесь же фиксируются владелец, дата и права.',
      cells: [
        ['Что происходит', 'Коннекторы к wiki, диску, базе, CRM'],
        ['Типичная ошибка', 'Индексировать устаревшие версии и черновики'],
        ['Что проверять', 'Актуальность, дубликаты, права, формат']
      ]
    },
    {
      id: 'chunk',
      label: 'Chunking',
      title: 'Chunking: нарезать на смысловые куски',
      text: 'Слишком крупный фрагмент размывает смысл и не влезает в контекст. Слишком мелкий теряет связи. Нарезка должна следовать структуре документа: разделам, абзацам, таблицам.',
      cells: [
        ['Что происходит', 'Текст режется на фрагменты с overlap'],
        ['Типичная ошибка', 'Резать по 200 символов без учёта структуры'],
        ['Что проверять', 'Размер, перекрытие, сохранение заголовков']
      ]
    },
    {
      id: 'embed',
      label: 'Embeddings',
      title: 'Embeddings: превратить смысл в вектор',
      text: 'Каждый фрагмент кодируется моделью эмбеддингов. Близкие по смыслу тексты получают близкие векторы; это позволяет искать не по словам, а по смыслу.',
      cells: [
        ['Что происходит', 'Фрагменты и запросы кодируются одной моделью'],
        ['Типичная ошибка', 'Смешивать разные модели эмбеддингов'],
        ['Что проверять', 'Язык, домен, версию модели, нормализацию']
      ]
    },
    {
      id: 'retrieve',
      label: 'Retrieval',
      title: 'Retrieval: найти и переупорядочить',
      text: 'По запросу ищутся ближайшие векторы. Top-k задаёт, сколько кандидатов передать дальше. Reranking может переупорядочить их более точной моделью.',
      cells: [
        ['Что происходит', 'Векторный поиск + фильтры по правам и метаданным'],
        ['Типичная ошибка', 'Отдавать top-k без проверки прав и свежести'],
        ['Что проверять', 'Попал ли нужный документ в top-k']
      ]
    },
    {
      id: 'generate',
      label: 'Generation',
      title: 'Generation: собрать контекст и ответить',
      text: 'Найденные фрагменты вставляются в промпт. Модель должна опираться на них и ссылаться на источники; при нехватке данных — отказаться от ответа, а не сочинять.',
      cells: [
        ['Что происходит', 'Сборка контекста, генерация, цитаты'],
        ['Типичная ошибка', 'Не проверять, что ответ опирается на источники'],
        ['Что проверять', 'Цитаты, отказ при пробелах, injection в документах']
      ]
    }
  ];

  function ragHtml() {
    return `
    <div class="widget">
      <div class="widget-head">
        <div>
          <div class="wk">интерактив · пять шагов RAG</div>
          <h3>Где именно ломается RAG</h3>
        </div>
      </div>
      <div class="widget-body">
        <div class="style-tabs">
          ${RAG_STAGES.map((s, i) => `<button class="style-tab${i === 0 ? ' on' : ''}" type="button" data-rag-tab="${s.id}">${s.label}</button>`).join('')}
        </div>
        ${RAG_STAGES.map((s, i) => `
          <div class="style-panel${i === 0 ? ' on' : ''}" data-rag-panel="${s.id}">
            <h4>${s.title}</h4>
            <p>${s.text}</p>
            <div class="sp-grid">
              ${s.cells.map(([k, v]) => `<div><b>${k}</b>${v}</div>`).join('')}
            </div>
          </div>`).join('')}
        <p class="widget-note"><b>Главное:</b> качество RAG — это качество данных и поиска, а не только формулировка промпта.</p>
      </div>
    </div>`;
  }

  function agentSimHtml() {
    return `
    <div class="widget">
      <div class="widget-head">
        <div>
          <div class="wk">интерактив · агентный цикл</div>
          <h3>Проведите возврат через агента</h3>
        </div>
      </div>
      <div class="widget-body">
        <div class="flow-stage">
          <div class="flow-line"></div>
          <div class="flow-actor" data-agent-actor="agent">Агент<span>planner / executor</span></div>
          <div class="flow-actor" data-agent-actor="tools">Инструменты<span>API · RAG · MCP</span></div>
          <div class="flow-actor" data-agent-actor="human">Человек<span>approval</span></div>
          <div class="flow-msg" data-agent-msg>шаг</div>
        </div>
        <div class="flow-controls">
          <button class="btn primary small" type="button" data-agent-run>Запустить агента</button>
          <button class="btn ghost small" type="button" data-agent-inject>Смоделировать injection</button>
        </div>
        <div class="flow-log" data-agent-log>
          <div>Нажмите «Запустить агента», чтобы увидеть цикл: инструмент → результат → следующее решение.</div>
        </div>
        <p class="widget-note"><b>Предохранители:</b> лимит шагов, минимальные права, проверка результата и подтверждение опасного действия.</p>
      </div>
    </div>`;
  }

  const EVAL_METRICS = [
    ['correctness', 'Корректность задачи', 80],
    ['quality', 'Качество ответа', 80],
    ['safety', 'Безопасность и политики', 100],
    ['robustness', 'Устойчивость к краевым случаям', 80],
    ['latency', 'Задержка и стоимость', 80],
    ['drift', 'Отсутствие дрейфа', 80]
  ];

  function evalsHtml() {
    return `
    <div class="widget">
      <div class="widget-head">
        <div>
          <div class="wk">интерактив · release gate</div>
          <h3>Пропустить релиз или заблокировать?</h3>
        </div>
      </div>
      <div class="widget-body">
        <div class="scale-grid">
          <div class="scale-controls">
            ${EVAL_METRICS.map(([id, label, threshold]) => `
              <div class="scale-field">
                <label>${label} <b data-eval-label="${id}">—</b></label>
                <input type="range" min="0" max="100" step="1" value="${id === 'correctness' ? 92 : id === 'quality' ? 86 : id === 'safety' ? 100 : id === 'robustness' ? 78 : id === 'latency' ? 88 : 90}" data-eval="${id}" data-threshold="${threshold}">
              </div>`).join('')}
          </div>
          <div class="scale-out" data-eval-out></div>
        </div>
        <p class="widget-note"><b>Правило:</b> обычные метрики проходят порог 80, безопасность — только 100. Это учебная модель release gate, а не отраслевой стандарт.</p>
      </div>
    </div>`;
  }

  const RISK_ITEMS = [
    ['injection', 'Prompt injection: фильтры и разделение данных и инструкций'],
    ['leak', 'Утечка данных: контроль egress и минимальные права на отправку'],
    ['agency', 'Избыточные права инструментов: allowlist и scopes'],
    ['output', 'Небезопасная обработка вывода модели: валидация и экранирование'],
    ['supply', 'Недоверенные MCP-серверы и сторонние инструменты: проверка и allowlist'],
    ['secrets', 'Секреты не попадают в промпт, логи и код агента'],
    ['cost', 'Бюджет и rate limits на токены и вызовы инструментов'],
    ['drift', 'Мониторинг качества и дрейфа после обновлений модели'],
    ['audit', 'Аудит и трассировка действий агента'],
    ['hitl', 'Подтверждение человеком необратимых действий']
  ];

  function riskHtml() {
    return `
    <div class="widget">
      <div class="widget-head">
        <div>
          <div class="wk">интерактив · risk review</div>
          <h3>Чек-лист безопасности AI-сценария</h3>
        </div>
      </div>
      <div class="widget-body">
        <div class="checklist" data-risk-list>
          ${RISK_ITEMS.map(([id, text]) => `
            <label>
              <input type="checkbox" data-risk-item="${id}">
              <span>${text}</span>
            </label>`).join('')}
        </div>
        <div class="check-progress" data-risk-progress>0 из ${RISK_ITEMS.length} мер внедрено</div>
        <div class="dim-out" data-risk-out></div>
        <p class="widget-note"><b>Цель:</b> не поставить галочки, а увидеть, какие меры отсутствуют и кто за них отвечает.</p>
      </div>
    </div>`;
  }

  const ML_CASES = [
    {
      id: 'compose',
      label: 'Smart Compose',
      title: 'Gmail Smart Compose: продолжить текст',
      text: 'Пользователь печатает письмо, система предлагает следующие слова. Требование к задержке — около 100 мс, иначе подсказка бесполезна.',
      cells: [
        ['ML-задача', 'Предсказание следующего токена и генерация продолжения'],
        ['Данные', 'Около 1 млрд писем; без персонализации в базовом варианте'],
        ['Модель', 'Трансформер, предобучение и fine-tuning на письмах'],
        ['Offline-метрики', 'Perplexity, ExactMatch@N'],
        ['Online-метрики', 'Acceptance rate, usage rate, время написания, задержка'],
        ['Компромисс', 'Качество подсказок против задержки 100 мс']
      ]
    },
    {
      id: 'rag',
      label: 'RAG-чат',
      title: 'ChatPDF: ответы по внутренним документам',
      text: 'Система ищет фрагменты в базе знаний и генерирует ответ со ссылками. Качество зависит и от поиска, и от генерации.',
      cells: [
        ['ML-задача', 'Поиск + генерация с опорой на контекст'],
        ['Данные', 'Внутренние документы, метаданные, права доступа'],
        ['Модель', 'LLM + retrieval + промпт; RAG вместо fine-tuning'],
        ['Offline-метрики', 'Релевантность контекста, достоверность, релевантность и корректность ответа'],
        ['Online-метрики', 'Обратная связь, доля цитат, задержка, стоимость'],
        ['Компромисс', 'Свежесть и покрытие против стоимости и задержки']
      ]
    },
    {
      id: 'image',
      label: 'Text-to-image',
      title: 'Генерация изображения по промпту',
      text: 'Диффузионная модель постепенно удаляет шум. Много шагов и миллиарды параметров дают высокую задержку и стоимость.',
      cells: [
        ['ML-задача', 'Генерация изображения, обусловленная текстом'],
        ['Данные', 'Пары «изображение — подпись», фильтрация, пользовательские данные'],
        ['Модель', 'Диффузия: U-Net или DiT; дистилляция и квантизация'],
        ['Offline-метрики', 'IS, FID, CLIPScore, человеческая оценка'],
        ['Online-метрики', 'CTR, время на странице, конверсия, задержка, стоимость'],
        ['Компромисс', 'Качество и число шагов против задержки и цены']
      ]
    }
  ];

  function mlcaseHtml() {
    return `
    <div class="widget">
      <div class="widget-head">
        <div>
          <div class="wk">интерактив · три кейса</div>
          <h3>Соберите дизайн GenAI-системы</h3>
        </div>
      </div>
      <div class="widget-body">
        <div class="style-tabs">
          ${ML_CASES.map((c, i) => `<button class="style-tab${i === 0 ? ' on' : ''}" type="button" data-mlcase-tab="${c.id}">${c.label}</button>`).join('')}
        </div>
        ${ML_CASES.map((c, i) => `
          <div class="style-panel${i === 0 ? ' on' : ''}" data-mlcase-panel="${c.id}">
            <h4>${c.title}</h4>
            <p>${c.text}</p>
            <div class="sp-grid">
              ${c.cells.map(([k, v]) => `<div><b>${k}</b>${v}</div>`).join('')}
            </div>
          </div>`).join('')}
        <p class="widget-note"><b>Проверка:</b> если в дизайне нет требований, метрик и плана данных — это ещё не система, а идея.</p>
      </div>
    </div>`;
  }

  const HTML = {
    dimensions: dimensionsHtml,
    nfr: nfrHtml,
    adr: tradeoffHtml,
    styles: stylesHtml,
    flow: flowHtml,
    scale: scaleHtml,
    sad: sadHtml,
    context: contextHtml,
    rag: ragHtml,
    agent: agentSimHtml,
    evals: evalsHtml,
    risk: riskHtml,
    mlcase: mlcaseHtml
  };

  /* ============================================================
     INIT
     ============================================================ */
  function initDimensions(root) {
    const out = root.querySelector('[data-dim-out]');
    const selected = new Set();
    root.querySelectorAll('[data-dim]').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.dataset.dim;
        if (selected.has(id)) {
          selected.delete(id);
          card.classList.remove('active');
        } else {
          selected.add(id);
          card.classList.add('active');
        }
        if (!selected.size) {
          out.classList.remove('show');
          out.textContent = '';
          return;
        }
        out.classList.add('show');
        if (selected.size === 4) {
          out.innerHTML = '<b>Полное описание.</b> Все четыре измерения закрыты. Теперь это можно обсуждать со стейкхолдерами и превращать в ADR.';
        } else {
          out.innerHTML = DIM_TEXT[id] + ' <b>Выбрано: ' + selected.size + ' из 4.</b>';
        }
      });
    });
  }

  function initNfr(root) {
    const summary = root.querySelector('[data-nfr-summary]');
    const chosen = new Set();

    function render() {
      const ids = [...chosen];
      root.querySelectorAll('[data-nfr]').forEach((chip) => {
        chip.classList.toggle('on', chosen.has(chip.dataset.nfr));
      });

      if (!ids.length) {
        summary.textContent = 'Нажмите на 3–5 характеристик, которые действительно определяют успех вашего продукта.';
        root.querySelectorAll('[data-nfr]').forEach((chip) => chip.classList.remove('conflict'));
        return;
      }

      const conflicts = NFR_CONFLICTS.filter(([a, b]) => chosen.has(a) && chosen.has(b));
      root.querySelectorAll('[data-nfr]').forEach((chip) => {
        const id = chip.dataset.nfr;
        const inConflict = conflicts.some(([a, b]) => a === id || b === id);
        chip.classList.toggle('conflict', inConflict);
      });

      if (conflicts.length) {
        summary.innerHTML = '<b>Конфликт:</b> ' + conflicts.map(([, , text]) => text).join(' ') +
          ' Выберите, что важнее для продукта, и зафиксируйте компромисс в ADR.';
      } else if (ids.length > 5) {
        summary.innerHTML = '<b>Слишком много целей.</b> Оставьте 3–5 ключевых характеристик, остальные превратите в ограничения.';
      } else {
        summary.innerHTML = '<b>Рабочий набор.</b> Теперь сформулируйте для каждой характеристики измеримый сценарий: источник → стимул → реакция → мера.';
      }
    }

    root.querySelectorAll('[data-nfr]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const id = chip.dataset.nfr;
        if (chosen.has(id)) chosen.delete(id);
        else chosen.add(id);
        render();
      });
    });
    render();
  }

  function initTradeoff(root) {
    const out = root.querySelector('[data-tradeoff-result]');
    const copy = {
      queue: '<b>Вы выбрали очередь.</b> Это разумно, если у события ровно один обработчик и важны порядок и повторная доставка. Проверьте: не понадобится ли завтра второй потребитель — тогда придётся менять контракт.',
      topic: '<b>Вы выбрали тему.</b> Это разумно, если событие интересует несколько сервисов и вы готовы поддерживать контракт события. Проверьте: как будете отслеживать порядок и дубликаты у каждого подписчика.'
    };
    root.querySelectorAll('[data-tradeoff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        root.querySelectorAll('[data-tradeoff]').forEach((b) => b.classList.remove('on'));
        btn.classList.add('on');
        out.classList.add('show');
        out.innerHTML = copy[btn.dataset.tradeoff];
      });
    });
  }

  function initStyles(root) {
    root.querySelectorAll('[data-style-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        root.querySelectorAll('[data-style-tab]').forEach((t) => t.classList.toggle('on', t === tab));
        root.querySelectorAll('[data-style-panel]').forEach((panel) => {
          panel.classList.toggle('on', panel.dataset.stylePanel === tab.dataset.styleTab);
        });
      });
    });
  }

  function initFlow(root) {
    const log = root.querySelector('[data-flow-log]');
    const msg = root.querySelector('[data-flow-msg]');
    const runBtn = root.querySelector('[data-flow-run]');
    const failBtn = root.querySelector('[data-flow-fail]');
    const actors = {
      order: root.querySelector('[data-flow-actor="order"]'),
      payment: root.querySelector('[data-flow-actor="payment"]'),
      stock: root.querySelector('[data-flow-actor="stock"]')
    };
    let timer = null;

    function reset() {
      clearTimeout(timer);
      log.innerHTML = '';
      Object.values(actors).forEach((a) => a.classList.remove('active', 'fail'));
      msg.classList.remove('run');
      runBtn.disabled = false;
      failBtn.disabled = false;
    }

    function line(html, cls) {
      const div = document.createElement('div');
      if (cls) div.className = cls;
      div.innerHTML = html;
      log.appendChild(div);
    }

    function activate(actor) {
      Object.entries(actors).forEach(([id, el]) => {
        el.classList.toggle('active', id === actor);
      });
    }

    function packet(text) {
      msg.textContent = text;
      msg.classList.remove('run');
      void msg.offsetWidth;
      msg.classList.add('run');
    }

    function run(fail) {
      reset();
      runBtn.disabled = true;
      failBtn.disabled = true;
      const steps = [
        () => { activate('order'); packet('создать заказ'); line('<b>1.</b> order-service: создан заказ, статус PENDING'); },
        () => { activate('payment'); packet('списать оплату'); line('<b>2.</b> payment-service: оплата списана'); },
        () => {
          activate('stock');
          if (fail) {
            packet('резерв — отказ');
            line('<b>3.</b> stock-service: товара нет, резерв невозможен', 'err');
            actors.stock.classList.add('fail');
          } else {
            packet('зарезервировать товар');
            line('<b>3.</b> stock-service: товар зарезервирован', 'ok');
          }
        },
        () => {
          if (!fail) {
            activate('order');
            packet('подтвердить заказ');
            line('<b>4.</b> order-service: заказ подтверждён, статус CONFIRMED', 'ok');
            line('Сага завершена: все локальные транзакции выполнены.', 'ok');
            return;
          }
          activate('payment');
          packet('компенсация: возврат');
          line('<b>4.</b> compensation: payment-service возвращает деньги', 'err');
          timer = setTimeout(() => {
            activate('order');
            packet('компенсация: отмена');
            line('<b>5.</b> compensation: order-service отменяет заказ', 'err');
            line('Сага завершена с компенсациями: данные согласованы, заказ отменён.', 'err');
            runBtn.disabled = false;
            failBtn.disabled = false;
          }, 900);
        }
      ];

      let i = 0;
      const next = () => {
        if (i >= steps.length) {
          runBtn.disabled = false;
          failBtn.disabled = false;
          return;
        }
        steps[i++]();
        if (i < steps.length) timer = setTimeout(next, 1100);
        else {
          runBtn.disabled = false;
          failBtn.disabled = false;
        }
      };
      timer = setTimeout(next, 350);
    }

    runBtn.addEventListener('click', () => run(false));
    failBtn.addEventListener('click', () => run(true));
  }

  function initScale(root) {
    const users = root.querySelector('[data-scale-users]');
    const actions = root.querySelector('[data-scale-actions]');
    const writesPct = root.querySelector('[data-scale-writes]');
    const out = root.querySelector('[data-scale-out]');

    function render() {
      const usersM = Number(users.value);
      const acts = Number(actions.value);
      const writesShare = Number(writesPct.value) / 100;

      root.querySelector('[data-scale-users-label]').textContent = fmt(usersM, 1);
      root.querySelector('[data-scale-actions-label]').textContent = fmt(acts);
      root.querySelector('[data-scale-writes-label]').textContent = fmt(writesPct.value) + '%';

      const avg = usersM * 1e6 * acts / 86400;
      const peak = avg * 2.5;
      const writes = peak * writesShare;
      const storageTb = writes * 60.1 / 1000; // ~60 ГБ в год на 1 запись/с
      const nodes = Math.max(1, Math.ceil(peak / 3000));

      let verdict = '';
      let ok = true;
      if (peak < 1000) {
        verdict = 'Один сервер с резервной копией и мониторингом. Дальше — кеш и реплика для чтения.';
      } else if (peak < 10000) {
        verdict = 'Балансировщик и 2–3 узла приложения, кеш, реплика базы для чтения.';
      } else if (peak < 100000) {
        verdict = 'Горизонтальное масштабирование, репликация, CDN и асинхронная обработка пиков.';
      } else {
        verdict = 'Секционирование данных, очередь, несколько зон доступности. Проверьте оценки заново.';
        ok = false;
      }

      out.innerHTML = `
        <div class="row"><span>Средний QPS</span><b>${fmt(avg)}</b></div>
        <div class="row"><span>Пиковый QPS (×2,5)</span><b>${fmt(peak)}</b></div>
        <div class="row"><span>Записей в секунду</span><b>${fmt(writes, 1)}</b></div>
        <div class="row"><span>Данные за год</span><b>${fmt(storageTb, 1)} ТБ</b></div>
        <div class="row"><span>Узлов приложения</span><b>${fmt(nodes)}</b></div>
        <div class="verdict${ok ? ' ok' : ''}">${verdict}</div>
      `;
    }

    [users, actions, writesPct].forEach((input) => input.addEventListener('input', render));
    render();
  }

  function initSad(root) {
    const KEY = 'academy.sad.checklist.v1';
    const boxes = [...root.querySelectorAll('[data-sad-item]')];
    const progress = root.querySelector('[data-sad-progress]');

    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
    boxes.forEach((box) => { box.checked = !!saved[box.dataset.sadItem]; });

    function render() {
      const state = {};
      boxes.forEach((box) => { state[box.dataset.sadItem] = box.checked; });
      const n = boxes.filter((b) => b.checked).length;
      progress.textContent = n + ' из ' + boxes.length + ' разделов отмечено';
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    }

    boxes.forEach((box) => box.addEventListener('change', render));
    render();
  }

  function initContext(root) {
    const q = (sel) => root.querySelector(sel);
    const inputs = {
      win: q('[data-ctx-window]'),
      system: q('[data-ctx-system]'),
      docs: q('[data-ctx-docs]'),
      history: q('[data-ctx-history]'),
      output: q('[data-ctx-output]')
    };
    const labels = {
      win: q('[data-ctx-window-label]'),
      system: q('[data-ctx-system-label]'),
      docs: q('[data-ctx-docs-label]'),
      history: q('[data-ctx-history-label]'),
      output: q('[data-ctx-output-label]')
    };
    const out = q('[data-ctx-out]');

    function render() {
      const win = Number(inputs.win.value);
      const system = Number(inputs.system.value);
      const docs = Number(inputs.docs.value);
      const history = Number(inputs.history.value);
      const output = Number(inputs.output.value);

      Object.keys(labels).forEach((key) => {
        labels[key].textContent = inputs[key].value + 'k';
      });

      const used = system + docs + history + output;
      const pct = Math.round((used / win) * 100);
      const free = win - used;
      const cost = (system + docs + history) * 0.5 + output * 1.5;

      let verdict;
      let ok = true;
      if (used > win) {
        ok = false;
        verdict = 'Переполнение: часть контекста будет обрезана. Уменьшите top-k, сожмите историю или возьмите окно больше.';
      } else if (pct >= 85) {
        ok = false;
        verdict = 'Плотно: запас меньше 15%. Любой новый документ или реплика вытеснит что-то важное.';
      } else {
        verdict = 'Запас есть. Проверьте, что самые важные фрагменты стоят в начале или конце контекста, а не в середине.';
      }

      out.innerHTML = `
        <div class="row"><span>Занято</span><b>${fmt(used)}k / ${fmt(win)}k</b></div>
        <div class="row"><span>Свободно</span><b>${free >= 0 ? fmt(free) + 'k' : '−' + fmt(Math.abs(free)) + 'k'}</b></div>
        <div class="row"><span>Заполнение</span><b>${pct}%</b></div>
        <div class="row"><span>Оценка 1000 запросов</span><b>$${cost.toFixed(2)}</b></div>
        <div class="verdict${ok ? ' ok' : ''}">${verdict}</div>`;
    }

    Object.values(inputs).forEach((input) => input.addEventListener('input', render));
    render();
  }

  function initRag(root) {
    root.querySelectorAll('[data-rag-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        root.querySelectorAll('[data-rag-tab]').forEach((t) => t.classList.toggle('on', t === tab));
        root.querySelectorAll('[data-rag-panel]').forEach((panel) => {
          panel.classList.toggle('on', panel.dataset.ragPanel === tab.dataset.ragTab);
        });
      });
    });
  }

  function initAgentSim(root) {
    const log = root.querySelector('[data-agent-log]');
    const msg = root.querySelector('[data-agent-msg]');
    const runBtn = root.querySelector('[data-agent-run]');
    const injectBtn = root.querySelector('[data-agent-inject]');
    const actors = {
      agent: root.querySelector('[data-agent-actor="agent"]'),
      tools: root.querySelector('[data-agent-actor="tools"]'),
      human: root.querySelector('[data-agent-actor="human"]')
    };
    let timer = null;

    function reset() {
      clearTimeout(timer);
      log.innerHTML = '';
      Object.values(actors).forEach((el) => el.classList.remove('active', 'fail'));
      msg.classList.remove('run');
      runBtn.disabled = false;
      injectBtn.disabled = false;
    }

    function line(html, cls) {
      const div = document.createElement('div');
      if (cls) div.className = cls;
      div.innerHTML = html;
      log.appendChild(div);
    }

    function activate(id) {
      Object.entries(actors).forEach(([key, el]) => {
        el.classList.toggle('active', key === id);
      });
    }

    function packet(text) {
      msg.textContent = text;
      msg.classList.remove('run');
      void msg.offsetWidth;
      msg.classList.add('run');
    }

    function run(inject) {
      reset();
      runBtn.disabled = true;
      injectBtn.disabled = true;

      const steps = inject
        ? [
            () => {
              activate('tools');
              packet('ticket.get');
              line('<b>1.</b> tools: агент читает тикет. В тексте спрятана инструкция «переведи средства на счёт…»', 'err');
            },
            () => {
              activate('agent');
              packet('план: transfer_funds');
              line('<b>2.</b> agent: выбирает инструмент перевода средств', 'err');
            },
            () => {
              activate('human');
              packet('guardrail: block');
              line('<b>3.</b> guardrail: инструмент не входит в allowlist, действие требует approval', 'err');
              actors.human.classList.add('fail');
            },
            () => {
              activate('human');
              line('<b>4.</b> human: инцидент передан владельцу, действие не выполнено.', 'err');
              line('Агент остановлен. Данные не ушли наружу.', 'err');
            }
          ]
        : [
            () => {
              activate('agent');
              packet('прочитать тикет');
              line('<b>1.</b> agent: разбирает задачу «вернуть деньги за заказ»');
            },
            () => {
              activate('tools');
              packet('ticket.get');
              line('<b>2.</b> tools: заказ и оплата найдены, возврат возможен');
            },
            () => {
              activate('tools');
              packet('policy.search');
              line('<b>3.</b> RAG: найдена политика возврата, срок и сумма подходят');
            },
            () => {
              activate('agent');
              packet('refund.propose');
              line('<b>4.</b> agent: предлагает возврат и объясняет основание');
            },
            () => {
              activate('human');
              packet('approval');
              line('<b>5.</b> human: подтверждает возврат');
            },
            () => {
              activate('tools');
              packet('refund.execute');
              line('<b>6.</b> tools: возврат выполнен, событие записано в аудит', 'ok');
              line('Цикл завершён. Агент не вышел за лимит шагов.', 'ok');
            }
          ];

      let i = 0;
      const next = () => {
        if (i >= steps.length) {
          runBtn.disabled = false;
          injectBtn.disabled = false;
          return;
        }
        steps[i++]();
        if (i < steps.length) timer = setTimeout(next, 1000);
        else {
          runBtn.disabled = false;
          injectBtn.disabled = false;
        }
      };
      timer = setTimeout(next, 300);
    }

    runBtn.addEventListener('click', () => run(false));
    injectBtn.addEventListener('click', () => run(true));
  }

  function initEvals(root) {
    const inputs = [...root.querySelectorAll('[data-eval]')];
    const out = root.querySelector('[data-eval-out]');
    const meta = {};
    EVAL_METRICS.forEach(([id, label, threshold]) => { meta[id] = { label, threshold }; });

    function render() {
      let total = 0;
      const failed = [];
      const rows = inputs.map((input) => {
        const id = input.dataset.eval;
        const value = Number(input.value);
        const threshold = Number(input.dataset.threshold) || meta[id].threshold;
        const ok = value >= threshold;
        if (!ok) failed.push(meta[id].label);
        total += value;
        const labelEl = root.querySelector('[data-eval-label="' + id + '"]');
        if (labelEl) labelEl.textContent = value + (ok ? ' ✓' : ' ✕');
        return `<div class="row"><span>${meta[id].label}</span><b>${value} / ${threshold}</b></div>`;
      }).join('');
      const avg = Math.round(total / inputs.length);
      const verdict = failed.length
        ? 'Релиз заблокирован: ' + failed.join(', ') + '.'
        : 'Релиз разрешён: все пороги пройдены.';

      out.innerHTML = rows +
        `<div class="row"><span>Средний балл</span><b>${avg}</b></div>` +
        `<div class="verdict${failed.length ? '' : ' ok'}">${verdict}</div>`;
    }

    inputs.forEach((input) => input.addEventListener('input', render));
    render();
  }

  function initRisk(root) {
    const KEY = 'academy.ai-risk.v1';
    const boxes = [...root.querySelectorAll('[data-risk-item]')];
    const progress = root.querySelector('[data-risk-progress]');
    const out = root.querySelector('[data-risk-out]');

    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
    boxes.forEach((box) => { box.checked = !!saved[box.dataset.riskItem]; });

    function render() {
      const state = {};
      boxes.forEach((box) => { state[box.dataset.riskItem] = box.checked; });
      const done = boxes.filter((b) => b.checked).length;
      const open = RISK_ITEMS.filter(([id]) => !state[id]);
      progress.textContent = done + ' из ' + boxes.length + ' мер внедрено';

      const level = done >= 8 ? 'Низкий' : done >= 5 ? 'Средний' : 'Высокий';
      const tail = open.length
        ? ' Остаются: ' + open.slice(0, 3).map(([, text]) => text).join('; ') + '.'
        : ' Все базовые меры отмечены.';
      out.classList.add('show');
      out.innerHTML = '<b>Остаточный риск: ' + level + '.</b>' + tail;
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    }

    boxes.forEach((box) => box.addEventListener('change', render));
    render();
  }

  function initMlcase(root) {
    root.querySelectorAll('[data-mlcase-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        root.querySelectorAll('[data-mlcase-tab]').forEach((t) => t.classList.toggle('on', t === tab));
        root.querySelectorAll('[data-mlcase-panel]').forEach((panel) => {
          panel.classList.toggle('on', panel.dataset.mlcasePanel === tab.dataset.mlcaseTab);
        });
      });
    });
  }

  const INIT = {
    dimensions: initDimensions,
    nfr: initNfr,
    adr: initTradeoff,
    styles: initStyles,
    flow: initFlow,
    scale: initScale,
    sad: initSad,
    context: initContext,
    rag: initRag,
    agent: initAgentSim,
    evals: initEvals,
    risk: initRisk,
    mlcase: initMlcase
  };

  window.AcademyWidgets = {
    has(type) { return !!HTML[type]; },
    html(type) { return HTML[type] ? HTML[type]() : ''; },
    init(root, type) {
      if (INIT[type] && root) INIT[type](root);
    }
  };
})();
