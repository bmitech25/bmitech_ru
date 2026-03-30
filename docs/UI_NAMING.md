# Манифест именования элементов UI

## Обзор

Для автоматизации тестирования и анализа пользовательского интерфейса используется атрибут `data-el-id` (element ID).

## Правила именования

### 1. Формат

```
data-el-id="{section}-{element}-{variant}"
```

- **kebab-case** — только строчные буквы, слова через дефис
- **english** — только английские слова
- **descriptive** — понятное имя без аббревиатур (кроме общепринятых)

### 2. Иерархия

| Уровень | Пример | Описание |
|---------|--------|----------|
| section | `hero`, `about`, `contact` | Основной раздел страницы |
| element | `title`, `button`, `input`, `grid` | Тип элемента |
| variant | `primary`, `secondary`, `submit` | Вариант/действие |

### 3. Примеры

#### Hero секция
```html
<section data-el-id="section-hero">
  <h1 data-el-id="hero-title">
  <p data-el-id="hero-subtitle">
  <div data-el-id="hero-buttons">
    <a data-el-id="hero-cta-primary">
    <a data-el-id="hero-cta-secondary">
```

#### Формы
```html
<form data-el-id="contact-form">
  <div data-el-id="form-group-name">
    <input data-el-id="input-name">
  </div>
  <div data-el-id="form-group-email">
    <input data-el-id="input-email">
  </div>
  <button data-el-id="form-submit">
```

#### Header/Footer
```html
<header data-el-id="header">
  <div data-el-id="header-inner">
    <a data-el-id="logo">
    <nav data-el-id="nav">
    <ul data-el-id="nav-list">
    <a data-el-id="header-cta">
    <button data-el-id="nav-toggle">

<footer data-el-id="footer">
  <div data-el-id="footer-container">
    <div data-el-id="footer-grid">
      <div data-el-id="footer-brand">
        <a data-el-id="footer-logo">
```

### 4. Частичные идентификаторы

Для вложенных элементов:

```html
<section data-el-id="section-contact">
  <div data-el-id="contact-container">
    <div data-el-id="contact-grid">
      <div data-el-id="contact-info">
      <form data-el-id="contact-form">
        <div data-el-id="form-group-name">
          <input data-el-id="input-name">
        </div>
      </form>
    </div>
  </div>
</section>
```

### 5. Неправильно vs Правильно

| ❌ Неправильно | ✅ Правильно |
|---------------|-------------|
| `data-el-id="btn1"` | `data-el-id="hero-cta-primary"` |
| `data-el-id="myDiv"` | `data-el-id="footer-brand"` |
| `data-el-id="input_123"` | `data-el-id="input-name"` |
| `data-el-id="Section1"` | `data-el-id="section-hero"` |

## Тестирование

```javascript
// Playwright
await page.click('[data-el-id="hero-cta-primary"]');

// Получить элемент
const button = await page.$('[data-el-id="form-submit"]');
```

## Соглашение по секциям

| Секция | Префикс | Описание |
|--------|---------|----------|
| header | `header-*` | Шапка сайта |
| nav | `nav-*` | Навигация |
| hero | `hero-*` | Главный экран |
| about | `about-*` | О компании |
| research | `research-*` | Научная база |
| services | `services-*` | Услуги |
| product | `product-*` | Продукт |
| advantages | `advantages-*` | Преимущества |
| partners | `partners-*` | Партнёры |
| tariffs | `tariffs-*` | Тарифы |
| contact | `contact-*` | Контакты |
| footer | `footer-*` | Подвал |
| form | `form-*` | Формы |
| input | `input-*` | Поля ввода |
| style-switcher | `theme-*` | Переключатель тем |

---

## Прогресс

### 1. HTML Structure ✅
- [x] 1.01 `html`
- [x] 1.02 `head`
- [x] 1.03 `meta-title`
- [x] 1.04 `link-favicon`
- [x] 1.05 `link-styles`
- [x] 1.06 `schema-org`
- [x] 1.07 `ym-counter`
- [x] 1.08 `body`
- [x] 1.09 `ym-noscript`

### 2. Header ✅ (8 элементов)
- [x] 2.01 `header`
- [x] 2.02 `header-inner`
- [x] 2.03 `logo`
- [x] 2.04 `nav`
- [x] 2.05 `nav-list`
- [x] 2.06 `header-cta`
- [x] 2.07 `nav-toggle`

### 3. Main ✅ (1 элемент)
- [x] 3.01 `main`

### 4. Section: Hero ✅ (10 элементов)
- [x] 4.01 `section-hero`
- [x] 4.02 `hero-container`
- [x] 4.03 `hero-content`
- [x] 4.04 `hero-title`
- [x] 4.05 `hero-subtitle`
- [x] 4.06 `hero-buttons`
- [x] 4.07 `hero-cta-primary`
- [x] 4.08 `hero-cta-secondary`

### 5. Section: About ✅ (6 элементов)
- [x] 5.01 `section-about`
- [x] 5.02 `about-container`
- [x] 5.03 `about-header`
- [x] 5.04 `about-heading`
- [x] 5.05 `about-description`
- [x] 5.06 `about-stats`
- [x] 5.07 `about-values-wrapper`
- [x] 5.08 `about-values-title`
- [x] 5.09 `about-values`

### 6. Section: Research ✅ (5 элементов)
- [x] 6.01 `section-research`
- [x] 6.02 `research-container`
- [x] 6.03 `research-header`
- [x] 6.04 `research-heading`
- [x] 6.05 `research-subtitle`
- [x] 6.06 `research-subsections`

### 7. Section: Services ✅ (4 элемента)
- [x] 7.01 `section-services`
- [x] 7.02 `services-container`
- [x] 7.03 `services-header`
- [x] 7.04 `services-heading`
- [x] 7.05 `services-grid`

### 8. Section: Product ✅ (7 элементов)
- [x] 8.01 `section-product`
- [x] 8.02 `product-container`
- [x] 8.03 `product-header`
- [x] 8.04 `product-heading`
- [x] 8.05 `product-description`
- [x] 8.06 `product-features`
- [x] 8.07 `product-cta-wrapper`
- [x] 8.08 `product-cta`

### 9. Section: Advantages ✅ (4 элемента)
- [x] 9.01 `section-advantages`
- [x] 9.02 `advantages-container`
- [x] 9.03 `advantages-header`
- [x] 9.04 `advantages-heading`
- [x] 9.05 `advantages-grid`

### 10. Section: Partners ✅ (6 элементов)
- [x] 10.01 `section-partners`
- [x] 10.02 `partners-container`
- [x] 10.03 `partners-header`
- [x] 10.04 `partners-heading`
- [x] 10.05 `partners-subtitle`
- [x] 10.06 `partners-grid`

### 11. Section: Tariffs ✅ (4 элемента)
- [x] 11.01 `section-tariffs`
- [x] 11.02 `tariffs-container`
- [x] 11.03 `tariffs-header`
- [x] 11.04 `tariffs-heading`
- [x] 11.05 `tariffs-subtitle`
- [x] 11.06 `tariffs-grid`

### 12. Section: Contact ✅ (17 элементов)
- [x] 12.01 `section-contact`
- [x] 12.02 `contact-container`
- [x] 12.03 `contact-header`
- [x] 12.04 `contact-heading`
- [x] 12.05 `contact-subtitle`
- [x] 12.06 `contact-grid`
- [x] 12.07 `contact-info`
- [x] 12.08 `contact-form`
- [x] 12.09 `form-group-name`
- [x] 12.10 `input-name`
- [x] 12.11 `form-group-email`
- [x] 12.12 `input-email`
- [x] 12.13 `form-group-phone`
- [x] 12.14 `input-phone`
- [x] 12.15 `form-group-message`
- [x] 12.16 `input-message`
- [x] 12.17 `form-submit`
- [x] 12.18 `form-privacy`
- [x] 12.19 `privacy-link`

### 13. Footer ✅ (13 элементов)
- [x] 13.01 `footer`
- [x] 13.02 `footer-container`
- [x] 13.03 `footer-grid`
- [x] 13.04 `footer-brand`
- [x] 13.05 `footer-logo`
- [x] 13.06 `footer-description`
- [x] 13.07 `footer-company-wrapper`
- [x] 13.08 `footer-company-title`
- [x] 13.09 `footer-company-links`
- [x] 13.10 `footer-legal-wrapper`
- [x] 13.11 `footer-legal-title`
- [x] 13.12 `footer-legal-links`
- [x] 13.13 `footer-bottom`
- [x] 13.14 `footer-requisites`
- [x] 13.15 `footer-copyright`

### 14. Style Switcher ✅ (4 элемента)
- [x] 14.01 `style-switcher`
- [x] 14.02 `theme-dark-tech`
- [x] 14.03 `theme-light-corporate`
- [x] 14.04 `theme-dark-eco`

### 15. Scripts ✅ (1 элемент)
- [x] 15.01 `script-main`

---

**Всего: 117 элементов**
