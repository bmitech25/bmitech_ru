# Контент сайта BMITECH

Эта папка содержит все данные для сайта в формате JSON.

## Структура

```
content/
├── _meta/                 # Метаданные и конфигурация
│   ├── site.json          # Основные метаданные сайта
│   └── navigation.json    # Навигация (header + footer)
│
├── home/                  # Разделы главной страницы
│   ├── hero.json
│   ├── about.json
│   ├── research.json
│   ├── services.json
│   ├── product.json
│   ├── advantages.json
│   ├── partners.json
│   ├── tariffs.json
│   └── contact.json
│
├── pages/                 # Отдельные страницы
│   └── team.json
│
├── footer/                # Подвал
│   ├── contacts.json
│   ├── requisites.json
│   └── legal.json
│
└── seo/                   # SEO-настройки
    └── metadata.json
```

## Редактирование

1. **Без CMS** — редактируйте файлы напрямую в любом текстовом редакторе (VS Code, Sublime, etc.)

2. **С Keystatic CMS** — установите пакет `@keystatic/core` и добавьте `/content` как хранилище

## Загрузка

```javascript
// Пример загрузки
const response = await fetch('/content/home/hero.json');
const data = await response.json();
```

## Валидация

Проверяйте JSON перед загрузкой на сервер — используйте онлайн-валидатор или VS Code.
