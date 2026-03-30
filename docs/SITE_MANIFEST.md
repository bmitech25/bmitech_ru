# BMITECH Site Manifest

## 1. Технический стек

- **Bundler**: Vite 5.x
- **Язык**: JavaScript ES6+ (без фреймворков)
- **Стили**: CSS с CSS Variables для тем
- **Контент**: JSON файлы (content-driven architecture)

## 2. Структура проекта

```
project/
├── src/
│   ├── index.html          # Главная страница
│   ├── js/
│   │   └── main.js          # Основной JS
│   └── styles/
│       └── main.css         # Все стили
├── public/
│   └── assets/              # Статические ассеты
│       └── images/
├── content/                 # JSON контент
│   ├── home/                # Секции главной
│   ├── footer/              # Контент футера
│   └── _meta/               # Метаданные
├── web/                     # Собранный проект
├── package.json
├── vite.config.js
└── sh/
    └── devops.sh            # Деплой и сборка
```

## 3. Правила именования el_id

### Формат
```
data-el-id="{section}-{element}-{variant}"
```

### Примеры

| Элемент | el_id |
|---------|-------|
| Header | `header` |
| Logo | `logo` |
| Hero title | `hero-title` |
| Hero subtitle | `hero-subtitle` |
| Hero CTA primary | `hero-cta-primary` |
| Hero CTA secondary | `hero-cta-secondary` |
| About heading | `about-heading` |
| About description | `about-description` |
| About stats | `about-stats` |
| About values | `about-values` |
| Services grid | `services-grid` |
| Product heading | `product-heading` |
| Product features | `product-features` |
| Contact form | `contact-form` |
| Form input name | `input-name` |
| Form input email | `input-email` |
| Footer brand | `footer-brand` |
| Style switcher | `style-switcher` |

### Правила
1. Все статические HTML элементы ДОЛЖНЫ иметь `data-el-id`
2. Динамические элементы (из JSON) получают `data-el-id` через JS при рендеринге
3. el_id пишется в kebab-case
4. Используется префикс секции (hero-, about-, footer-)
5. Формы: `input-{fieldname}`, `form-group-{fieldname}`

## 4. Темы (Theme System)

### Доступные темы
- `dark-tech` (по умолчанию) - GitHub-like dark
- `light-corporate` - Чистый корпоративный стиль
- `dark-eco` - Приглушённый эко-стиль

### Переключение темы
```javascript
document.documentElement.setAttribute('data-theme', 'light-corporate');
localStorage.setItem('bmi-theme', 'light-corporate');
```

## 5. Загрузка контента

### JSON структура
```json
{
  "section": {
    "id": "hero",
    "title": "Главный экран",
    "order": 1
  },
  "content": {
    "title": "...",
    "subtitle": "..."
  }
}
```

### Loader API
```javascript
const loader = new ContentLoader();
const data = await loader.load('home/hero.json');
```

## 6. Workflow разработки

### Dev режим
```bash
npm run dev      # Vite dev server на :3000
```

### Сборка
```bash
npm run build    # Сборка в web/
```

### Деплой
```bash
sh/sh/devops.sh  # Меню с опциями
```

## 7. Конвенции кода

### HTML
- Все теги в нижнем регистре
- Атрибуты в двойных кавычках
- `data-el-id` для всех значимых элементов
- `data-content` для динамического контента

### CSS
- CSS Variables для цветов/отступов
- BEM-подобные классы
- Mobile-first медиа-запросы

### JavaScript
- ES6+ синтаксис
- Классы для инкапсуляции логики
- camelCase для переменных/функций

## 8. Ports

- **Dev**: 3000
- **Preview**: 8057
