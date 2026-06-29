# RECIPES_UPDATE.md

## Процесс обновления рецептов

### Добавление нового рецепта

1. **Создать запись в `recipes`**
   ```sql
   INSERT INTO recipes (name_ru, name_en, cuisine_id, ndi, prep_time_min, cook_time_min, 
                        servings, difficulty, description_ru, description_en, 
                        instructions_ru, instructions_en, tags)
   VALUES ('Название RU', 'Name EN', cuisine_id, ndi_score, prep_min, cook_min,
           servings, 'easy|medium|hard', 'Описание RU', 'Description EN',
           'Инструкции RU', 'Instructions EN', 'tag1,tag2');
   ```

2. **Добавить ингредиенты в `recipe_ingredients`**
   ```sql
   INSERT INTO recipe_ingredients (recipe_id, food_id, amount_g, role, preparation)
   VALUES (recipe_id, food_id, amount_grams, 'main|secondary|seasoning|garnish', 'нарезанный|отварной|...');
   ```

3. **Рассчитать NDI блюда**
   - Средневзвешенный NDI ингредиентов по массе
   ```sql
   SELECT SUM(f.ndi * ri.amount_g) / SUM(ri.amount_g) as recipe_ndi
   FROM recipe_ingredients ri
   JOIN foods f ON f.id = ri.food_id
   WHERE ri.recipe_id = ?;
   ```

4. **Рассчитать compatibility_score между всеми парами ингредиентов**
   ```sql
   SELECT a.food_id, b.food_id, cm.total_score
   FROM recipe_ingredients a
   CROSS JOIN recipe_ingredients b
   JOIN compatibility_matrix cm ON cm.food_a_id = a.food_id AND cm.food_b_id = b.food_id
   WHERE a.recipe_id = ? AND b.recipe_id = ? AND a.food_id != b.food_id;
   ```

5. **Добавить рекомендации по порциям**
   ```sql
   INSERT INTO portion_recommendations (recipe_id, goal, age_group, activity_level, 
                                         portion_g, frequency_per_week, notes_ru, notes_en)
   VALUES (recipe_id, 'weight_loss|maintenance|muscle_gain', 'child|teen|adult|senior',
           'sedentary|moderate|active|athlete', portion_grams, freq_per_week, 'Заметки RU', 'Notes EN');
   ```

6. **Перевести на ru/en** — заполнить все `*_ru` и `*_en` поля

7. **Обновить CHANGELOG.md** — добавить запись о новом рецепте

### Обновление данных о продуктах

1. Обновить JSON источник (`hero_food_nutrient_data.json`)
2. Запустить миграцию: `python scripts/build_database.py`
3. Пересчитать `compatibility_matrix` (автоматически в скрипте)
4. Проверить затронутые рецепты:
   ```sql
   SELECT r.name_ru, r.ndi, ri.food_id, f.name_ru as food_name
   FROM recipes r
   JOIN recipe_ingredients ri ON ri.recipe_id = r.id
   JOIN foods f ON f.id = ri.food_id
   WHERE f.updated_at > datetime('now', '-1 day');
   ```

### Массовое обновление NDI рецептов

```sql
UPDATE recipes 
SET ndi = (
    SELECT SUM(f.ndi * ri.amount_g) / SUM(ri.amount_g)
    FROM recipe_ingredients ri
    JOIN foods f ON f.id = ri.food_id
    WHERE ri.recipe_id = recipes.id
)
WHERE id IN (SELECT DISTINCT recipe_id FROM recipe_ingredients);
```

### Валидация рецепта

```sql
-- Проверить что все ингредиенты существуют
SELECT ri.*, f.name_ru 
FROM recipe_ingredients ri
LEFT JOIN foods f ON f.id = ri.food_id
WHERE f.id IS NULL;

-- Проверить минимальное количество ингредиентов
SELECT recipe_id, COUNT(*) as ingredient_count
FROM recipe_ingredients
GROUP BY recipe_id
HAVING ingredient_count < 2;

-- Проверить среднюю совместимость ингредиентов
SELECT r.name_ru, AVG(cm.total_score) as avg_compat
FROM recipes r
JOIN recipe_ingredients a ON a.recipe_id = r.id
JOIN recipe_ingredients b ON b.recipe_id = r.id AND a.food_id < b.food_id
JOIN compatibility_matrix cm ON cm.food_a_id = a.food_id AND cm.food_b_id = b.food_id
GROUP BY r.id
HAVING avg_compat < -0.2;  -- потенциально плохие сочетания
```
