# MODULE: Food Data Management

**Версия:** 0.1.0  
**Статус:** Draft  
**Дата:** 2026-04-05  

---

## Обзор

Модуль **Food Data Management** — система сбора, обработки, хранения и генерации знаний о продуктах питания, блюдах, кухнях мира, ресторанах и практиках применения. Система использует LLM, поисковые системы, научные публикации и данные ресторанов для формирования структурированной базы знаний с поддержкой RAG и автоматической генерации промптов.

---

## 1. Управление сущностями

### 1.1 Основные сущности

#### Product (Продукт)

Базовый элемент — сырой или минимально обработанный пищевой продукт.

| Поле | Тип | Описание |
|------|-----|----------|
| `id` | UUID | Уникальный идентификатор |
| `name` | String | Название (основное) |
| `name_localized` | Map<Locale, String> | Локализованные названия |
| `scientific_name` | String | Научное/латинское название |
| `category` | Enum | Фрукт, овощ, зерно, мясо, рыба, молочное, специя, орех, бобовое, гриб, водоросль, другое |
| `subcategory` | String | Уточнение категории |
| `origin_region` | String | Регион происхождения |
| `seasonality` | Array<Month> | Месяцы доступности/сезона |
| `allergens` | Array<Allergen> | Аллергены |
| `nutrition_per_100g` | NutritionData | Макро- и микронутриенты |
| `glycemic_index` | Int | Гликемический индекс |
| `caloric_density` | Float | Ккал на 100г |
| `processing_level` | Enum | NOVA-классификация (1-4) |
| `storage_conditions` | String | Условия хранения |
| `shelf_life_days` | Int | Срок годности |
| `image_url` | String | URL изображения |
| `confidence_score` | Float | Достоверность данных (0-1) |
| `sources` | Array<SourceRef> | Ссылки на источники |
| `created_at` | DateTime | Дата создания |
| `updated_at` | DateTime | Дата последнего обновления |
| `status` | Enum | draft, verified, deprecated |

#### Dish (Блюдо)

Готовое кулинарное изделие, состоящее из одного или нескольких продуктов.

| Поле | Тип | Описание |
|------|-----|----------|
| `id` | UUID | Уникальный идентификатор |
| `name` | String | Название блюда |
| `name_localized` | Map<Locale, String> | Локализованные названия |
| `cuisine_id` | UUID | Ссылка на кухню мира |
| `dish_type` | Enum | Закуска, суп, основное, десерт, гарнир, соус, напиток |
| `cooking_method` | Array<Enum> | Варка, жарка, запекание, гриль, тушение, сырое, ферментация |
| `prep_time_min` | Int | Время подготовки |
| `cook_time_min` | Int | Время приготовления |
| `servings` | Int | Количество порций |
| `difficulty` | Enum | easy, medium, hard |
| `ingredients` | Array<IngredientRef> | Состав с количеством |
| `nutrition_per_serving` | NutritionData | Нутриенты на порцию |
| `taste_profile` | TasteProfile | Вкусовой профиль |
| `cultural_significance` | String | Культурное значение |
| `history` | String | Историческая справка |
| `variations` | Array<UUID> | Варианты/адаптации |
| `restaurant_mentions` | Array<RestaurantRef> | Упоминания в ресторанах |
| `sources` | Array<SourceRef> | Источники |
| `confidence_score` | Float | Достоверность (0-1) |
| `status` | Enum | draft, verified, deprecated |

#### Cuisine (Кухня мира)

Кулинарная традиция региона или культуры.

| Поле | Тип | Описание |
|------|-----|----------|
| `id` | UUID | Уникальный идентификатор |
| `name` | String | Название кухни |
| `region` | String | Географический регион |
| `countries` | Array<String> | Страны |
| `description` | String | Описание |
| `key_ingredients` | Array<UUID> | Ключевые продукты |
| `signature_dishes` | Array<UUID> | Фирменные блюда |
| `cooking_techniques` | Array<String> | Характерные техники |
| `flavor_principles` | Array<String> | Вкусовые принципы |
| `dietary_patterns` | Array<String> | Диетические паттерны |
| `historical_influences` | Array<String> | Исторические влияния |
| `meal_structure` | String | Структура приёмов пищи |
| `sources` | Array<SourceRef> | Источники |
| `confidence_score` | Float | Достоверность (0-1) |

#### Restaurant (Ресторан)

Заведение общественного питания.

| Поле | Тип | Описание |
|------|-----|----------|
| `id` | UUID | Уникальный идентификатор |
| `name` | String | Название |
| `cuisine_types` | Array<UUID> | Типы кухонь |
| `location` | GeoLocation | Местоположение |
| `michelin_stars` | Int | Звёзды Мишлен |
| `rating` | Float | Рейтинг |
| `signature_dishes` | Array<DishRef> | Фирменные блюда |
| `chef_name` | String | Имя шеф-повара |
| `price_range` | Enum | $, $$, $$$, $$$$ |
| `menu_url` | String | URL меню |
| `sources` | Array<SourceRef> | Источники |

#### NutritionData (Нутриенты)

Структурированные данные о пищевой ценности.

| Поле | Тип | Описание |
|------|-----|----------|
| `calories_kcal` | Float | Калории |
| `protein_g` | Float | Белки |
| `fat_g` | Float | Жиры |
| `fat_saturated_g` | Float | Насыщенные жиры |
| `carbs_g` | Float | Углеводы |
| `fiber_g` | Float | Клетчатка |
| `sugar_g` | Float | Сахар |
| `sodium_mg` | Float | Натрий |
| `vitamins` | Map<String, Float> | Витамины |
| `minerals` | Map<String, Float> | Минералы |
| `amino_acids` | Map<String, Float> | Аминокислоты |
| `fatty_acids` | Map<String, Float> | Жирные кислоты |

#### TasteProfile (Вкусовой профиль)

| Поле | Тип | Описание |
|------|-----|----------|
| `sweetness` | Int | Сладость (0-10) |
| `saltiness` | Int | Солёность (0-10) |
| `sourness` | Int | Кислотность (0-10) |
| `bitterness` | Int | Горечь (0-10) |
| `umami` | Int | Умами (0-10) |
| `spiciness` | Int | Острота (0-10) |
| `aroma_notes` | Array<String> | Ароматические ноты |
| `texture` | Array<String> | Текстуры |

#### Practice (Практика применения)

Методики, традиции, научные данные о применении продуктов.

| Поле | Тип | Описание |
|------|-----|----------|
| `id` | UUID | Уникальный идентификатор |
| `name` | String | Название практики |
| `type` | Enum | culinary, medicinal, preservation, fermentation, dietary, ritual |
| `description` | String | Описание |
| `origin_culture` | String | Культура происхождения |
| `related_products` | Array<UUID> | Связанные продукты |
| `related_dishes` | Array<UUID> | Связанные блюда |
| `health_benefits` | Array<String> | Полезные свойства |
| `contraindications` | Array<String> | Противопоказания |
| `scientific_evidence` | Array<PublicationRef> | Научные подтверждения |
| `instructions` | String | Инструкция по применению |
| `sources` | Array<SourceRef> | Источники |
| `confidence_score` | Float | Достоверность (0-1) |

#### ScientificPublication (Научная публикация)

| Поле | Тип | Описание |
|------|-----|----------|
| `id` | UUID | Уникальный идентификатор |
| `title` | String | Заголовок |
| `authors` | Array<String> | Авторы |
| `doi` | String | DOI |
| `journal` | String | Журнал |
| `year` | Int | Год публикации |
| `abstract` | String | Аннотация |
| `url` | String | URL |
| `related_entities` | Array<EntityRef> | Связанные сущности |
| `key_findings` | Array<String> | Ключевые выводы |
| `evidence_level` | Enum | high, moderate, low, anecdotal |
| `extracted_at` | DateTime | Дата извлечения |

### 1.2 CRUD-операции

Каждая сущность поддерживает:

```
CREATE   — создание сущности с валидацией схемы
READ     — получение по ID, фильтрация, пагинация, поиск
UPDATE   — обновление полей с версионированием
DELETE   — мягкое удаление (status=deprecated)
BULK     — массовые операции импорта/экспорта
VERIFY   — подтверждение достоверности (confidence_score >= 0.8)
MERGE    — объединение дубликатов
```

### 1.3 Версионирование

```
entity_version:
  entity_id: UUID
  version: Int
  data: JSON
  changed_by: String (source_id или user_id)
  changed_at: DateTime
  change_type: Enum (create, update, merge, deprecate)
  diff: JSON (delta от предыдущей версии)
```

---

## 2. Управление связями

### 2.1 Типы связей

| Связь | От | К | Тип | Описание |
|-------|----|---|-----|----------|
| `BELONGS_TO_CUISINE` | Dish | Cuisine | N:1 | Блюдо принадлежит кухне |
| `MADE_FROM` | Dish | Product | N:M | Блюдо состоит из продуктов |
| `KEY_INGREDIENT_OF` | Product | Cuisine | N:M | Продукт — ключевой для кухни |
| `SIGNATURE_DISH_OF` | Dish | Restaurant | N:M | Фирменное блюдо ресторана |
| `SERVES_CUISINE` | Restaurant | Cuisine | N:M | Ресторан подаёт кухню |
| `RELATED_TO_PRACTICE` | Product | Practice | N:M | Продукт используется в практике |
| `USED_IN_PRACTICE` | Dish | Practice | N:M | Блюдо — часть практики |
| `SUPPORTED_BY` | Any | Publication | N:M | Сущность подтверждена публикацией |
| `SIMILAR_TO` | Any | Any | N:M | Схожесть (с весовым коэффициентом) |
| `SUBSTITUTE_FOR` | Product | Product | N:M | Продукт-заменитель |
| `DERIVED_FROM` | Product | Product | N:1 | Продукт получен из другого |
| `PAIRS_WITH` | Product | Product | N:M | Кулинарная сочетаемость |
| `INFLUENCED_BY` | Cuisine | Cuisine | N:M | Влияние кухонь друг на друга |
| `CONTRAINDICATED_FOR` | Product | Condition | N:M | Противопоказания |
| `BENEFICIAL_FOR` | Product | Condition | N:M | Полезно при состоянии |

### 2.2 Модель графа связей

```
Relationship:
  id: UUID
  source_id: UUID
  source_type: Enum (product, dish, cuisine, restaurant, practice, publication)
  target_id: UUID
  target_type: Enum (product, dish, cuisine, restaurant, practice, publication, condition)
  relation_type: String
  weight: Float (0-1, сила связи)
  evidence_sources: Array<SourceRef>
  created_at: DateTime
  updated_at: DateTime
  metadata: JSON (дополнительные данные о связи)
```

### 2.3 Операции над связями

```
ADD        — добавление связи с указанием источника
REMOVE     — удаление связи
UPDATE     — изменение веса или метаданных
QUERY      — запрос связей (входящие, исходящие, транзитивные)
PATH       — поиск пути между сущностями (shortest path)
CLUSTER    — кластеризация по связям
VALIDATE   — проверка корректности связей
INFER      — автоматический вывод новых связей через LLM
```

### 2.4 Автоматический вывод связей

LLM анализирует новые сущности и предлагает связи:

```
1. Извлечение кандидатов — поиск потенциальных связей по тексту
2. Ранжирование — оценка релевантности каждой候选ной связи
3. Верификация — перекрёстная проверка по нескольким источникам
4. Создание — добавление связей с confidence_score
5. Аудит — логирование всех автоматически созданных связей
```

---

## 3. Управление источниками

### 3.1 Типы источников

| Тип | ID | Описание | Примеры |
|-----|----|----------|---------|
| `WEB_SEARCH` | WS | Поисковые системы | Google, Bing, Yandex, DuckDuckGo |
| `LLM_SEARCH` | LS | LLM-поисковые системы | Perplexity, You.com, ChatGPT Search, Gemini |
| `SCIENTIFIC` | SC | Научные публикации | PubMed, Google Scholar, CrossRef, arXiv, Scopus |
| `RESTAURANT` | RS | Данные ресторанов | Michelin Guide, TripAdvisor, Yelp, меню ресторанов |
| `NUTRITION_DB` | ND | Базы нутриентов | USDA FoodData Central, OpenFoodFacts, Роспотребнадзор |
| `RECIPE_SITE` | RC | Кулинарные сайты | AllRecipes, Bon Appetit, Eda.ru, 1000.menu |
| `WIKI` | WK | Вики-ресурсы | Wikipedia, Wikidata, Fandom |
| `GOV_DB` | GD | Государственные базы | FDA, EFSA, Роспотребнадзор |
| `BOOK` | BK | Книги и справочники | Larousse Gastronomique, On Food and Cooking |
| `EXPERT` | EX | Экспертные мнения | Интервью, блоги шеф-поваров, нутрициологов |
| `USER` | US | Пользовательский ввод | Ручное добавление, верификация |

### 3.2 Модель источника

```
Source:
  id: UUID
  type: Enum (см. выше)
  name: String
  url: String
  credibility_score: Float (0-1, доверие к источнику)
  last_crawled_at: DateTime
  crawl_frequency: Enum (hourly, daily, weekly, monthly, on_demand)
  api_config: JSON (настройки API если есть)
  auth_config: JSON (авторизация)
  rate_limit: Int (запросов в минуту)
  status: Enum (active, paused, error, deprecated)
  metadata: JSON
```

### 3.3 Модель собранного фрагмента данных

```
DataFragment:
  id: UUID
  source_id: UUID
  raw_content: Text (сырые данные)
  extracted_entities: Array<EntityRef>
  entity_type: Enum (product, dish, cuisine, practice, publication)
  extraction_method: Enum (llm_parse, structured_api, manual, regex)
  language: String
  confidence: Float (0-1)
  extracted_at: DateTime
  checksum: String (для дедупликации)
  metadata: JSON
```

### 3.4 Пайплайн сбора данных

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  DISCOVERY  │────▶│  CRAWLING   │────▶│  EXTRACTION │────▶│ VALIDATION  │
│             │     │             │     │             │     │             │
│ • Query     │     │ • HTTP/API  │     │ • LLM parse │     │ • Cross-ref │
│   generation│     │ • Rate      │     │ • Schema    │     │   check     │
│ • Source    │     │   limiting  │     │   mapping   │     │ • Score     │
│   selection │     │ • Retry     │     │ • Named     │     │   calc      │
│ • Priority  │     │   logic     │     │   entity    │     │ • Conflict  │
│   queue     │     │ • Cache     │     │   recogn.   │     │   resolve   │
└─────────────┘     └─────────────┘     └─────────────┘     └──────┬──────┘
                                                                   │
┌─────────────┐     ┌─────────────┐     ┌─────────────┐           │
│  MONITOR    │◀────│  STORAGE    │◀────│  DEDUPLICATION│◀─────────┘
│             │     │             │     │             │
│ • Quality   │     │ • Entity    │     │ • Fuzzy     │
│   metrics   │     │   store     │     │   match     │
│ • Freshness │     │ • Graph     │     │ • Semantic  │
│ • Coverage  │     │   store     │     │   similarity│
│ • Alerts    │     │ • Version   │     │ • Merge     │
│             │     │   history   │     │   rules     │
└─────────────┘     └─────────────┘     └─────────────┘
```

### 3.5 Разрешение конфликтов

При расхождении данных из разных источников:

```
ConflictResolution:
  strategy: Enum
    - SOURCE_PRIORITY    — доверять источнику с высшим credibility_score
    - MAJORITY_VOTE      — выбирать значение, подтверждённое большинством
    - MOST_RECENT        — использовать самые свежие данные
    - WEIGHTED_AVERAGE   — для числовых значений
    - LLM_JUDGE          — LLM разрешает конфликт на основе контекста

  conflict_log:
    entity_id: UUID
    field: String
    values: Array<{source_id, value, confidence}>
    resolution: String
    resolved_by: Enum (auto, manual)
    resolved_at: DateTime
```

### 3.6 Расписание и мониторинг

```
CrawlSchedule:
  source_id: UUID
  frequency: Enum (hourly, daily, weekly, monthly)
  next_run: DateTime
  last_run: DateTime
  last_status: Enum (success, partial, failed, skipped)
  error_count: Int
  items_collected: Int
  items_updated: Int
  avg_confidence: Float

QualityMetrics:
  total_entities: Int
  verified_entities: Int
  avg_confidence: Float
  sources_active: Int
  conflicts_unresolved: Int
  coverage_by_category: Map<Category, Float>
  freshness_score: Float
```

---

## 4. RAG (Retrieval-Augmented Generation)

### 4.1 Архитектура RAG

```
┌──────────────────────────────────────────────────────────────┐
│                        QUERY LAYER                           │
│  Пользовательский запрос / Системный триггер                 │
└──────────────────────────┬───────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────┐
│                    QUERY PROCESSOR                           │
│  • Переформулирование запроса                                │
│  • Извлечение ключевых сущностей                             │
│  • Определение типа запроса (factual, comparative, recipe)  │
│  • Генерация поисковых подзапросов                           │
└──────────────────────────┬───────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────┐
│                    RETRIEVAL LAYER                           │
│                                                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │
│  │  VECTOR DB  │  │  GRAPH DB   │  │ FULL-TEXT   │          │
│  │             │  │             │  │  SEARCH     │          │
│  │ • Embeddings│  │ • Relations │  │ • BM25      │          │
│ │ сущностей   │  │ • Paths     │  │ • Fuzzy     │          │
│ │ • Chunked   │  │ • Clusters  │  │ • Regex     │          │
│ │   documents │  │             │  │             │          │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘          │
│         │                │                │                  │
│         └────────────────┼────────────────┘                  │
│                          │                                   │
│              ┌───────────▼───────────┐                       │
│              │    RERANKING          │                       │
│              │  • Cross-encoder      │                       │
│              │  • Relevance score    │                       │
│              │  • Diversity filter   │                       │
│              │  • Source credibility │                       │
│              └───────────┬───────────┘                       │
└──────────────────────────┼───────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────┐
│                   CONTEXT BUILDER                            │
│  • Сбор релевантных фрагментов                               │
│  • Формирование структурированного контекста                 │
│  • Добавление метаданных источников                          │
│  • Контроль размера (token budget)                           │
│  • Приоритизация: verified > draft                           │
└──────────────────────────┬───────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────┐
│                  GENERATION LAYER                            │
│  • LLM с обогащённым контекстом                              │
│  • Генерация ответа с цитированием источников                │
│  • Фактчекинг против базы знаний                             │
│  • Форматирование вывода                                     │
└──────────────────────────┬───────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────┐
│                   RESPONSE LAYER                             │
│  • Ответ + источники                                         │
│  • Confidence score                                          │
│  • Предложения для уточнения                                 │
│  • Кэширование ответа                                        │
└──────────────────────────────────────────────────────────────┘
```

### 4.2 Векторное хранилище

#### Стратегия чанкования

```
ChunkingStrategy:
  product:
    method: semantic_by_field
    fields: [name, description, nutrition, health_benefits]
    max_tokens: 512
    overlap: 50

  dish:
    method: structured
    sections: [description, ingredients, instructions, history]
    max_tokens: 1024
    overlap: 100

  practice:
    method: semantic
    max_tokens: 768
    overlap: 75

  publication:
    method: academic
    sections: [abstract, findings, methodology]
    max_tokens: 1500
    overlap: 100

  cuisine:
    method: thematic
    sections: [description, key_ingredients, techniques, history]
    max_tokens: 1024
    overlap: 100
```

#### Embedding-модели

```
EmbeddingConfig:
  primary_model: text-embedding-3-large (или аналог)
  dimensions: 3072
  language_support: multilingual
  fallback_model: text-embedding-3-small

  metadata_embedded:
    - entity_type
    - category
    - confidence_score
    - source_credibility
    - language
```

### 4.3 Графовое хранилище

```
GraphSchema:
  nodes:
    Product, Dish, Cuisine, Restaurant, Practice, Publication, Condition

  edges:
    BELONGS_TO_CUISINE, MADE_FROM, KEY_INGREDIENT_OF,
    SIGNATURE_DISH_OF, SERVES_CUISINE, RELATED_TO_PRACTICE,
    SUPPORTED_BY, SIMILAR_TO, SUBSTITUTE_FOR, DERIVED_FROM,
    PAIRS_WITH, INFLUENCED_BY, CONTRAINDICATED_FOR, BENEFICIAL_FOR

  indexes:
    - entity_type
    - category
    - cuisine_region
    - allergen

  queries:
    find_related(entity_id, depth, relation_types)
    find_path(entity_a, entity_b, max_depth)
    find_cluster(seed_entity, relation_types, max_nodes)
    find_by_pattern(node_type, edge_pattern, constraints)
```

### 4.4 Стратегии поиска

| Стратегия | Когда применяется | Описание |
|-----------|-------------------|----------|
| `DENSE_ONLY` | Семантический поиск | Только векторный поиск по embedding |
| `SPARSE_ONLY` | Точное совпадение | Только полнотекстовый поиск (BM25) |
| `HYBRID` | По умолчанию | Комбинация dense + sparse с reranking |
| `GRAPH_TRAVERSAL` | Связанные сущности | Обход графа от seed-сущности |
| `MULTI_HOP` | Сложные запросы | Цепочка retrievals с уточнением |
| `HYDE` | Абстрактные запросы | Hypothetical Document Embeddings |

### 4.5 Reranking

```
RerankerConfig:
  model: cross-encoder-multilingual (или аналог)
  top_k_before_rerank: 50
  top_k_after_rerank: 10

  scoring:
    relevance: 0.40       # релевантность запросу
    credibility: 0.25     # доверие к источнику
    freshness: 0.10       # актуальность
    verification: 0.15    # verifed > draft
    diversity: 0.10       # покрытие разных аспектов
```

### 4.6 Контекстное окно

```
ContextBuilder:
  max_tokens: 8000 (настраивается)

  structure:
    system_context: 500 tokens    # системные инструкции
    entity_context: 3000 tokens   # данные о сущностях
    relation_context: 1500 tokens # связи и граф
    source_context: 1500 tokens   # источники и цитаты
    practice_context: 1000 tokens # практики применения
    reserved_answer: remaining    # пространство для генерации

  priority_rules:
    1. Verified entities first
    2. High-confidence sources
    3. Recent data over old
    4. Primary sources over secondary
    5. Diverse perspectives
```

### 4.7 Кэширование RAG

```
RAGCache:
  key: hash(query + filters + top_k)
  value: {context_chunks, response, metadata}
  ttl: 3600 (1 час, настраивается по типу запроса)
  invalidation:
    - on_entity_update(entity_id)
    - on_source_update(source_id)
    - ttl_expired
    - manual_clear
```

---

## 5. Генерация промптов

### 5.1 Система шаблонов промптов

```
PromptTemplate:
  id: UUID
  name: String
  purpose: Enum (extraction, enrichment, validation, generation, comparison)
  target_entity: Enum (product, dish, cuisine, practice, publication)
  version: Int
  template: String (с плейсхолдерами)
  variables: Array<PromptVariable>
  model_config: ModelConfig
  examples: Array<Example>
  output_schema: JSON Schema
  created_at: DateTime
  updated_at: DateTime
```

### 5.2 Категории промптов

#### 5.2.1 Извлечение сущностей (Extraction)

```
PROMPT: extract_product_from_text

SYSTEM:
Ты — эксперт по анализу пищевых данных. Извлеки информацию о продукте
из текста и верни строго в формате JSON по схеме.

USER:
Извлеки данные о продукте из следующего текста:

{text}

Верни результат в формате JSON:
{output_schema}

LANG: {language}
```

**Переменные:**
- `text` — исходный текст
- `language` — язык текста
- `output_schema` — JSON Schema результата

#### 5.2.2 Обогащение сущностей (Enrichment)

```
PROMPT: enrich_product_data

SYSTEM:
Ты — эксперт по нутрициологии и пищевым продуктам. Дополни информацию
о продукте, используя свои знания. Указывай только проверенные данные.
Если данные неизвестны — используй null.

USER:
Обогати данные о продукте:

{existing_data}

Добавь следующую информацию:
- nutrition_per_100g (макро- и микронутриенты)
- glycemic_index
- health_benefits (список)
- contraindications (список)
- culinary_uses (список)
- storage_recommendations
- seasonal_availability

Для каждого поля укажи confidence (0-1) и источник (если известен).

Формат: {output_schema}
```

#### 5.2.3 Валидация данных (Validation)

```
PROMPT: validate_entity_data

SYSTEM:
Ты — эксперт по валидации пищевых данных. Проверь достоверность
предоставленной информации и укажи несоответствия.

USER:
Проверь достоверность данных:

{entity_data}

Критерии проверки:
1. Нутриенты — соответствуют ли USDA/FDA нормам
2. Калорийность — соответствует ли формуле (4*protein + 4*carbs + 9*fat)
3. Гликемический индекс — в допустимом диапазоне (0-100)
4. Аллергены — полнота списка
5. Научная обоснованность health_benefits

Для каждого поля верни:
- is_valid: boolean
- issues: array of strings
- suggested_correction: string | null
- confidence: float (0-1)
```

#### 5.2.4 Генерация описаний (Generation)

```
PROMPT: generate_dish_description

SYSTEM:
Ты — кулинарный писатель и эксперт по кухням мира. Создай увлекательное,
информативное описание блюда, включающее историю, технику приготовления
и культурный контекст.

USER:
Создай описание блюда:

Название: {dish_name}
Кухня: {cuisine_name}
Ключевые ингредиенты: {ingredients}
Техника приготовления: {cooking_method}

Требования:
- Длина: {target_length} слов
- Стиль: {tone} (научный, популярный, кулинарный)
- Язык: {language}
- Включи: историю, описание вкуса, культурный контекст
- Укажи: типичные вариации
- Избегай: субъективных оценок без оснований
```

#### 5.2.5 Сравнительный анализ (Comparison)

```
PROMPT: compare_products

SYSTEM:
Ты — нутрициолог. Проведи сравнительный анализ продуктов.

USER:
Сравни продукты:

{product_list}

Аспекты сравнения:
1. Нутриентный профиль (макро, микро)
2. Калорийная плотность
3. Гликемический индекс
4. Биодоступность нутриентов
5. Кулинарная универсальность
6. Доступность и сезонность
7. Потенциальные аллергены

Формат вывода:
- Сравнительная таблица
- Ключевые различия
- Рекомендации по применению
- Научно подтверждённые факты
```

#### 5.2.6 Генерация поисковых запросов (Query Generation)

```
PROMPT: generate_search_queries

SYSTEM:
Ты — эксперт по поиску информации. Сгенерируй оптимальные поисковые
запросы для сбора данных о сущности из различных источников.

USER:
Сущность для исследования:
{entity_type}: {entity_data}

Цель: {research_goal}

Сгенерируй запросы для каждого типа источников:
1. Научные публикации (PubMed, Google Scholar) — 3 запроса
2. Базы нутриентов (USDA, OpenFoodFacts) — 2 запроса
3. Кулинарные ресурсы — 3 запроса
4. Общие поисковые системы — 3 запроса

Для каждого запроса укажи:
- query: текст запроса
- source_type: тип источника
- language: язык запроса
- expected_data: какие данные ожидаем найти
- priority: high/medium/low
```

#### 5.2.7 Вывод связей (Relation Inference)

```
PROMPT: infer_relations

SYSTEM:
Ты — эксперт по пищевым связям. Определи возможные связи между сущностями.

USER:
Новая сущность:
{new_entity}

Существующие сущности в базе:
{candidate_entities}

Определи:
1. Какие связи существуют между новой и существующими сущностями
2. Тип каждой связи
3. Силу связи (0-1)
4. Обоснование
5. Рекомендуемые источники для верификации

Формат: {output_schema}
```

### 5.3 Конфигурация моделей

```
ModelConfig:
  extraction:
    model: gpt-4o-mini (или аналог)
    temperature: 0.1
    max_tokens: 2048
    response_format: json_schema

  enrichment:
    model: gpt-4o (или аналог)
    temperature: 0.2
    max_tokens: 4096
    response_format: json_schema

  validation:
    model: gpt-4o-mini
    temperature: 0.0
    max_tokens: 2048
    response_format: json_schema

  generation:
    model: gpt-4o
    temperature: 0.7
    max_tokens: 4096
    response_format: text

  comparison:
    model: gpt-4o
    temperature: 0.3
    max_tokens: 4096
    response_format: json_schema

  query_generation:
    model: gpt-4o-mini
    temperature: 0.5
    max_tokens: 1024
    response_format: json_schema
```

### 5.4 Цепочки промптов (Prompt Chains)

#### Chain: Полный цикл добавления продукта

```
ADD_PRODUCT_CHAIN:
  1. generate_search_queries
     ↓ (запросы)
  2. [external: fetch from sources]
     ↓ (raw data)
  3. extract_product_from_text (×N источников)
     ↓ (extracted entities)
  4. validate_entity_data (×N результатов)
     ↓ (validation reports)
  5. resolve_conflicts
     ↓ (merged entity)
  6. enrich_product_data
     ↓ (enriched entity)
  7. infer_relations
     ↓ (relations)
  8. [store entity + relations]
```

#### Chain: Обогащение блюда

```
ENRICH_DISH_CHAIN:
  1. generate_search_queries (для блюда)
     ↓
  2. [external: fetch]
     ↓
  3. extract_dish_from_text
     ↓
  4. validate_dish_data
     ↓
  5. generate_dish_description
     ↓
  6. infer_relations (с кухней, продуктами, ресторанами)
     ↓
  7. [store]
```

#### Chain: RAG-ответ на вопрос

```
RAG_ANSWER_CHAIN:
  1. classify_query
     ↓
  2. generate_search_queries (для RAG retrieval)
     ↓
  3. retrieve (vector + graph + fulltext)
     ↓
  4. rerank
     ↓
  5. build_context
     ↓
  6. generate_answer (с контекстом)
     ↓
  7. fact_check
     ↓
  8. format_response
```

### 5.5 Управление версиями промптов

```
PromptVersioning:
  prompt_id: UUID
  version: Int
  template: String
  changelog: String
  performance_metrics:
    avg_response_quality: Float
    avg_token_usage: Int
    avg_latency_ms: Int
    error_rate: Float
    json_parse_success_rate: Float
  a_b_test_results: Array<{
    compared_with_version: Int
    metric: String
    improvement: Float
    sample_size: Int
  }>
  is_active: Boolean
  deprecated_at: DateTime | null
```

### 5.6 Few-shot примеры

Каждый промпт поддерживает набор примеров:

```
PromptExample:
  prompt_template_id: UUID
  input: JSON
  expected_output: JSON
  quality_score: Float (0-1)
  source: Enum (human_curated, llm_generated, production_mined)
  tags: Array<String>
```

Примеры используются:
- В самом промпте (in-context learning)
- Для оценки качества ответов
- Для A/B тестирования версий промптов
- Для fine-tuning (при наличии достаточного объёма)

---

## 6. Схема базы данных

### 6.1 Основные таблицы

```sql
-- Сущности
CREATE TABLE entities (
    id UUID PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    data JSONB NOT NULL,
    confidence_score FLOAT DEFAULT 0.5,
    status VARCHAR(20) DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Версии сущностей
CREATE TABLE entity_versions (
    id UUID PRIMARY KEY,
    entity_id UUID REFERENCES entities(id),
    version INT NOT NULL,
    data JSONB NOT NULL,
    changed_by VARCHAR(100),
    changed_at TIMESTAMP DEFAULT NOW(),
    change_type VARCHAR(20),
    diff JSONB
);

-- Источники
CREATE TABLE sources (
    id UUID PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    name VARCHAR(200) NOT NULL,
    url TEXT,
    credibility_score FLOAT DEFAULT 0.5,
    crawl_frequency VARCHAR(20) DEFAULT 'weekly',
    api_config JSONB,
    rate_limit INT DEFAULT 60,
    status VARCHAR(20) DEFAULT 'active',
    last_crawled_at TIMESTAMP,
    metadata JSONB
);

-- Фрагменты данных
CREATE TABLE data_fragments (
    id UUID PRIMARY KEY,
    source_id UUID REFERENCES sources(id),
    raw_content TEXT,
    extracted_entities JSONB,
    entity_type VARCHAR(50),
    extraction_method VARCHAR(50),
    language VARCHAR(10),
    confidence FLOAT,
    extracted_at TIMESTAMP DEFAULT NOW(),
    checksum VARCHAR(64),
    metadata JSONB
);

-- Связи
CREATE TABLE relationships (
    id UUID PRIMARY KEY,
    source_id UUID NOT NULL,
    source_type VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    target_type VARCHAR(50) NOT NULL,
    relation_type VARCHAR(100) NOT NULL,
    weight FLOAT DEFAULT 1.0,
    evidence_sources JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Научные публикации
CREATE TABLE publications (
    id UUID PRIMARY KEY,
    title TEXT NOT NULL,
    authors JSONB,
    doi VARCHAR(100),
    journal VARCHAR(200),
    year INT,
    abstract TEXT,
    url TEXT,
    key_findings JSONB,
    evidence_level VARCHAR(20),
    extracted_at TIMESTAMP DEFAULT NOW()
);

-- Промпты
CREATE TABLE prompt_templates (
    id UUID PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    purpose VARCHAR(50) NOT NULL,
    target_entity VARCHAR(50),
    version INT DEFAULT 1,
    template TEXT NOT NULL,
    variables JSONB,
    model_config JSONB,
    output_schema JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Примеры для промптов
CREATE TABLE prompt_examples (
    id UUID PRIMARY KEY,
    prompt_template_id UUID REFERENCES prompt_templates(id),
    input JSONB NOT NULL,
    expected_output JSONB NOT NULL,
    quality_score FLOAT,
    source VARCHAR(50),
    tags JSONB
);

-- Логи конфликтов
CREATE TABLE conflict_logs (
    id UUID PRIMARY KEY,
    entity_id UUID REFERENCES entities(id),
    field VARCHAR(100) NOT NULL,
    values JSONB NOT NULL,
    resolution TEXT,
    resolved_by VARCHAR(20),
    resolved_at TIMESTAMP DEFAULT NOW()
);

-- Расписания обхода
CREATE TABLE crawl_schedules (
    id UUID PRIMARY KEY,
    source_id UUID REFERENCES sources(id),
    frequency VARCHAR(20) NOT NULL,
    next_run TIMESTAMP,
    last_run TIMESTAMP,
    last_status VARCHAR(20),
    error_count INT DEFAULT 0,
    items_collected INT DEFAULT 0,
    items_updated INT DEFAULT 0
);

-- Кэш RAG
CREATE TABLE rag_cache (
    key VARCHAR(64) PRIMARY KEY,
    context_chunks JSONB,
    response TEXT,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP
);

-- Метрики качества
CREATE TABLE quality_metrics (
    id UUID PRIMARY KEY,
    measured_at TIMESTAMP DEFAULT NOW(),
    total_entities INT,
    verified_entities INT,
    avg_confidence FLOAT,
    sources_active INT,
    conflicts_unresolved INT,
    coverage_by_category JSONB,
    freshness_score FLOAT
);
```

### 6.2 Индексы

```sql
-- Быстрый поиск сущностей
CREATE INDEX idx_entities_type ON entities(type);
CREATE INDEX idx_entities_status ON entities(status);
CREATE INDEX idx_entities_confidence ON entities(confidence_score);
CREATE INDEX idx_entities_type_status ON entities(type, status);

-- GIN для JSONB-поиска
CREATE INDEX idx_entities_data_gin ON entities USING GIN(data);

-- Связи
CREATE INDEX idx_relationships_source ON relationships(source_id, source_type);
CREATE INDEX idx_relationships_target ON relationships(target_id, target_type);
CREATE INDEX idx_relationships_type ON relationships(relation_type);

-- Фрагменты
CREATE INDEX idx_fragments_source ON data_fragments(source_id);
CREATE INDEX idx_fragments_checksum ON data_fragments(checksum);
CREATE INDEX idx_fragments_entity_type ON data_fragments(entity_type);

-- Публикации
CREATE INDEX idx_publications_doi ON publications(doi);
CREATE INDEX idx_publications_year ON publications(year);

-- Промпты
CREATE INDEX idx_prompts_purpose ON prompt_templates(purpose, is_active);

-- Кэш
CREATE INDEX idx_rag_cache_expires ON rag_cache(expires_at);
```

---

## 7. API

### 7.1 Entity Endpoints

```
POST   /api/entities              — создать сущность
GET    /api/entities              — список с фильтрацией
GET    /api/entities/{id}         — получить сущность
PUT    /api/entities/{id}         — обновить сущность
DELETE /api/entities/{id}         — мягкое удаление
POST   /api/entities/bulk         — массовое создание
GET    /api/entities/{id}/versions — история версий
POST   /api/entities/{id}/verify  — верификация
POST   /api/entities/{id}/merge   — объединение с дубликатом
```

### 7.2 Relationship Endpoints

```
POST   /api/relationships              — создать связь
GET    /api/relationships              — список связей
DELETE /api/relationships/{id}         — удалить связь
GET    /api/entities/{id}/relations    — все связи сущности
GET    /api/entities/{id}/path/{target_id} — путь между сущностями
GET    /api/entities/{id}/cluster      — кластер сущности
POST   /api/relationships/infer        — авто-вывод связей
```

### 7.3 Source Endpoints

```
POST   /api/sources              — добавить источник
GET    /api/sources              — список источников
PUT    /api/sources/{id}         — обновить источник
DELETE /api/sources/{id}         — удалить источник
POST   /api/sources/{id}/crawl   — запустить обход
GET    /api/sources/{id}/stats   — статистика источника
GET    /api/sources/health       — здоровье всех источников
```

### 7.4 RAG Endpoints

```
POST   /api/rag/query            — RAG-запрос
GET    /api/rag/query/{id}       — результат запроса
POST   /api/rag/classify         — классификация запроса
POST   /api/rag/retrieve         — только retrieval (без генерации)
DELETE /api/rag/cache            — очистить кэш
GET    /api/rag/stats             — статистика RAG
```

### 7.5 Prompt Endpoints

```
POST   /api/prompts              — создать шаблон
GET    /api/prompts              — список шаблонов
GET    /api/prompts/{id}         — получить шаблон
PUT    /api/prompts/{id}         — обновить шаблон
POST   /api/prompts/{id}/execute — выполнить промпт
GET    /api/prompts/{id}/versions — версии шаблона
POST   /api/prompts/{id}/examples — добавить пример
GET    /api/prompts/{id}/metrics  — метрики качества
```

---

## 8. Интеграции

### 8.1 Поисковые системы

```
WebSearchProvider:
  type: Enum (google, bing, yandex, duckduckgo)
  api_key: String
  rate_limit: Int/min
  result_format: {title, url, snippet, date}
  max_results: Int
  language: String
  country: String
```

### 8.2 LLM-поисковые системы

```
LLMSearchProvider:
  type: Enum (perplexity, you_com, chatgpt_search, gemini)
  api_key: String
  model: String
  rate_limit: Int/min
  search_depth: Enum (basic, advanced)
  return_sources: Boolean
```

### 8.3 Научные базы

```
ScientificProvider:
  type: Enum (pubmed, crossref, semantic_scholar, google_scholar)
  api_key: String | null
  rate_limit: Int/min
  fields: Array<String> (abstract, authors, doi, citations)
  max_results: Int
```

### 8.4 Базы нутриентов

```
NutritionProvider:
  type: Enum (usda, openfoodfacts, rospotrebnadzor)
  api_key: String | null
  rate_limit: Int/min
  data_fields: Array<String>
  language: String
```

---

## 9. Безопасность

```
SecurityConfig:
  api_keys:
    - encrypted storage
    - rotation policy (90 days)
    - per-provider scoping

  rate_limiting:
    - per-source limits
    - global fallback
    - exponential backoff

  data_privacy:
    - PII detection in crawled content
    - GDPR compliance for user data
    - source attribution required

  audit_log:
    - all CRUD operations
    - prompt executions
    - source crawls
    - conflict resolutions
```

---

## 10. Метрики и мониторинг

### 10.1 Метрики данных

| Метрика | Описание | Целевое значение |
|---------|----------|-------------------|
| Entity Coverage | % категорий с данными | > 80% |
| Verification Rate | % верифицированных сущностей | > 70% |
| Avg Confidence | Средняя достоверность | > 0.75 |
| Data Freshness | Средний возраст данных | < 90 дней |
| Conflict Rate | % сущностей с конфликтами | < 5% |
| Relation Density | Среднее число связей на сущность | > 3 |

### 10.2 Метрики RAG

| Метрика | Описание | Целевое значение |
|---------|----------|-------------------|
| Retrieval Precision | Точность retrieval | > 0.85 |
| Context Relevance | Релевантность контекста | > 0.80 |
| Answer Accuracy | Точность ответов (eval) | > 0.90 |
| Cache Hit Rate | % попаданий в кэш | > 30% |
| Avg Latency | Среднее время ответа | < 3000ms |
| Token Efficiency | Полезные токены / всего | > 0.60 |

### 10.3 Метрики промптов

| Метрика | Описание | Целевое значение |
|---------|----------|-------------------|
| JSON Parse Success | % успешных парсингов | > 95% |
| Schema Compliance | % соответствия схеме | > 90% |
| Avg Token Usage | Среднее потребление токенов | минимизировать |
| Error Rate | % ошибок выполнения | < 2% |

---

## 11. Roadmap

### Фаза 1: Базовая инфраструктура

- [ ] Схема БД и миграции
- [ ] CRUD для сущностей
- [ ] Базовые источники (USDA, OpenFoodFacts)
- [ ] Простой полнотекстовый поиск

### Фаза 2: Сбор данных

- [ ] Интеграция поисковых систем
- [ ] Интеграция LLM-поиска
- [ ] Парсинг научных публикаций
- [ ] Система фрагментов и дедупликация

### Фаза 3: Связи и граф

- [ ] Графовое хранилище
- [ ] Ручное управление связями
- [ ] Автоматический вывод связей
- [ ] Визуализация графа

### Фаза 4: RAG

- [ ] Векторное хранилище
- [ ] Стратегии чанкования
- [ ] Reranking
- [ ] RAG-пайплайн

### Фаза 5: Промпты

- [ ] Система шаблонов
- [ ] Версионирование промптов
- [ ] Prompt chains
- [ ] A/B тестирование

### Фаза 6: Качество и масштабирование

- [ ] Система валидации
- [ ] Разрешение конфликтов
- [ ] Мониторинг и алерты
- [ ] Масштабирование пайплайна
