# BMITECH — Стек и Управление Контентом

---

## 1. Варианты Редактирования

### Вариант A: Markdown + Git (Рекомендуемый)

**Для:** Разработчиков, технических редакторов

| Плюсы | Минусы |
|-------|--------|
| Полный контроль | Требует знания Git |
| Версионирование | Нет UI |
| Бесплатно | |

**Workflow:**
```
Редактирование → Git commit → CI/CD → Деплой
```

**Инструменты:**
- VS Code + расширение Markdown
- Obsidian / Typora для预览
- GitHub Actions для деплоя

---

### Вариант B: Headless CMS

**Для:** Нетехнических редакторов

| Плюсы | Минусы |
|-------|--------|
| UI админка | Дополнительная инфраструктура |
| API-first | Оплата хостинга |
| Гибкость | |

**Рекомендуемые:**

| CMS | Тип | Сложность | Цена |
|-----|-----|-----------|------|
| **Keystatic** | Git-based | Низкая | Бесплатно |
| **Decap CMS** | Git-based | Низкая | Бесплатно |
| **Siteleaf** | SaaS | Низкая | $0–$49/мес |
| **Forestry** | SaaS | Низкая | $0–$49/мес |
| **Strapi** | Self-hosted | Средняя | Бесплатно |
| **Directus** | Self-hosted | Средняя | Бесплатно |

**Рекомендация: Keystatic** — минимальная настройка, работает из коробки с Next.js

---

### Вариант C: Традиционная CMS

**Для:** Клиентов без технических знаний

| CMS | Сложность | Когда использовать |
|-----|-----------|-------------------|
| **WordPress** | Средняя | Блог, новости |
| **Ghost** | Низкая | Только блог |
| **October CMS** | Средняя | Laravel-проекты |
| **Statamic** | Средняя | Laravel-проекты |

---

## 2. Рекомендуемый Стек (2026)

### Базовый: Static Site + Keystatic

```
┌─────────────────────────────────────────┐
│            Статический Сайт             │
│   HTML + CSS + JS (текущий подход)      │
└─────────────────────────────────────────┘
                    ▲
                    │ API
┌─────────────────────────────────────────┐
│              Keystatic CMS              │
│   (файлы .md в /content)                │
└─────────────────────────────────────────┘
```

**Структура контента:**
```
content/
├── home/
│   └── hero.yaml
├── services/
│   ├── service-1.md
│   ├── service-2.md
│   └── service-3.md
├── tariffs/
│   ├── basic.md
│   └── pro.md
└── contacts.yaml
```

---

### Продвинутый: Next.js + Keystatic

**Когда нужен:**
- Динамический контент
- Блог / Новости
- Многостраничный сайт
- SSR для SEO

```
┌─────────────────────────────────────────┐
│              Next.js 15                 │
│  (React Framework)                     │
│  - App Router                           │
│  - Server Components                    │
│  - Static Export                        │
└─────────────────────────────────────────┘
                    ▲
                    │ @keystatic/react
┌─────────────────────────────────────────┐
│              Keystatic CMS              │
│   (/admin → админка)                    │
└─────────────────────────────────────────┘
```

**Установка:**
```bash
npx create-next-app@latest bmitech --typescript
cd bmitech
npm install @keystatic/core @keystatic/react
```

**Keystatic config:**
```typescript
// keystatic.config.ts
import { config, fields, collection } from '@keystatic/core';

export default config({
  storage: { kind: 'local' },
  collections: {
    services: collection({
      label: 'Услуги',
      slugField: 'title',
      path: 'content/services/*',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Название' } }),
        content: fields.document({ formatting: true }),
        icon: fields.text({ label: 'Иконка' }),
        order: fields.number({ label: 'Порядок' }),
      },
    }),
  },
});
```

---

## 3. Разделы для Редактирования

### Что редактировать без кода:

| Раздел | Формат | Сложность |
|--------|--------|-----------|
| Hero заголовок/текст | Markdown | ★☆☆ |
| О компании | Markdown | ★☆☆ |
| Услуги (3 карточки) | Markdown/YAML | ★☆☆ |
| Функции Нутричат | Markdown | ★☆☆ |
| Преимущества | Markdown/YAML | ★☆☆ |
| Тарифы | Markdown/YAML | ★☆☆ |
| Контакты | YAML/JSON | ★☆☆ |
| SEO meta | YAML | ★☆☆ |

### Пример YAML для тарифа:

```yaml
title: Базовый
price: 2990
period: месяц
features:
  - До 100 пользователей
  - Базовая аналитика
  - Email поддержка
cta: Начать
popular: false
```

---

## 4. Сравнение Стекoption

| Стек | Сложность | CMS | Стоимость | SEO | Perf |
|------|-----------|-----|-----------|-----|------|
| **HTML+CSS (текущий)** | ★★★ | Нет | $0 | ★★★ | ★★★ |
| **HTML+CSS + Git** | ★★★ | Нет | $0 | ★★★ | ★★★ |
| **Next.js + Keystatic** | ★★☆ | Да | $0–15/мес | ★★★ | ★★★ |
| **Next.js + Strapi** | ★☆☆ | Да | $0–50/мес | ★★★ | ★★★ |
| **WordPress** | ★☆☆ | Да | $5–30/мес | ★★☆ | ★★☆ |
| **Ghost** | ★☆☆ | Да | $0–75/мес | ★★★ | ★★★ |

---

## 5. Рекомендация

### Для BMITECH Старт:

```
HTML/CSS/JS (текущий)
         ↓
Добавить Keystatic (когда понадобится)
         ↓
Мигрировать на Next.js (когда нужен блог/динамика)
```

**Минимальные шаги для начала:**
1. Создать `/content` папку
2. Вынести тексты в JSON/YAML файлы
3. JS подгружает данные из файлов

**Пример структуры:**
```
src/
├── data/
│   ├── hero.json
│   ├── services.json
│   ├── tariffs.json
│   └── contacts.json
├── index.html
├── styles.css
└── js/
    └── main.js
```

---

## 6. Контакты и О нас — Пример JSON

```json
{
  "hero": {
    "title": "Инновационный продукт для здорового образа жизни",
    "subtitle": "Система Нутричат — контроль питания и ЗОЖ",
    "cta_primary": "Получить консультацию",
    "cta_secondary": "Узнать больше"
  },
  "company": {
    "name": "ООО «БМИТЕХ»",
    "inn": "1234567890",
    "ogrn": "123456789012345",
    "address": "г. Москва, ул. Примерная, д. 1",
    "email": "info@bmitech.ru",
    "phone": "+7 (999) 123-45-67",
    "okved": ["62.01", "62.02", "63.11"]
  },
  "services": [
    {
      "id": 1,
      "title": "Разработка ПО",
      "description": "Полный цикл разработки программного обеспечения",
      "icon": "code"
    }
  ]
}
```

---

## 7. CI/CD для Контента

### GitHub Actions (автодеплой):

```yaml
name: Deploy
on:
  push:
    branches: [main]
    paths: ['content/**']

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build
        run: npm run build
      - name: Deploy
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./public
```

---

## Итоговая Рекомендация

| Этап | Решение | Стоимость |
|------|---------|-----------|
| **Старт** | HTML + JSON конфиги | $0 |
| **Рост** | + Keystatic | $0 |
| **Масштаб** | Next.js + Keystatic | $0–15/мес |

Контент хранить в Git → версионирование + бэкап + командная работа.
