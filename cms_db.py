import sqlite3
import json
from pathlib import Path
from datetime import datetime

DB_PATH = Path(__file__).parent / "cms.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS blocks (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            page TEXT NOT NULL DEFAULT 'home',
            file TEXT NOT NULL,
            order_num INTEGER DEFAULT 0,
            status TEXT DEFAULT 'published',
            data TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    conn.commit()
    conn.close()
    print(f"[OK] База данных инициализирована: {DB_PATH}")

def get_all_blocks(page=None):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    if page:
        cursor.execute("SELECT * FROM blocks WHERE page = ? ORDER BY order_num", (page,))
    else:
        cursor.execute("SELECT * FROM blocks ORDER BY order_num")
    
    rows = cursor.fetchall()
    conn.close()
    
    return [dict(row) for row in rows]

def get_block(block_id):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM blocks WHERE id = ?", (block_id,))
    row = cursor.fetchone()
    conn.close()
    
    return dict(row) if row else None

def save_block(block_id, data):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    title = data.get('section', {}).get('title', block_id)
    page = data.get('section', {}).get('page', 'home')
    file_name = data.get('section', {}).get('file', f"{page}/{block_id}.json")
    order_num = data.get('section', {}).get('order', 0)
    status = data.get('section', {}).get('status', 'published')
    
    cursor.execute("""
        INSERT OR REPLACE INTO blocks (id, title, page, file, order_num, status, data, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (block_id, title, page, file_name, order_num, status, json.dumps(data, ensure_ascii=False), datetime.now().isoformat()))
    
    conn.commit()
    conn.close()
    return True

def delete_block(block_id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM blocks WHERE id = ?", (block_id,))
    conn.commit()
    conn.close()
    return True

def export_to_static(output_dir):
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)
    
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM blocks ORDER BY page, order_num")
    blocks = cursor.fetchall()
    conn.close()
    
    exported = []
    for block in blocks:
        data = json.loads(block['data'])
        
        if block['status'] == 'published':
            file_path = output_path / block['file']
            file_path.parent.mkdir(parents=True, exist_ok=True)
            
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            
            exported.append(str(file_path))
    
    return exported

def import_from_content(content_dir):
    content_path = Path(content_dir)
    if not content_path.exists():
        print(f"[WARN] Папка {content_dir} не найдена")
        return
    
    for json_file in content_path.rglob("*.json"):
        try:
            with open(json_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            block_id = data.get('section', {}).get('id')
            if block_id:
                page = json_file.parent.name
                data['section']['page'] = page
                save_block(block_id, data)
                print(f"[OK] Импортирован: {block_id}")
        except Exception as e:
            print(f"[WARN] Ошибка импорта {json_file}: {e}")

def init_food_module():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS prompt_templates (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            purpose TEXT NOT NULL,
            target_entity TEXT,
            version INTEGER DEFAULT 1,
            template TEXT NOT NULL,
            variables TEXT,
            model_config TEXT,
            output_schema TEXT,
            is_active INTEGER DEFAULT 1,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS prompt_examples (
            id TEXT PRIMARY KEY,
            prompt_template_id TEXT REFERENCES prompt_templates(id),
            input TEXT NOT NULL,
            expected_output TEXT NOT NULL,
            quality_score REAL,
            source TEXT,
            tags TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS sources (
            id TEXT PRIMARY KEY,
            type TEXT NOT NULL,
            name TEXT NOT NULL,
            url TEXT,
            credibility_score REAL DEFAULT 0.5,
            crawl_frequency TEXT DEFAULT 'weekly',
            api_config TEXT,
            rate_limit INTEGER DEFAULT 60,
            status TEXT DEFAULT 'active',
            last_crawled_at TEXT,
            metadata TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS crawl_schedules (
            id TEXT PRIMARY KEY,
            source_id TEXT REFERENCES sources(id),
            frequency TEXT NOT NULL,
            next_run TEXT,
            last_run TEXT,
            last_status TEXT,
            error_count INTEGER DEFAULT 0,
            items_collected INTEGER DEFAULT 0,
            items_updated INTEGER DEFAULT 0
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS data_fragments (
            id TEXT PRIMARY KEY,
            source_id TEXT REFERENCES sources(id),
            raw_content TEXT,
            extracted_entities TEXT,
            entity_type TEXT,
            extraction_method TEXT,
            language TEXT,
            confidence REAL,
            extracted_at TEXT DEFAULT CURRENT_TIMESTAMP,
            checksum TEXT,
            metadata TEXT
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS relationships (
            id TEXT PRIMARY KEY,
            source_id TEXT NOT NULL,
            source_type TEXT NOT NULL,
            target_id TEXT NOT NULL,
            target_type TEXT NOT NULL,
            relation_type TEXT NOT NULL,
            weight REAL DEFAULT 1.0,
            evidence_sources TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.commit()
    conn.close()
    print("[OK] Food Data Management tables initialized")

def seed_food_module():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) FROM prompt_templates")
    if cursor.fetchone()[0] > 0:
        conn.close()
        return

    prompts = [
        ("prompt_extract_product", "Извлечение продукта из текста", "extraction", "product", 1,
         "Ты — эксперт по анализу пищевых данных. Извлеки информацию о продукте из текста и верни строго в формате JSON.\n\nТекст:\n{text}\n\nЯзык: {language}\n\nФормат:\n{output_schema}",
         '[{"name":"text","type":"string"},{"name":"language","type":"string"},{"name":"output_schema","type":"object"}]',
         '{"model":"gpt-4o-mini","temperature":0.1,"max_tokens":2048,"response_format":"json_schema"}',
         '{"type":"object","properties":{"name":{"type":"string"},"category":{"type":"string"},"nutrition":{"type":"object"}},"required":["name","category"]}'),
        ("prompt_enrich_product", "Обогащение данных продукта", "enrichment", "product", 1,
         "Ты — эксперт по нутрициологии. Дополни данные о продукте:\n\n{existing_data}\n\nДобавь: nutrition_per_100g, glycemic_index, health_benefits, contraindications, culinary_uses, storage_recommendations.\n\nДля каждого поля укажи confidence (0-1) и источник.",
         '[{"name":"existing_data","type":"object"}]',
         '{"model":"gpt-4o","temperature":0.2,"max_tokens":4096,"response_format":"json_schema"}',
         '{"type":"object","properties":{"nutrition":{"type":"object"},"glycemic_index":{"type":"integer"},"benefits":{"type":"array"}},"required":["nutrition"]}'),
        ("prompt_validate", "Валидация данных", "validation", "product", 1,
         "Ты — эксперт по валидации пищевых данных. Проверь:\n\n{entity_data}\n\nКритерии:\n1. Нутриенты — по USDA/FDA\n2. Калорийность = 4*protein + 4*carbs + 9*fat\n3. ГИ в диапазоне 0-100\n4. Полнота аллергенов\n\nДля каждого поля: is_valid, issues, suggested_correction, confidence.",
         '[{"name":"entity_data","type":"object"}]',
         '{"model":"gpt-4o-mini","temperature":0.0,"max_tokens":2048,"response_format":"json_schema"}',
         '{"type":"object","properties":{"validations":{"type":"array"}},"required":["validations"]}'),
        ("prompt_gen_desc", "Генерация описания блюда", "generation", "dish", 1,
         "Ты — кулинарный писатель. Создай описание блюда:\n\nНазвание: {dish_name}\nКухня: {cuisine_name}\nИнгредиенты: {ingredients}\nТехника: {cooking_method}\n\nДлина: {target_length} слов, стиль: {tone}, язык: {language}.\nВключи: историю, описание вкуса, культурный контекст, вариации.",
         '[{"name":"dish_name","type":"string"},{"name":"cuisine_name","type":"string"},{"name":"ingredients","type":"array"},{"name":"cooking_method","type":"string"},{"name":"target_length","type":"integer"},{"name":"tone","type":"string"},{"name":"language","type":"string"}]',
         '{"model":"gpt-4o","temperature":0.7,"max_tokens":4096,"response_format":"text"}',
         None),
        ("prompt_compare", "Сравнительный анализ продуктов", "comparison", "product", 1,
         "Ты — нутрициолог. Сравни продукты:\n\n{product_list}\n\nАспекты: нутриенты, калорийность, ГИ, биодоступность, универсальность, сезонность, аллергены.\n\nВывод: таблица, ключевые различия, рекомендации, научные факты.",
         '[{"name":"product_list","type":"array"}]',
         '{"model":"gpt-4o","temperature":0.3,"max_tokens":4096,"response_format":"json_schema"}',
         '{"type":"object","properties":{"comparison":{"type":"object"},"recommendations":{"type":"array"}},"required":["comparison"]}'),
        ("prompt_gen_queries", "Генерация поисковых запросов", "extraction", "product", 1,
         "Ты — эксперт по поиску. Сущность: {entity_type}: {entity_data}\n\nЦель: {research_goal}\n\nСгенерируй запросы для:\n1. Научные (PubMed, Scholar) — 3\n2. Базы нутриентов (USDA) — 2\n3. Кулинарные — 3\n4. Общие поисковые — 3\n\nДля каждого: query, source_type, language, expected_data, priority.",
         '[{"name":"entity_type","type":"string"},{"name":"entity_data","type":"object"},{"name":"research_goal","type":"string"}]',
         '{"model":"gpt-4o-mini","temperature":0.5,"max_tokens":1024,"response_format":"json_schema"}',
         '{"type":"object","properties":{"queries":{"type":"array"}},"required":["queries"]}'),
        ("prompt_infer_rel", "Вывод связей", "extraction", "product", 1,
         "Ты — эксперт по пищевым связям.\n\nНовая сущность: {new_entity}\nКандидаты: {candidate_entities}\n\nОпредели связи: тип, сила (0-1), обоснование, источники для верификации.",
         '[{"name":"new_entity","type":"object"},{"name":"candidate_entities","type":"array"}]',
         '{"model":"gpt-4o-mini","temperature":0.2,"max_tokens":2048,"response_format":"json_schema"}',
         '{"type":"object","properties":{"relations":{"type":"array"}},"required":["relations"]}'),
    ]

    for p in prompts:
        cursor.execute("""
            INSERT OR IGNORE INTO prompt_templates
            (id, name, purpose, target_entity, version, template, variables, model_config, output_schema)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, p)

    sources = [
        ("src_usda", "NUTRITION_DB", "USDA FoodData Central", "https://fdc.nal.usda.gov/", 0.95, "daily",
         '{"api_key":"","base_url":"https://api.nal.usda.gov/fdc/v1/"}', 120, "active", None,
         '{"data_fields":["nutrients","serving_size","food_category"],"language":"en"}'),
        ("src_openfoodfacts", "NUTRITION_DB", "OpenFoodFacts", "https://world.openfoodfacts.org/", 0.85, "daily",
         '{"api_key":"","base_url":"https://world.openfoodfacts.org/api/"}', 60, "active", None,
         '{"data_fields":["nutriments","ingredients","categories"],"language":"multi"}'),
        ("src_pubmed", "SCIENTIFIC", "PubMed", "https://pubmed.ncbi.nlm.nih.gov/", 0.95, "weekly",
         '{"api_key":"","base_url":"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/"}', 30, "active", None,
         '{"fields":["abstract","authors","doi","citations"],"max_results":20}'),
        ("src_perplexity", "LLM_SEARCH", "Perplexity AI", "https://www.perplexity.ai/", 0.80, "on_demand",
         '{"api_key":"","model":"sonar-pro"}', 10, "active", None,
         '{"search_depth":"advanced","return_sources":true}'),
        ("src_google", "WEB_SEARCH", "Google Search API", "https://www.google.com/", 0.70, "weekly",
         '{"api_key":"","cx":""}', 100, "active", None,
         '{"max_results":10,"language":"ru","country":"ru"}'),
        ("src_michelin", "RESTAURANT", "Michelin Guide", "https://guide.michelin.com/", 0.90, "monthly",
         '{"api_key":""}', 30, "active", None,
         '{"fields":["stars","dishes","chef","cuisine_type"]}'),
        ("src_scholar_semantic", "SCIENTIFIC", "Semantic Scholar", "https://www.semanticscholar.org/", 0.85, "weekly",
         '{"api_key":"","base_url":"https://api.semanticscholar.org/graph/v1/"}', 100, "active", None,
         '{"fields":["title","abstract","authors","year","citations"],"max_results":20}'),
        ("src_wikipedia", "WIKI", "Wikipedia", "https://en.wikipedia.org/", 0.75, "monthly",
         '{"base_url":"https://en.wikipedia.org/api/rest_v1/"}', 60, "active", None,
         '{"language":"multi","extract_sections":["intro","content"]}'),
    ]

    for s in sources:
        cursor.execute("""
            INSERT OR IGNORE INTO sources
            (id, type, name, url, credibility_score, crawl_frequency, api_config, rate_limit, status, last_crawled_at, metadata)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, s)

    schedules = [
        ("sched_usda", "src_usda", "daily", None, None, None, 0, 0, 0),
        ("sched_off", "src_openfoodfacts", "daily", None, None, None, 0, 0, 0),
        ("sched_pub", "src_pubmed", "weekly", None, None, None, 0, 0, 0),
        ("sched_sem", "src_scholar_semantic", "weekly", None, None, None, 0, 0, 0),
        ("sched_wiki", "src_wikipedia", "monthly", None, None, None, 0, 0, 0),
        ("sched_mich", "src_michelin", "monthly", None, None, None, 0, 0, 0),
    ]

    for sch in schedules:
        cursor.execute("""
            INSERT OR IGNORE INTO crawl_schedules
            (id, source_id, frequency, next_run, last_run, last_status, error_count, items_collected, items_updated)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, sch)

    conn.commit()
    conn.close()
    print("[OK] Food Data Management seed data inserted")

if __name__ == "__main__":
    init_db()
    init_food_module()
    seed_food_module()
