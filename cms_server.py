#!/usr/bin/env python3
import json
import sqlite3
from pathlib import Path
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import shutil
import subprocess
import uuid
from datetime import datetime

PROJECT_DIR = Path(__file__).parent
DB_PATH = PROJECT_DIR / "cms.db"
CONTENT_DIR = PROJECT_DIR / "src" / "content"
WEB_DIR = PROJECT_DIR / "web"
ADMIN_DIR = PROJECT_DIR / "data" / "admin"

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
    from datetime import datetime
    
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

def export_to_static(output_dir):
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)
    
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM blocks ORDER BY page, order_num")
    blocks = cursor.fetchall()
    conn.close()
    
    for block in blocks:
        data = json.loads(block['data'])
        
        if block['status'] == 'published':
            file_path = output_path / block['file']
            file_path.parent.mkdir(parents=True, exist_ok=True)
            
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
    
    print(f"OK: Экспортировано в {output_dir}")

def rows_to_dict(cursor):
    desc = [d[0] for d in cursor.description]
    return [dict(zip(desc, row)) for row in cursor.fetchall()]

# ── Prompt Templates ──

def get_all_prompts():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM prompt_templates ORDER BY created_at DESC")
    rows = rows_to_dict(cursor)
    conn.close()
    for r in rows:
        for k in ('variables', 'model_config', 'output_schema'):
            if r[k]:
                try: r[k] = json.loads(r[k])
                except: pass
    return rows

def get_prompt(prompt_id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM prompt_templates WHERE id = ?", (prompt_id,))
    row = cursor.fetchone()
    conn.close()
    if not row: return None
    d = dict(zip([c[0] for c in cursor.description], row))
    for k in ('variables', 'model_config', 'output_schema'):
        if d.get(k):
            try: d[k] = json.loads(d[k])
            except: pass
    return d

def save_prompt(data):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    pid = data.get('id') or str(uuid.uuid4())
    now = datetime.now().isoformat()
    for k in ('variables', 'model_config', 'output_schema'):
        if isinstance(data.get(k), (dict, list)):
            data[k] = json.dumps(data[k], ensure_ascii=False)
    cursor.execute("""
        INSERT OR REPLACE INTO prompt_templates
        (id, name, purpose, target_entity, version, template, variables, model_config, output_schema, is_active, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (pid, data.get('name',''), data.get('purpose',''), data.get('target_entity'),
          data.get('version',1), data.get('template',''),
          data.get('variables',''), data.get('model_config',''), data.get('output_schema',''),
          1 if data.get('is_active', True) else 0, now))
    conn.commit()
    conn.close()
    return pid

def delete_prompt(prompt_id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM prompt_templates WHERE id = ?", (prompt_id,))
    cursor.execute("DELETE FROM prompt_examples WHERE prompt_template_id = ?", (prompt_id,))
    conn.commit()
    conn.close()

# ── Prompt Examples ──

def get_prompt_examples(prompt_id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM prompt_examples WHERE prompt_template_id = ? ORDER BY created_at", (prompt_id,))
    rows = rows_to_dict(cursor)
    conn.close()
    for r in rows:
        for k in ('input', 'expected_output', 'tags'):
            if r[k]:
                try: r[k] = json.loads(r[k])
                except: pass
    return rows

def save_prompt_example(data):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    eid = data.get('id') or str(uuid.uuid4())
    for k in ('input', 'expected_output', 'tags'):
        if isinstance(data.get(k), (dict, list)):
            data[k] = json.dumps(data[k], ensure_ascii=False)
    cursor.execute("""
        INSERT OR REPLACE INTO prompt_examples
        (id, prompt_template_id, input, expected_output, quality_score, source, tags)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (eid, data['prompt_template_id'], data.get('input',''), data.get('expected_output',''),
          data.get('quality_score'), data.get('source'), data.get('tags','')))
    conn.commit()
    conn.close()
    return eid

def delete_example(example_id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM prompt_examples WHERE id = ?", (example_id,))
    conn.commit()
    conn.close()

# ── Sources ──

def get_all_sources():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT s.*, cs.frequency as schedule_frequency, cs.last_run, cs.last_status, cs.error_count, cs.items_collected, cs.items_updated FROM sources s LEFT JOIN crawl_schedules cs ON s.id = cs.source_id ORDER BY s.created_at DESC")
    rows = rows_to_dict(cursor)
    conn.close()
    for r in rows:
        for k in ('api_config', 'metadata'):
            if r[k]:
                try: r[k] = json.loads(r[k])
                except: pass
    return rows

def get_source(source_id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        SELECT s.*, cs.frequency as schedule_frequency, cs.next_run, cs.last_run, cs.last_status, cs.error_count, cs.items_collected, cs.items_updated
        FROM sources s LEFT JOIN crawl_schedules cs ON s.id = cs.source_id
        WHERE s.id = ?
    """, (source_id,))
    row = cursor.fetchone()
    conn.close()
    if not row: return None
    d = dict(zip([c[0] for c in cursor.description], row))
    for k in ('api_config', 'metadata'):
        if d.get(k):
            try: d[k] = json.loads(d[k])
            except: pass
    return d

def save_source(data):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    sid = data.get('id') or str(uuid.uuid4())
    now = datetime.now().isoformat()
    for k in ('api_config', 'metadata'):
        if isinstance(data.get(k), (dict, list)):
            data[k] = json.dumps(data[k], ensure_ascii=False)
    cursor.execute("""
        INSERT OR REPLACE INTO sources
        (id, type, name, url, credibility_score, crawl_frequency, api_config, rate_limit, status, metadata, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (sid, data.get('type',''), data.get('name',''), data.get('url'),
          data.get('credibility_score', 0.5), data.get('crawl_frequency','weekly'),
          data.get('api_config',''), data.get('rate_limit',60), data.get('status','active'),
          data.get('metadata',''), now))
    if data.get('schedule_frequency'):
        cursor.execute("""
            INSERT OR REPLACE INTO crawl_schedules (id, source_id, frequency, error_count, items_collected, items_updated)
            VALUES (?, ?, ?, 0, 0, 0)
        """, (f"sched_{sid}", sid, data['schedule_frequency']))
    conn.commit()
    conn.close()
    return sid

def delete_source(source_id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM sources WHERE id = ?", (source_id,))
    cursor.execute("DELETE FROM crawl_schedules WHERE source_id = ?", (source_id,))
    conn.commit()
    conn.close()

def trigger_crawl(source_id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    now = datetime.now().isoformat()
    cursor.execute("UPDATE crawl_schedules SET last_run = ?, last_status = 'triggered' WHERE source_id = ?", (now, source_id))
    conn.commit()
    conn.close()

# ── Data Fragments ──

def get_fragments(source_id=None, limit=100):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    if source_id:
        cursor.execute("SELECT * FROM data_fragments WHERE source_id = ? ORDER BY extracted_at DESC LIMIT ?", (source_id, limit))
    else:
        cursor.execute("SELECT * FROM data_fragments ORDER BY extracted_at DESC LIMIT ?", (limit,))
    rows = rows_to_dict(cursor)
    conn.close()
    return rows

# ── Relationships ──

def get_relationships(entity_id=None, entity_type=None, limit=200):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    if entity_id and entity_type:
        cursor.execute("SELECT * FROM relationships WHERE (source_id = ? AND source_type = ?) OR (target_id = ? AND target_type = ?) LIMIT ?",
                      (entity_id, entity_type, entity_id, entity_type, limit))
    else:
        cursor.execute("SELECT * FROM relationships ORDER BY created_at DESC LIMIT ?", (limit,))
    rows = rows_to_dict(cursor)
    conn.close()
    return rows

def save_relationship(data):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    rid = data.get('id') or str(uuid.uuid4())
    if isinstance(data.get('evidence_sources'), (dict, list)):
        data['evidence_sources'] = json.dumps(data['evidence_sources'], ensure_ascii=False)
    cursor.execute("""
        INSERT OR REPLACE INTO relationships
        (id, source_id, source_type, target_id, target_type, relation_type, weight, evidence_sources)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (rid, data['source_id'], data['source_type'], data['target_id'], data['target_type'],
          data['relation_type'], data.get('weight', 1.0), data.get('evidence_sources','')))
    conn.commit()
    conn.close()
    return rid

def delete_relationship(rel_id):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM relationships WHERE id = ?", (rel_id,))
    conn.commit()
    conn.close()

class CMSHandler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        
        # API routes first
        if path == "/admin/api/blocks" or path == "/admin/api/blocks/":
            self.handle_get_blocks()
        elif path.startswith("/admin/api/block/"):
            block_id = path.replace("/admin/api/block/", "")
            self.handle_get_block(block_id)
        elif path == "/admin/api/banners" or path == "/admin/api/banners/":
            self.handle_get_banners()
        elif path == "/admin/api/images" or path == "/admin/api/images/":
            self.handle_get_images()
        elif path == "/admin/api/export" or path == "/admin/api/export/":
            self.handle_export()
        elif path == "/food" or path == "/food/":
            self.serve_file(ADMIN_DIR / "index.html", "text/html")
        elif path.startswith("/food/"):
            file_path = ADMIN_DIR / path.lstrip("/food/")
            self.serve_file(file_path)
        elif path.startswith("/api/food/prompts"):
            self.handle_food_prompts_get(path)
        elif path.startswith("/api/food/sources"):
            self.handle_food_sources_get(path)
        elif path.startswith("/api/food/fragments"):
            self.handle_food_fragments_get(path)
        elif path.startswith("/api/food/relationships"):
            self.handle_food_relationships_get(path)
        elif path == "/admin" or path == "/admin/":
            self.serve_file(WEB_DIR / "admin" / "index.html", "text/html")
        elif path.startswith("/content/"):
            self.serve_content(path)
        elif path.startswith("/admin/"):
            # Serve admin static files
            file_path = WEB_DIR / path.lstrip("/")
            self.serve_file(file_path)
        elif path == "/" or path == "/index.html":
            self.serve_file(WEB_DIR / "index.html", "text/html")
        elif path.startswith("/assets/") or path.startswith("/styles/") or path.startswith("/js/"):
            file_path = WEB_DIR / path.lstrip("/")
            self.serve_file(file_path)
        else:
            file_path = WEB_DIR / path.lstrip("/")
            self.serve_file(file_path)
    
    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        
        print(f"DEBUG POST path: {path}")
        
        if path == "/admin/api/save":
            self.handle_save()
        elif path == "/admin/api/export":
            self.handle_export()
        elif path == "/admin/api/import":
            print("Calling handle_import_from_files...")
            self.handle_import_from_files()
        elif path == "/admin/api/upload":
            self.handle_upload()
        elif path == "/admin/api/deploy":
            self.handle_deploy()
        elif path.startswith("/api/food/prompts"):
            self.handle_food_prompts_post(path)
        elif path.startswith("/api/food/sources"):
            self.handle_food_sources_post(path)
        elif path.startswith("/api/food/examples"):
            self.handle_food_examples_post(path)
        elif path.startswith("/api/food/relationships"):
            self.handle_food_relationships_post(path)
        elif path.startswith("/api/food/crawl"):
            self.handle_food_crawl_post(path)
        else:
            print(f"Unknown POST path: {path}")
            self.send_error(404)
    
    def handle_get_blocks(self):
        try:
            blocks = get_all_blocks()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(blocks, ensure_ascii=False).encode())
        except Exception as e:
            self.send_error(500, str(e))
    
    def handle_get_block(self, block_id):
        try:
            block = get_block(block_id)
            if block:
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                data = json.loads(block['data']) if isinstance(block['data'], str) else block['data']
                self.wfile.write(json.dumps({"id": block_id, "data": data}, ensure_ascii=False).encode())
            else:
                self.send_error(404, "Block not found")
        except Exception as e:
            self.send_error(500, str(e))
    
    def handle_get_banners(self):
        try:
            banners_dir = CONTENT_DIR / "home" / "hero_banners"
            banners = []
            
            if banners_dir.exists():
                for file_path in banners_dir.glob("*.json"):
                    if file_path.name == "manifest.json":
                        continue
                    try:
                        with open(file_path, 'r', encoding='utf-8') as f:
                            data = json.load(f)
                            data['filename'] = file_path.name
                            banners.append(data)
                    except Exception as e:
                        print(f"Error loading banner {file_path}: {e}")
            
            banners.sort(key=lambda x: x.get('order', 999))
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(banners, ensure_ascii=False).encode())
        except Exception as e:
            self.send_error(500, str(e))
    
    def handle_get_images(self):
        """List available images from public/images directory"""
        try:
            images_dir = WEB_DIR / "images"
            images = []
            
            if images_dir.exists():
                for ext in ['*.png', '*.jpg', '*.jpeg', '*.gif', '*.svg', '*.webp']:
                    for file_path in images_dir.rglob(ext):
                        rel_path = '/' + str(file_path.relative_to(WEB_DIR)).replace('\\', '/')
                        images.append(rel_path)
            
            images.sort()
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(images, ensure_ascii=False).encode())
        except Exception as e:
            self.send_error(500, str(e))
    
    def handle_import_from_files(self):
        """Import all JSON files from src/content into database"""
        try:
            blocks_map = {
                'hero.json': 'hero',
                'about.json': 'about',
                'research.json': 'research',
                'services.json': 'services',
                'product.json': 'product',
                'advantages.json': 'advantages',
                'partners.json': 'partners',
                'tariffs.json': 'tariffs',
                'contact.json': 'contact'
            }
            
            imported = []
            for filename, block_id in blocks_map.items():
                file_path = CONTENT_DIR / "home" / filename
                if file_path.exists():
                    with open(file_path, 'r', encoding='utf-8') as f:
                        data = json.load(f)
                    save_block(block_id, data)
                    imported.append(block_id)
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({
                "success": True,
                "imported": imported,
                "message": f"Imported {len(imported)} blocks from files"
            }, ensure_ascii=False).encode())
        except Exception as e:
            self.send_error(500, str(e))
    
    def serve_content(self, path):
        try:
            # path like /content/home/hero.json -> src/content/home/hero.json
            rel_path = path.replace("/content/", "")
            file_path = CONTENT_DIR / rel_path
            
            if file_path.exists() and file_path.suffix == ".json":
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                with open(file_path, 'r', encoding='utf-8') as f:
                    self.wfile.write(f.read().encode())
            else:
                self.send_error(404, f"File not found: {rel_path}")
        except Exception as e:
            self.send_error(500, str(e))
    
    def serve_file(self, file_path, content_type=None):
        if not file_path.exists():
            self.send_error(404)
            return
        
        if content_type is None:
            if file_path.suffix == ".html":
                content_type = "text/html"
            elif file_path.suffix == ".js":
                content_type = "application/javascript"
            elif file_path.suffix == ".css":
                content_type = "text/css"
            elif file_path.suffix == ".json":
                content_type = "application/json"
            elif file_path.suffix == ".png":
                content_type = "image/png"
            elif file_path.suffix == ".svg":
                content_type = "image/svg+xml"
            else:
                content_type = "text/plain"
        
        self.send_response(200)
        self.send_header('Content-Type', f'{content_type}; charset=utf-8')
        self.end_headers()
        
        with open(file_path, 'rb') as f:
            self.wfile.write(f.read())
    
    def handle_save(self):
        try:
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            # Try UTF-8 first, then fall back to latin-1
            try:
                body = json.loads(post_data.decode('utf-8'))
            except UnicodeDecodeError:
                body = json.loads(post_data.decode('latin-1'))
            
            block_id = body.get('id', '')
            data = body.get('data')
            
            if not data:
                self.send_error(400, "Missing data")
                return
            
            # Handle banner save
            if block_id.startswith('banner_'):
                filename = body.get('filename', '')
                if not filename:
                    self.send_error(400, "Filename required for banner")
                    return
                file_path = CONTENT_DIR / "home" / "hero_banners" / filename
            else:
                # Map block_id to file path
                blocks_map = {
                    'hero': 'home/hero.json',
                    'about': 'home/about.json',
                    'research': 'home/research.json',
                    'services': 'home/services.json',
                    'product': 'home/product.json',
                    'advantages': 'home/advantages.json',
                    'partners': 'home/partners.json',
                    'tariffs': 'home/tariffs.json',
                    'contact': 'home/contact.json'
                }
                rel_path = blocks_map.get(block_id)
                if not rel_path:
                    self.send_error(400, f"Unknown block: {block_id}")
                    return
                file_path = CONTENT_DIR / rel_path
            
            file_path.parent.mkdir(parents=True, exist_ok=True)
            
            # Save to file
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            
            # Also update database for blocks
            if not block_id.startswith('banner_'):
                save_block(block_id, data)
            
            print(f"OK: Saved: {file_path}")
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            self.wfile.write(json.dumps({"success": True}, ensure_ascii=False).encode('utf-8'))
            
        except Exception as e:
            import traceback
            traceback.print_exc()
            self.send_error(500, str(e))
    
    def handle_upload(self):
        try:
            content_type = self.headers.get('Content-Type', '')
            if 'multipart/form-data' not in content_type:
                self.send_error(400, "Expected multipart/form-data")
                return
            
            content_length = int(self.headers['Content-Length'])
            boundary = content_type.split('boundary=')[-1]
            
            post_data = self.rfile.read(content_length)
            
            filename = None
            parts = post_data.split(f'--{boundary}'.encode())
            for part in parts:
                if b'Content-Disposition' in part and b'filename=' in part:
                    filename_start = part.find(b'filename="') + 10
                    filename_end = part.find(b'"', filename_start)
                    filename = part[filename_start:filename_end].decode()
                    
                    data_start = part.find(b'\r\n\r\n') + 4
                    data_end = part.rfind(b'\r\n--')
                    file_data = part[data_start:data_end]
                    
                    upload_dir = WEB_DIR / "assets" / "uploads"
                    upload_dir.mkdir(parents=True, exist_ok=True)
                    
                    file_path = upload_dir / filename
                    with open(file_path, 'wb') as f:
                        f.write(file_data)
                    
                    print(f"OK: Uploaded: {file_path}")
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "url": f"/assets/uploads/{filename}"}).encode())
            
        except Exception as e:
            self.send_error(500, str(e))
    
    def handle_deploy(self):
        try:
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            body = json.loads(post_data.decode('utf-8'))
            
            target = body.get('target', 'dev')
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            
            response = {
                "success": True,
                "message": f"Deploy to {target} initiated",
                "url": f"https://{'dev.' if target == 'dev' else ''}bmitech.ru",
                "note": "Use sh devops.sh for actual deploy"
            }
            
            print(f"> Deploy requested to {target}")
            
            self.wfile.write(json.dumps(response).encode())
            
        except Exception as e:
            self.send_error(500, str(e))
    
    def handle_export(self):
        try:
            export_to_static(WEB_DIR / "content")
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "message": "Экспорт завершен"}).encode())
            
        except Exception as e:
            self.send_error(500, str(e))
    
    def handle_import(self):
        try:
            content_path = PROJECT_DIR / "content"
            
            if not content_path.exists():
                self.send_error(404, "Папка content не найдена")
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
                        print(f"OK: Импортирован: {block_id}")
                except Exception as e:
                    print(f"! Ошибка: {e}")
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "message": "Импорт завершен"}).encode())
            
        except Exception as e:
            self.send_error(500, str(e))
    
    def log_message(self, format, *args):
        print(f"{self.address_string()} - {format % args}")

    # ── Food Module: Prompts GET ──
    def handle_food_prompts_get(self, path):
        try:
            if path == "/api/food/prompts" or path == "/api/food/prompts/":
                self.send_json(get_all_prompts())
            elif path.startswith("/api/food/prompts/examples"):
                qs = parse_qs(urlparse(path).query)
                pid = qs.get('prompt_id', [None])[0]
                if pid:
                    self.send_json(get_prompt_examples(pid))
                else:
                    self.send_error(400, "prompt_id required")
            else:
                prompt_id = path.replace("/api/food/prompts/", "").split("?")[0]
                if prompt_id:
                    p = get_prompt(prompt_id)
                    if p: self.send_json(p)
                    else: self.send_error(404, "Prompt not found")
                else:
                    self.send_json(get_all_prompts())
        except Exception as e:
            self.send_error(500, str(e))

    def handle_food_prompts_post(self, path):
        try:
            body = self.read_json_body()
            if path == "/api/food/prompts" or path == "/api/food/prompts/":
                pid = save_prompt(body)
                self.send_json({"success": True, "id": pid})
            elif path.startswith("/api/food/prompts/examples"):
                eid = save_prompt_example(body)
                self.send_json({"success": True, "id": eid})
            elif path.startswith("/api/food/prompts/delete"):
                delete_prompt(body.get('id', ''))
                self.send_json({"success": True})
            elif path.startswith("/api/food/prompts/examples/delete"):
                delete_example(body.get('id', ''))
                self.send_json({"success": True})
            else:
                self.send_error(404)
        except Exception as e:
            self.send_error(500, str(e))

    # ── Food Module: Sources GET ──
    def handle_food_sources_get(self, path):
        try:
            if path == "/api/food/sources" or path == "/api/food/sources/":
                self.send_json(get_all_sources())
            else:
                source_id = path.replace("/api/food/sources/", "").split("?")[0]
                if source_id:
                    s = get_source(source_id)
                    if s: self.send_json(s)
                    else: self.send_error(404, "Source not found")
                else:
                    self.send_json(get_all_sources())
        except Exception as e:
            self.send_error(500, str(e))

    def handle_food_sources_post(self, path):
        try:
            body = self.read_json_body()
            if path == "/api/food/sources" or path == "/api/food/sources/":
                sid = save_source(body)
                self.send_json({"success": True, "id": sid})
            elif path.startswith("/api/food/sources/delete"):
                delete_source(body.get('id', ''))
                self.send_json({"success": True})
            else:
                self.send_error(404)
        except Exception as e:
            self.send_error(500, str(e))

    def handle_food_crawl_post(self, path):
        try:
            body = self.read_json_body()
            source_id = body.get('source_id', '')
            trigger_crawl(source_id)
            self.send_json({"success": True, "message": f"Crawl triggered for {source_id}"})
        except Exception as e:
            self.send_error(500, str(e))

    # ── Food Module: Fragments GET ──
    def handle_food_fragments_get(self, path):
        try:
            qs = parse_qs(urlparse(path).query)
            source_id = qs.get('source_id', [None])[0]
            limit = int(qs.get('limit', [100])[0])
            self.send_json(get_fragments(source_id, limit))
        except Exception as e:
            self.send_error(500, str(e))

    # ── Food Module: Relationships ──
    def handle_food_relationships_get(self, path):
        try:
            qs = parse_qs(urlparse(path).query)
            entity_id = qs.get('entity_id', [None])[0]
            entity_type = qs.get('entity_type', [None])[0]
            limit = int(qs.get('limit', [200])[0])
            self.send_json(get_relationships(entity_id, entity_type, limit))
        except Exception as e:
            self.send_error(500, str(e))

    def handle_food_relationships_post(self, path):
        try:
            body = self.read_json_body()
            if path.startswith("/api/food/relationships/delete"):
                delete_relationship(body.get('id', ''))
                self.send_json({"success": True})
            else:
                rid = save_relationship(body)
                self.send_json({"success": True, "id": rid})
        except Exception as e:
            self.send_error(500, str(e))

    # ── Helpers ──
    def send_json(self, data):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.end_headers()
        self.wfile.write(json.dumps(data, ensure_ascii=False).encode('utf-8'))

    def read_json_body(self):
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        try:
            return json.loads(post_data.decode('utf-8'))
        except UnicodeDecodeError:
            return json.loads(post_data.decode('latin-1'))

def run_server(port=9000):
    from cms_db import init_db as init_cms_db, init_food_module, seed_food_module
    init_cms_db()
    init_food_module()
    seed_food_module()
    
    if not DB_PATH.exists():
        init_db()
        if CONTENT_DIR.exists():
            print("Importing existing blocks from content/")
            for json_file in CONTENT_DIR.rglob("*.json"):
                try:
                    with open(json_file, 'r', encoding='utf-8') as f:
                        data = json.load(f)
                    block_id = data.get('section', {}).get('id')
                    if block_id:
                        page = json_file.parent.name
                        data['section']['page'] = page
                        save_block(block_id, data)
                        print(f"  Imported: {block_id}")
                except:
                    pass
    
    server = HTTPServer(('localhost', port), CMSHandler)
    print(f"CMS Server started: http://localhost:{port}")
    print(f"  Admin: http://localhost:{port}/admin")
    print(f"  Food Admin: http://localhost:{port}/food")
    print(f"  API: http://localhost:{port}/admin/api/blocks")
    print(f"  Food API: http://localhost:{port}/api/food/prompts")
    
    server.serve_forever()

if __name__ == "__main__":
    run_server()
