# CI/CD Манифест

## Git Rules

### Commit Message Format (Conventional Commits)

```
<type>(<scope>): <description>
```

### Types

| Type | Description |
|------|-------------|
| `feat` | Новая функция |
| `fix` | Исправление бага |
| `docs` | Документация |
| `style` | Стили (форматирование) |
| `refactor` | Рефакторинг |
| `perf` | Оптимизация производительности |
| `test` | Тесты |
| `chore` | Вспомогательные изменения |
| `build` | Сборка |
| `release` | Релиз с версией |

### Examples

```bash
feat(home): добавить секцию тарифов
fix(cms): исправить сохранение статуса
docs(manifest): добавить git правила
release: v0.3.0
```

### Version Bumping (Semantic Versioning)

| Version | When | Example |
|---------|------|---------|
| `X.0.0` | Breaking changes | `v0.3.0` - удаление API |
| `0.X.0` | New features | `v0.3.0` - добавление секции |
| `0.0.X` | Bug fixes | `v0.2.1` - исправление deploy |

### Versioning Rules

1. **Версия в commit message**: `<type>(vX.Y.Z): описание`
2. **Тег**: всегда ставить тег после коммита
3. **Бамп через devops.sh**: опции 11/12/13 (patch/minor/major)

### Auto Version (devops.sh)

```bash
# Patch: 0.2.0 → 0.2.1
sh devops.sh → опция 11

# Minor: 0.2.1 → 0.3.0
sh devops.sh → опция 12

# Major: 0.3.0 → 1.0.0
sh devops.sh → опция 13
```

### Branch Naming

- `main` - продакшен
- `develop` - разработка
- `feature/<name>` - новая функция
- `fix/<name>` - исправление

---

## Workflow

```
1. Admin    → http://localhost:5157/admin → редактируем JSON/DB
2. Preview  → http://localhost:5157 → смотрим изменения (HMR)
3. Build    → npm run build → собирает в web/
4. Deploy   → sh devops.sh → rsync/scp на сервер
```

### Ports

| Сервис | Port | Описание |
|--------|------|----------|
| Vite Dev | 5157 | Admin + Preview (единый сервер) |
| Nginx | 80, 443 | Production |

---

## Текущее состояние

### Locals DEV
- Vite dev server (port 5157)
- Admin из `src/admin/` — редактирование JSON
- HMR — изменения подхватываются без перезагрузки

### Build
- `npm run build` → Vite собирает в `web/`
- Синхронизация content → src/content → web/content

### Deploy
- `sh/devops.sh` → rsync/scp на сервер
- Два окружения: bmitech.ru / dev.bmitech.ru

---

## Сравнение вариантов

| Критерий | Текущий (ручной) | GitHub Actions | Vercel |
|----------|------------------|----------------|--------|
| **Сложность** | Низкая | Средняя | Минимальная |
| **Автоматизация** | 0% | 70% | 100% |
| **Preview URL** | ❌ (локально) | ❌ | ✅ |
| **CDN** | ❌ | ❌ | ✅ |
| **SSL** | Ручной | Ручной | Авто |
| **Контроль** | Полный | Частичный | Минимальный |

---

## Рекомендации

### Вариант A: Оставить как есть (текущий)
- ✅ Просто
- ✅ Полный контроль
- ✅ Работает с вашим хостингом

### Вариант B: GitHub Actions (CI)
Добавить автоматическую проверку:
```yaml
# .github/workflows/ci.yml
- npm run build  # проверка что билд проходит
- npm run lint   # если есть
```

### Вариант C: Vercel (полный CI/CD)
- Push → автодеплой
- PR → preview URL
- Минус: не работает с локальной DB

---

## GitHub Actions (CI)

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [master, main]
  pull_request:
    branches: [master, main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run build
```

---

## Deploy (текущий)

```bash
# Ручной деплой
sh devops.sh
# → выбор 5 (bmitech.ru) или 6 (dev.bmitech.ru)
```

### Что делает devops.sh:
1. Синхронизирует content → src/content → web/content
2. Запускает `npm run build`
3. Копирует web/ на сервер через scp
4. Настраивает права на сервере

---

## Roadmap

### Phase 1 (1 неделя)
- [ ] Добавить npm run lint в package.json
- [ ] GitHub Actions: build verification

### Phase 2 (опционально)
- [ ] Vercel для preview URL
- [ ] Автоматический deploy

---

## Безопасность

- [x] content/ в .gitignore (не пушится)
- [ ] secrets в .env (не в git)
- [ ] CSP заголовки
- [ ] HTTPS (TLS 1.3)
