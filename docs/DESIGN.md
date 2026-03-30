# BMITECH — Дизайн-Система

**Версия:** 0.2.0  
**Принцип:** Строгий минимализм  

---

## Философия

Дизайн строится на:
- Форматировании текста (заголовки, отступы, выравнивание)
- Двух шрифтах
- Трёх-четырёх цветах

Никаких декоративных элементов, теней, градиентов. Только содержание.

---

## Типографика

### Шрифты

| Назначение | Шрифт | Вес | Размер |
|------------|-------|-----|--------|
| Заголовок H1 | IBM Plex Sans | 600 | 48px / 1.1 |
| Заголовок H2 | IBM Plex Sans | 600 | 32px / 1.2 |
| Заголовок H3 | IBM Plex Sans | 600 | 24px / 1.3 |
| Подзаголовок | IBM Plex Sans | 400 | 20px / 1.5 |
| Основной текст | IBM Plex Sans | 400 | 16px / 1.6 |
| Мелкий текст | IBM Plex Sans | 400 | 14px / 1.5 |
| Кнопки / Акценты | IBM Plex Mono | 500 | 14px / 1, uppercase, letter-spacing: 0.05em |

### Системный Fallback

```css
font-family: 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 
  'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
```

### Вертикальный Ритм

- Базовая единица: 8px
- Отступы: 8, 16, 24, 32, 48, 64, 96px
- Межстрочный интервал: 1.6 (текст), 1.2 (заголовки)

---

## Цветовая Палитра

### Основные Цвета (3 цвета)

```css
:root {
  /* Тёмно-серый (почти чёрный) — основной фон, текст */
  --color-primary: #0D1117;
  
  /* Серый — карточки, блоки, вторичный фон */
  --color-secondary: #161B22;
  
  /* Синий акцент — ссылки, кнопки, иконки, выделения */
  --color-accent: #58A6FF;
}
```

### Дополнительные

```css
/* Статусы */
--color-success: #238636;   /* Зелёный — успех */
--color-error: #F85149;     /* Красный — ошибка */
--color-warning: #D29922;   /* Жёлтый — предупреждение */

/* Оттенки */
--color-text-primary: #F0F6FC;   /* Основной текст на тёмном */
--color-text-muted: #8B949E;    /* Приглушённый текст */
--color-border: #30363D;        /* Границы */
--color-bg-hover: #21262D;       /* Фон при hover */
```

### Использование

| Элемент | Цвет |
|---------|------|
| Фон страницы | `--color-primary` |
| Фон карточек | `--color-secondary` |
| Заголовки | `--color-text-primary` |
| Основной текст | `--color-text-muted` |
| Ссылки | `--color-accent` |
| Кнопки primary | `--color-accent` |
| Кнопки secondary | `--color-secondary` (border) |

---

## Композиция

### Контейнер

```css
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}
```

### Сетка

- CSS Grid для основной раскладки
- Flexbox для компонентов
- Gap: 24px (карточки), 48px (секции)

### Адаптивность (Breakpoints)

| Устройство | Ширина | Отступы |
|------------|--------|---------|
| Мобильный | < 480px | 16px |
| Планшет | 480–767px | 20px |
| Ноутбук | 768–1023px | 24px |
| Десктоп | 1024–1439px | 32px |
| Широкий | ≥ 1440px | 48px |

---

## Компоненты

### Кнопки

```css
.btn {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 14px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 12px 24px;
  border: 1px solid var(--color-accent);
  background: transparent;
  color: var(--color-accent);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn:hover {
  background: var(--color-accent);
  color: var(--color-primary);
}

.btn-primary {
  background: var(--color-accent);
  color: var(--color-primary);
}

.btn-primary:hover {
  background: #79b8ff;
}
```

### Карточки

```css
.card {
  background: var(--color-secondary);
  border: 1px solid var(--color-border);
  padding: 32px;
}

.card:hover {
  border-color: var(--color-accent);
}
```

### Форма

```css
.input {
  width: 100%;
  padding: 12px 16px;
  background: var(--color-secondary);
  border: 1px solid var(--color-border);
  color: var(--color-text-primary);
  font-size: 16px;
}

.input:focus {
  outline: none;
  border-color: var(--color-accent);
}
```

---

## Анимации

Минимальные переходы:

```css
* {
  transition: color 0.2s ease,
              background-color 0.2s ease,
              border-color 0.2s ease;
}
```

Scroll-анимации через IntersectionObserver (появление снизу).

---

## Доступность (WCAG 2.1 AA)

- Цветовой контраст: минимум 4.5:1 для текста
- Focus states для всех интерактивных элементов
- Semantic HTML (nav, main, section, article, footer)
- ARIA-атрибуты где необходимо
- Keyboard navigation

---

## Примеры Использования

### Заголовок Секции

```html
<section>
  <h2>О Компании</h2>
  <p>Текст описания...</p>
</section>
```

### Карточка Услуги

```html
<article class="card">
  <h3>Разработка ПО</h3>
  <p>Описание услуги...</p>
</article>
```

### Секция Преимуществ

```html
<section>
  <div class="grid-advantages">
    <div class="advantage">
      <span class="number">01</span>
      <h3>Инновационность</h3>
      <p>Описание...</p>
    </div>
  </div>
</section>
```

---

## Варианты Оформления (Референсы)

Для сравнения и выбора оптимального стиля, вот три референсных сайта:

| Стиль | Сайт | Описание |
|-------|------|----------|
| Корпоративный тёмный | [Tempus](https://investors.tempus.com/) | Тёмный фон, минималистичный, синий акцент, строгий |
| Медицинский светлый | [Paige.ai](https://www.paige.ai/) | Светлый фон, фиолетовые/зелёные акценты, чистый |
| Здравоохранение | [HeartForce](https://heartforce.com/) | Светлый фон, зелёные акценты, статистика, карточки |

### Стиль 1: Tempus (Корпоративный Тёмный)

**Цветовая палитра:**
```css
:root {
  --color-bg-primary: #0D1117;      /* Тёмный фон */
  --color-bg-secondary: #161B22;     /* Карточки */
  --color-bg-tertiary: #21262D;     /* Hover */
  --color-text-primary: #F0F6FC;     /* Основной текст */
  --color-text-secondary: #8B949E;  /* Вторичный текст */
  --color-accent: #58A6FF;          /* Синий акцент */
  --color-accent-hover: #79B8FF;
  --color-border: #30363D;
  --color-success: #238636;
  --color-error: #F85149;
}
```

**Особенности:**
- Тёмный фон страницы
- Минималистичная навигация сверху
- Видео-баннеры (hero section)
- Карточки с тонкими границами
- Статистика в виде чисел (60%, 50%, etc.)
- Корпоративный стиль для инвесторов

---

### Стиль 2: Paige.ai (Медицинский Светлый)

**Цветовая палитра:**
```css
:root {
  --color-bg-primary: #FFFFFF;      /* Белый фон */
  --color-bg-secondary: #F8F9FA;     /* Светло-серый фон */
  --color-bg-card: #FFFFFF;         /* Карточки */
  --color-text-primary: #1A1A2E;     /* Основной текст */
  --color-text-secondary: #6B7280;   /* Вторичный текст */
  --color-accent: #6366F1;           /* Фиолетовый акцент */
  --color-accent-green: #10B981;     /* Зелёный акцент */
  --color-accent-purple: #8B5CF6;    /* Фиолетовый */
  --color-border: #E5E7EB;
}
```

**Особенности:**
- Белый/светло-серый фон
- Цветные иконки-emblems для секций
- Тонкие карточки с subtle shadow
- Секции с большими изображениями products
- clean typography
- Industry-leading, foundation models акценты

---

### Стиль 3: HeartForce (Здравоохранение)

**Цветовая палитра:**
```css
:root {
  --color-bg-primary: #FFFFFF;      /* Белый фон */
  --color-bg-secondary: #F0FDF4;     /* Светло-зелёный */
  --color-bg-tertiary: #ECFDF5;     /* Ещё светлее */
  --color-text-primary: #111827;    /* Основной текст */
  --color-text-secondary: #4B5563;  /* Вторичный текст */
  --color-accent: #059669;          /* Зелёный акцент */
  --color-accent-light: #10B981;
  --color-border: #D1D5DB;
}
```

**Особенности:**
- Белый фон с зелёными акцентами
- Большая hero секция с product image
- Статистика крупными цифрами (0%, 0 seconds, etc.)
- Сравнительные таблицы
- FAQ секции
- Healthcare/professional фокус

---

## Переключатель Стилей (Style Switcher)

Для удобства выбора стиля добавить переключатель в интерфейс:

```html
<div class="style-switcher">
  <button data-style="tempus" class="active">Tempus</button>
  <button data-style="paige">Paige</button>
  <button data-style="heartforce">HeartForce</button>
</div>

<script>
// Переключение CSS переменных
function setStyle(styleName) {
  const root = document.documentElement;
  
  if (styleName === 'tempus') {
    root.style.setProperty('--color-bg-primary', '#0D1117');
    root.style.setProperty('--color-bg-secondary', '#161B22');
    root.style.setProperty('--color-text-primary', '#F0F6FC');
    root.style.setProperty('--color-accent', '#58A6FF');
  } else if (styleName === 'paige') {
    root.style.setProperty('--color-bg-primary', '#FFFFFF');
    root.style.setProperty('--color-bg-secondary', '#F8F9FA');
    root.style.setProperty('--color-text-primary', '#1A1A2E');
    root.style.setProperty('--color-accent', '#6366F1');
  } else if (styleName === 'heartforce') {
    root.style.setProperty('--color-bg-primary', '#FFFFFF');
    root.style.setProperty('--color-bg-secondary', '#F0FDF4');
    root.style.setProperty('--color-text-primary', '#111827');
    root.style.setProperty('--color-accent', '#059669');
  }
  
  localStorage.setItem('bmi-style', styleName);
}
</script>
```

---

## Неделать

- Градиенты
- Тени (box-shadow)
- Декоративные фоны
- Больше 2 шрифтов
- Больше 4 цветов
- Анимации ради анимации
- Лишние элементы интерфейса
