# Hero Nutrition Viz - History of Prompt Changes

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

## 57.01.10.6
- Prompt duration: 30 sec
- Deployed: bmitech.ru, dev.bmitech.ru
- File changed: src/components/diet-radar.html
---
Added smooth random floating animation for 5 random circles (distance = 11px, 9s cycle), after 3 random deviations with inertions (инерция) and return to initial position, start animation with new random 5 circles

---

## 57.01.10.5
- Prompt duration: 30 sec
- Deployed: bmitech.ru, dev.bmitech.ru
- File changed: src/components/diet-radar.html
---
Added smooth random floating animation for 5 random circles (distance = 9px, 9s cycle), after 3 random deviations and return to initial position, start animation with new random 5 circles

---

## 57.02.17
- Prompt duration: 30 sec
- Deployed: -
- File changed: All hero-* and food* files
---
Moved visualization and food data files to E:\_dev\07.nutrichat\food\www\v0.1\docs\materials_0.1\

---

## 57.02.16
- Prompt duration: 30 sec
- Deployed: bmitech.ru
- File changed: src/index.html
---
Removed duplicate diseases section (lines 249-319) marked with DUPLICATE comment

---

## 57.02.15
- Prompt duration: 30 sec
- Deployed: bmitech.ru
- File changed: hero-nutrition-viz.html
---
Added CIQUAL (ANSES), McCance & Widdowson, Nutritionix API, FatSecret API, OpenFoodFacts API to sources

---

## 57.02.14
- Prompt duration: 60 sec
- Deployed: bmitech.ru
- File changed: hero-nutrition-5000.html, hero-foods-data-5000.js
---
Separate file for 5000 products visualization, loads from JS data file (no CORS issues)

---

## 57.02.13
- Prompt duration: 30 sec
- Deployed: -
- File changed: hero-nutrition-viz.html
---
"Вредные" section circles use 5% opacity fill (0D) instead of 10% (1A)

---

## 57.02.12
- Prompt duration: 30 sec
- Deployed: -
- File changed: hero-nutrition-viz.html
---
Tile radar viewBox="0 0 120 120", data-el-id="radar-diagram-{category}", popup radar data-el-id="popup-radar-diagram"

---

## 57.02.11
- Prompt duration: 30 sec
- Deployed: -
- File changed: hero-nutrition-viz.html
---
Radar popup shows legend below with values: Белки Xг, Жиры Xг, Углеводы Xг, Ккал X, NDI X

---

## 57.02.10
- Prompt duration: 30 sec
- Deployed: -
- File changed: hero-nutrition-viz.html
---
Added clickable sort arrows on table headers (Продукт, Б, Ж, У, Ккал, NDI), toggle ascending/descending

---

## 57.02.9
- Prompt duration: 30 sec
- Deployed: -
- File changed: hero-nutrition-viz.html
---
Added category count, product count, avg Б/Ж/У, avg calories, avg NDI, R² to each section title (Полезные/Нейтральные/Вредные)

---

## 57.02.8
- Prompt duration: 30 sec
- Deployed: -
- File changed: hero-nutrition-viz.html
---
Added stats bar with total products, categories, vitamins, minerals, diet types, avg NDI, avg GI

---

## 57.02.7
- Prompt duration: 30 sec
- Deployed: -
- File changed: hero-nutrition-viz.html
---
Radar axes reduced to 4 (Б, Ж, У, Ккал), NDI only used for circle diameter

---

## 57.02.6
- Prompt duration: 30 sec
- Deployed: -
- File changed: hero-nutrition-viz.html
---
All radar labels, grid, axes use category color instead of fixed colors

---

## 57.02.5
- Prompt duration: 30 sec
- Deployed: -
- File changed: hero-nutrition-viz.html
---
Converted square diagrams to pentagon radar charts with 4 axes (Б, Ж, У, Ккал), NDI = circle diameter (2-10px), grid at 25/50/75%

---

## 57.02.4
- Prompt duration: 60 sec
- Deployed: -
- File changed: assets/hero-visual/hero_food_nutrient_data_5000.json, hero-foods-data-5000.js, generate_5000_foods.cjs
---
Generated 5000 products with 24 categories, min 15+ per required category (орехи, морепродукты, овощи, фрукты, масла, крупы, мясо птицы, яйца, икра, консервы)

---

## 57.02.3
- Prompt duration: 30 sec
- Deployed: -
- File changed: hero-nutrition-viz.html
---
Added KBzHU summary block (Б, Ж, У, Ккал averages) and radar diagram in category popup, product table with radar column

---

## 57.02.2
- Prompt duration: 30 sec
- Deployed: -
- File changed: hero-nutrition-viz.html
---
Added search input in header, highlights matching products on diagrams (3+ chars), red stroke + thicker line

---

## 57.02.1
- Prompt duration: 30 sec
- Deployed: -
- File changed: hero-nutrition-viz.html
---
Added 10 color palette buttons (Ч/Б, Тёмная, Стальная, Синяя, Бирюзовая, Фиолетовая, Красная, Оранжевая, Зелёная, Неоновая), default palette = Тёмная

---

## 57.02.0
- Prompt duration: 60 sec
- Deployed: -
- File changed: hero-nutrition-viz.html
---
Initial hero nutrition visualization with square diagrams, 4 axes (Б, Ж, У, Ккал), NDI-based circle diameter
