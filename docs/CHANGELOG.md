# CHANGELOG

Все значимые изменения базы данных BMITECH.

## [1.0.0] — 2026-04-05

### Добавлено
- **689 продуктов** — миграция из `hero_food_nutrient_data.json` с полными нутриентами, витаминами, минералами, диетами, GI
- **315 nutrient interactions** — научная база взаимодействий нутриентов (синергии, антагонизмы, условные)
- **175 flavor compounds** — летучие соединения (альдегиды, эфиры, терпены, кетоны, спирты, фенолы, сера, пиразины, лактоны)
- **4,002 food-flavor profiles** — связь продуктов с flavor compounds по категориям
- **TF-IDF embeddings** (689 × 450) — векторные представления нутриентных профилей
- **474,032 compatibility pairs** — полная матрица совместимости (nutrition_score, glycemic_score, macro_balance, ndi_harmony, total_score)
- **12 diet types** — high-protein, keto, paleo, vegan, vegetarian, gluten-free, mediterranean, high-fiber, regular, keto (moderate), fermented
- **15 cuisines** — русская, итальянская, японская, китайская, индийская, мексиканская, французская, средиземноморская, тайская, грузинская, корейская, ближневосточная, латиноамериканская, вьетнамская, испанская
- **100 recipe stubs** — структура рецептов с описанием, инструкциями, тегами

### Структура БД
| Таблица | Записей | Описание |
|---|---|---|
| foods | 689 | Продукты с макронутриентами |
| food_nutrients | ~3,000 | Витамины и минералы продуктов |
| nutrient_interactions | 315 | Научные взаимодействия нутриентов |
| flavor_compounds | 175 | Летучие соединения |
| food_flavor_profiles | 4,002 | Связь продуктов с соединениями |
| food_embeddings | 689 | TF-IDF векторы (BLOB) |
| compatibility_matrix | 474,032 | Матрица совместимости |
| diets | 12 | Типы диет |
| food_diets | ~2,000 | Связь продуктов с диетами |
| cuisines | 15 | Кухни мира |
| recipes | 100 | Рецепты (MVP) |
| recipe_ingredients | 0 | Готово для наполнения |
| recipe_compatibility | 0 | Готово для расчёта |
| portion_recommendations | 0 | Готово для рекомендаций |

### Источники данных
- `assets/hero-visual/hero_food_nutrient_data.json` — основная база продуктов
- `scripts/nutrient_interactions.py` — научная база взаимодействий
- Встроенные flavor compounds — на основе FlavorDB и литературы

### Затронутые таблицы
`foods`, `nutrient_interactions`, `flavor_compounds`, `food_flavor_profiles`, `food_embeddings`, `compatibility_matrix`, `diets`, `food_diets`, `cuisines`, `recipes`, `db_changelog`

---

## [Планируется] — v2.0.0

### Запланировано
- Наполнение `recipe_ingredients` для 100 рецептов
- Расчёт `recipe_compatibility` для всех пар ингредиентов
- `portion_recommendations` по целям/возрасту/активности
- Мультиязычность (ru/en) для всех полей
- Визуализация с векторным поиском (cosine similarity)
- RAG-подобный поиск рецептов по описанию
- Интеграция с USDA FoodData Central API
- Расширение до 200+ рецептов
