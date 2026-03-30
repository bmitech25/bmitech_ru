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
    print(f"✅ База данных инициализирована: {DB_PATH}")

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
        print(f"⚠️ Папка {content_dir} не найдена")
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
                print(f"✅ Импортирован: {block_id}")
        except Exception as e:
            print(f"⚠️ Ошибка импорта {json_file}: {e}")

if __name__ == "__main__":
    init_db()
