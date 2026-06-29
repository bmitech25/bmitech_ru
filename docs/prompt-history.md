# Hero Diet Radar - History of Prompt Changes

## Version Format: XX.YY.Z
- XX: Project Index example 57
- YY: Story number
- ZZ: Task number
- Z: Fix number autoincrement after every prompt

## Meta in records (example)
- Prompt duration: 30 sec (or total time for task: X min for ~Y iterations)
- Deployed: bmitech.ru, dev.bmitech.ru 
- File changed: src/components/diet-radar.htm

---

## Как работать с историей промптов

### Версияция
- **XX.YY.ZZ** — история изменений
- **XX** — номер проекта (57)
- **YY** — номер истории/этапа
- **ZZ** — номер задачи внутри истории
- **Z** — автоинкремент после каждого промпта

### Формат записи
```markdown
## 57.01.13
- Prompt duration: 30 sec (or total time for task: X min for ~Y iterations)
- Deployed: bmitech.ru, dev.bmitech.ru
- File changed: path/to/file.ext
---
Description of changes...
```

### Правила
1. **Новый промпт** → инкремент версии (57.01.13 → 57.01.14)
2. **Много итераций** → формат 57.01.11.20 (20 итераций)
3. **Общее время** → в формате: "40 min (total ~20 iterations)"
4. **Деплой** → указывать площадки через запятую: bmitech.ru, dev.bmitech.ru
5. **File changed** → путь к изменённому файлу
6. **Новые записи** → добавлять сверху (после шапки)

### Примеры версий
- `57.01.0` — начальная версия
- `57.01.13` — 13-я итерация
- `57.01.11.20` — задача с ~20 итерациями (итоговая запись)
- `57.02.5` — 5-я задача во 2-й истории

### Типы записей
- **Одиночный промпт**: 57.01.14 — 30 sec
- **Много итераций**: 57.01.11.20 — 40 min (~20 iterations)

---

## 57.01.11.20
- Prompt duration: 40 min (total ~20 iterations)
- Deployed: bmitech.ru, dev.bmitech.ru
- File changed: src/components/diet-radar.html
---
Added smooth animation, random floating deviation for 4 random selected circles each start moving with 2sec delay after previous one start, distance = 9px, moving duration = 12s, circles repeat = 2, then circle returns to initial position, and start new moving with new random 4 circles

---

## 57.01.13
- Prompt duration: 30 sec
- Deployed: bmitech.ru, dev.bmitech.ru
- File changed: src/components/diet-radar.html
---
Added smooth animation, random floating deviation for 4 random selected circles each start moving with 2sec delay after previous one start, distance = 9px, moving duration = 12s, circles repeat = 2, then circle returns to initial position, and start new moving with new random 4 circles

---

## 57.01.12
- Prompt duration: 30 sec
- Deployed: bmitech.ru, dev.bmitech.ru
- File changed: src/components/diet-radar.html
---
Added smooth random floating animation for 4 random circles (distance = 9px, 9s cycle) start with 2 sec delay for each, after 3 random deviations with no Acceleration and return to initial position, start moving deviation with new random 4 circles

---

## 57.01.11
- Prompt duration: 30 sec
- Deployed: bmitech.ru, dev.bmitech.ru
- File changed: src/components/diet-radar.html
---
Added smooth random floating animation for 5 random circles (distance = 9px, 9s cycle), after 3 random deviations with Acceleration and return to initial position, start moving deviation with new random 5 circles

---

## 57.01.10
- Prompt duration: 30 sec
- Deployed: bmitech.ru, dev.bmitech.ru
- File changed: src/components/diet-radar.html
---
Added max-width: 200px + text-overflow: ellipsis for hrd-diet-desc, extended rec to 80-100 chars

---

## 57.01.9
- Prompt duration: 30 sec
- Deployed: dev.bmitech.ru
- File changed: src/components/diet-radar.html
---
Extended all diet descriptions to ~100 chars, increased hrd-badge font-size to 9px

---

## 57.01.8
- Prompt duration: 30 sec
- Deployed: -
- File changed: src/components/diet-radar.html
---
Added max-width: 280px for word-break

---

## 57.01.7
- Prompt duration: 30 sec
- Deployed: -
- File changed: src/components/diet-radar.html
---
New palette: Б:#9ca3af(кофе), Ж:#eab308(сирень), У:#f97316(оранжевый), NDI:#06b6d4

---

## 57.01.6
- Prompt duration: 30 sec
- Deployed: -
- File changed: src/components/diet-radar.html
---
Added word-wrap, -webkit-line-clamp: 2 for multi-line text

---

## 57.01.5
- Prompt duration: 30 sec
- Deployed: -
- File changed: src/components/diet-radar.html
---
Fixed hrd-stat-mini - font-size: 13px, span wrapper for all values

---

## 57.01.4
- Prompt duration: 30 sec
- Deployed: -
- File changed: src/components/diet-radar.html
---
Fixed hrd-badges styles - gap: 3px, min-width: 180px, padding: 3px, margin-top: 10px

---

## 57.01.3
- Prompt duration: 30 sec
- Deployed: -
- File changed: docs/materials_0.1/hero-diet-radar.html
---
Stats moved under diet-info, above diet list

---

## 57.01.2
- Prompt duration: 30 sec
- Deployed: -
- File changed: docs/materials_0.1/hero-diet-radar.html
---
Updated Mediterranean diet rec, moved stats after badges

---

## 57.01.1
- Prompt duration: 60 sec
- Deployed: bmitech.ru, dev.bmitech.ru
- File changed: docs/materials_0.1/hero-diet-radar.html
---
CI/CD tasks, sync, deploy, devops

---

## 57.01.0
- Prompt duration: 60 sec
- Deployed: -
- File changed: docs/materials_0.1/hero-diet-radar.html
---
Initial diet-radar component with all diets
