/* ============================================================
   Академия Архитектора — данные курса
   Каждый модуль лежит в assets/modules/*.js и добавляется в массив.
   Источники: только книги из D:\~Системный Анализ (PDF/EPUB-извлечения).
   ============================================================ */

window.ACADEMY_BOOKS = {
  hf: {
    id: 'hf',
    short: 'Head First',
    title: 'Архитектура ПО (Head First)',
    authors: 'Раджу Ганди, Марк Ричардс, Нил Форд',
    year: '2025',
    color: 'amber',
    note: 'Четыре измерения архитектуры, характеристики, компромиссы, ADR, компоненты и стили.'
  },
  sa: {
    id: 'sa',
    short: 'Solutions Architect',
    title: 'Solutions architect. Архитектура и проектирование ИТ-решений',
    authors: 'С. Шривастава, Н. Шривастав',
    year: '2025, 3-е изд.',
    color: 'cyan',
    note: 'Роль архитектора решений, НФТ и ограничения, документ архитектуры решения (SAD).'
  },
  micro: {
    id: 'micro',
    short: 'Микросервисы',
    title: 'Микросервисы. Паттерны разработки и рефакторинга',
    authors: 'Крис Ричардсон',
    year: '2019',
    color: 'violet',
    note: 'IPC, API как контракт, саги, надёжная публикация событий, outbox.'
  },
  ddia: {
    id: 'ddia',
    short: 'DDIA',
    title: 'Высоконагруженные приложения',
    authors: 'Мартин Клеппман',
    year: '2018',
    color: 'green',
    note: 'Надёжность, масштабируемость, сопровождение, репликация и секционирование.'
  },
  sd: {
    id: 'sd',
    short: 'System Design',
    title: 'System Design. Подготовка к сложному интервью',
    authors: 'Алекс Сюй',
    year: '2022',
    color: 'amber',
    note: 'Пошаговое масштабирование, балансировка, кеш, шардинг, приблизительные оценки.'
  },
  wiegers: {
    id: 'wiegers',
    short: 'Вигерс',
    title: 'Разработка требований к программному обеспечению',
    authors: 'Карл Вигерс, Джой Битти',
    year: '2014, 3-е изд.',
    color: 'cyan',
    note: 'Требования к качеству и атрибуты качества — отдельная глава 14.'
  },
  llm: {
    id: 'llm',
    short: 'Как работает LLM',
    title: 'Как работает LLM. Издание 2.0',
    authors: 'Андрей Сапунов',
    year: '2-е изд.',
    color: 'green',
    note: 'Токены, эмбеддинги, трансформер, обучение, инференс, промптинг, RAG, агенты и ограничения.'
  },
  agent: {
    id: 'agent',
    short: 'Agentic AI Systems',
    title: 'Building Agentic AI Systems',
    authors: 'Абхишек Радж Пермани, Джитин Джуд Пол',
    year: '2026',
    color: 'violet',
    note: 'Агентные архитектуры, инструменты, MCP/A2A, evals, развёртывание и production-практики.'
  },
  platform: {
    id: 'platform',
    short: 'Agentic AI Platform',
    title: 'Agentic AI for Platform Engineering',
    authors: 'Майкл Леван',
    year: '2027',
    color: 'amber',
    note: 'AI-платформа, Kubernetes, MCP, наблюдаемость, стоимость, безопасность и sandboxing агентов.'
  },
  mlsd: {
    id: 'mlsd',
    short: 'GenAI System Design',
    title: 'System Design. Подготовка к сложному интервью по GenAI',
    authors: 'Али Аминиан, Хао Шенг',
    year: '2026',
    color: 'green',
    note: 'Шесть шагов дизайна ML-систем; кейсы Smart Compose, ChatGPT, RAG, генерации изображений и видео.'
  }
};

window.ACADEMY_MODULES = [];
