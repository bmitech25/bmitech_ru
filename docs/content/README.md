# Docs/Content

Документация содержательной части сайта BMITECH.

## Файлы

| Файл | Описание |
|------|----------|
| [CONTENT.md](CONTENT.md) | Полное описание всех блоков контента |

## Структура контента

```
content/
├── home/
│   ├── hero.json          # Главный экран
│   ├── about.json         # О компании
│   ├── research.json      # Научная база
│   ├── services.json      # Услуги
│   ├── product.json       # Продукт Нутричат
│   ├── advantages.json   # Преимущества
│   ├── partners.json     # Партнёры
│   ├── tariffs.json      # Тарифы
│   └── contact.json      # Контакты
├── footer/
│   ├── contacts.json      # Контакты (футер)
│   ├── legal.json         # Правовая информация
│   └── requisites.json   # Реквизиты
├── _meta/
│   ├── navigation.json   # Навигация
│   └── site.json         # Настройки сайта
└── summary.json          # Сводный файл
```

## Быстрая справка

- **9 основных блоков** на главной странице
- **Статус** — `published` / `hide` / `in_progress` / `draft`
- **Редактирование** — через CMS `/admin`
- **Синхронизация** — `content/` → `src/content` → `web/content`
