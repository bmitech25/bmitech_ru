# Содержание сайта BMITECH

Документация описывает все блоки контента, их структуру и назначение.

---

## 1. hero.json — Главный экран (Hero)

**Файл:** `content/home/hero.json`  
**Статус:** published  
**Порядок:** 1

### Структура

```json
{
  "section": {
    "id": "hero",
    "title": "Главный экран",
    "order": 1,
    "status": "published"
  },
  "content": {
    "title": "Интеллектуальный сервис для здорового образа жизни",
    "subtitle": "Система Нутричат — комплексный контроль питания и ЗОЖ с научным подходом",
    "ctaPrimary": { "text": "Получить консультацию", "link": "#contact" },
    "ctaSecondary": { "text": "Узнать больше", "link": "#research" }
  },
  "background": { "type": "gradient", "from": "#0D1117", "to": "#161B22" }
}
```

### Описание

- **title** — основной заголовок hero-блока
- **subtitle** — подзаголовок с описанием продукта
- **ctaPrimary** — основная кнопка (конверсия)
- **ctaSecondary** — вторая кнопка (навигация по сайту)
- **background** — градиентный фон (dark theme)

---

## 2. about.json — О компании

**Файл:** `content/home/about.json`  
**Статус:** published  
**Порядок:** 2

### Структура

```json
{
  "section": { "id": "about", "title": "О компании", "order": 2, "status": "published" },
  "content": {
    "heading": "О компании BMITECH",
    "description": "Мы разрабатываем инновационные цифровые решения для здорового образа жизни...",
    "mission": "Помогать людям вести здоровый образ жизни через технологии",
    "values": ["Инновационность", "Научный подход", "Ответственность"],
    "stats": [
      { "value": "30+", "label": "Лет опыта разработки" },
      { "value": "Стартап", "label": "Проект ФСИ" },
      { "value": "2025", "label": "Год основания" }
    ]
  }
}
```

### Описание

- **heading** — заголовок секции
- **description** — описание компании
- **mission** — миссия компании
- **values** — ключевые ценности ( массив)
- **stats** — статистика/показатели (3 карточки)

---

## 3. research.json — Научная база

**Файл:** `content/home/research.json`  
**Статус:** published  
**Порядок:** 3

### Структура

```json
{
  "section": { "id": "research", "title": "Исследования", "order": 3, "status": "published" },
  "content": {
    "heading": "Научная база",
    "subtitle": "Наши решения основаны на исследованиях...",
    "subsections": [
      {
        "id": "problem",
        "title": "Проблема лишнего веса",
        "content": "Описание проблемы...",
        "facts": ["факт1", "факт2", "факт3"]
      },
      ...
    ]
  }
}
```

### Подразделы

1. **problem** — Проблема лишнего веса (статистика ВОЗ)
2. **recommendations** — Рекомендации WHO и Минздрава
3. **correction** — Варианты коррекции веса
4. **behavioral** — Поведенческие интервенции
5. **modeling** — Моделирование процессов
6. **ai** — Искусственный интеллект

---

## 4. services.json — Услуги

**Файл:** `content/home/services.json`  
**Статус:** published  
**Порядок:** 4

### Структура

```json
{
  "section": { "id": "services", "title": "Услуги", "order": 4, "status": "published" },
  "content": {
    "heading": "Наши услуги",
    "items": [
      {
        "id": "dev",
        "title": "Разработка ПО",
        "description": "Полный цикл разработки...",
        "icon": "code",
        "features": ["Веб-приложения", "Мобильные приложения", "API интеграции"]
      },
      ...
    ]
  }
}
```

### Услуги

1. **dev** — Разработка ПО (веб, мобильные, API)
2. **consulting** — IT-консалтинг (аудит, архитектура)
3. **integration** — Интеграции (REST API, Webhook, CRM)

---

## 5. product.json — Продукт Нутричат

**Файл:** `content/home/product.json`  
**Статус:** published  
**Порядок:** 5

### Структура

```json
{
  "section": { "id": "product", "title": "Продукт Нутричат", "order": 5, "status": "published" },
  "content": {
    "heading": "Система Нутричат",
    "description": "Инновационная платформа для контроля питания...",
    "features": [
      { "id": "food-log", "title": "Дневник питания", "description": "...", "icon": "utensils" },
      { "id": "ai-analysis", "title": "AI-анализ", "description": "...", "icon": "brain" },
      { "id": "goals", "title": "Цели и прогресс", "description": "...", "icon": "target" },
      { "id": "recipes", "title": "База рецептов", "description": "...", "icon": "book" },
      { "id": "community", "title": "Сообщество", "description": "...", "icon": "users" }
    ],
    "cta": { "text": "Попробовать бесплатно", "link": "#contact" }
  }
}
```

### Возможности продукта

1. **food-log** — Дневник питания (калории, БЖУ)
2. **ai-analysis** — AI-анализ (персональные рекомендации)
3. **goals** — Цели и прогресс
4. **recipes** — База рецептов (10 000+)
5. **community** — Сообщество

---

## 6. advantages.json — Преимущества

**Файл:** `content/home/advantages.json`  
**Статус:** published  
**Порядок:** 7

### Структура

```json
{
  "section": { "id": "advantages", "title": "Преимущества", "order": 7, "status": "published" },
  "content": {
    "heading": "Почему выбирают нас",
    "items": [
      { "number": "01", "title": "Инновационность", "description": "..." },
      { "number": "02", "title": "Научная база", "description": "..." },
      { "number": "03", "title": "Персонализация", "description": "..." },
      { "number": "04", "title": "Поддержка 24/7", "description": "..." },
      { "number": "05", "title": "Безопасность", "description": "..." },
      { "number": "06", "title": "Доступность", "description": "..." }
    ]
  }
}
```

---

## 7. partners.json — Партнёры

**Файл:** `content/home/partners.json`  
**Статус:** published  
**Порядок:** 8

### Структура

```json
{
  "section": { "id": "partners", "title": "Партнёры", "order": 8, "status": "published" },
  "content": {
    "heading": "Наши партнёры",
    "subtitle": "Мы сотрудничаем с ведущими организациями...",
    "items": [
      {
        "name": "Фонд содействия инновациям",
        "shortName": "ФСИ",
        "description": "Государственный фонд...",
        "url": "https://fasie.ru",
        "programs": ["СТАРТ-1 (до 3 млн ₽)", ...]
      },
      {
        "name": "Московский физико-технический институт",
        "shortName": "МФТИ",
        "url": "https://mipt.ru",
        "directions": ["Научные исследования", ...]
      }
    ]
  }
}
```

---

## 8. tariffs.json — Тарифы

**Файл:** `content/home/tariffs.json`  
**Статус:** published  
**Порядок:** 9

### Структура

```json
{
  "section": { "id": "tariffs", "title": "Тарифы", "order": 9, "status": "published" },
  "content": {
    "heading": "Тарифные планы",
    "subtitle": "Выберите оптимальный план...",
    "items": [
      {
        "id": "basic",
        "name": "Базовый",
        "price": 2990,
        "period": "месяц",
        "description": "Для личного использования",
        "features": [
          { "text": "До 100 пользователей", "included": true },
          ...
        ],
        "popular": false
      },
      {
        "id": "pro",
        "name": "Профессиональный",
        "price": 7990,
        "popular": true
      },
      {
        "id": "enterprise",
        "name": "Корпоративный",
        "price": null,
        "period": "по запросу"
      }
    ]
  }
}
```

### Тарифы

| Тариф | Цена | Пользователи | Особенность |
|-------|------|--------------|-------------|
| Базовый | 2 990 ₽/мес | до 100 | Личное использование |
| Профессиональный | 7 990 ₽/мес | до 1000 | Популярный |
| Корпоративный | по запросу | безлимит | Для бизнеса |

---

## 9. contact.json — Контакты

**Файл:** `content/home/contact.json`  
**Статус:** published  
**Порядок:** 10

### Структура

```json
{
  "section": { "id": "contact", "title": "Контакты", "order": 10, "status": "published" },
  "content": {
    "heading": "Свяжитесь с нами",
    "subtitle": "Готовы ответить на ваши вопросы",
    "info": {
      "email": "info@bmitech.ru",
      "phone": "+7 (999) 123-45-67",
      "address": "г. Москва, ул Кржижановского, д. 29 к. 5",
      "workHours": "Пн-Пт: 10:00-19:00"
    },
    "form": {
      "title": "Отправить сообщение",
      "fields": [
        { "name": "name", "type": "text", "label": "Имя", "required": true },
        { "name": "email", "type": "email", "label": "Email", "required": true },
        { "name": "phone", "type": "tel", "label": "Телефон", "required": false },
        { "name": "message", "type": "textarea", "label": "Сообщение", "required": true }
      ]
    }
  }
}
```

---

## Дополнительные файлы

### navigation.json — Навигация

**Файл:** `content/_meta/navigation.json`

```json
{
  "header": {
    "logo": { "text": "BMITECH", "link": "/" },
    "menu": [
      { "id": "about", "text": "О нас", "link": "#about" },
      { "id": "research", "text": "Исследования", "link": "#research" },
      ...
    ],
    "cta": { "text": "Связаться", "link": "#contact" }
  },
  "footer": {
    "columns": [...]
  }
}
```

### site.json — Настройки сайта

**Файл:** `content/_meta/site.json`

### contacts.json — Контакты футера

**Файл:** `content/footer/contacts.json`

### legal.json — Правовая информация

**Файл:** `content/footer/legal.json`

### requisites.json — Реквизиты

**Файл:** `content/footer/requisites.json`

---

## Статусы блоков

| Статус | Описание |
|--------|----------|
| `published` | Опубликован, показывается на сайте |
| `hide` | Скрыт, не показывается |
| `in_progress` | В работе, черновик |
| `draft` | Черновик |

---

## Управление через CMS

1. Открыть `/admin` на dev сервере
2. Переключать статус блоков кнопкой toggle
3. Редактировать JSON в модальном окне
4. Сохранять изменения
