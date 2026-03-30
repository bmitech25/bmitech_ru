#!/usr/bin/env python3
import json
import sqlite3
from pathlib import Path
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import shutil
import subprocess

PROJECT_DIR = Path(__file__).parent
DB_PATH = PROJECT_DIR / "cms.db"
CONTENT_DIR = PROJECT_DIR / "content"
WEB_DIR = PROJECT_DIR / "web"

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
    
    print(f"✅ Экспортировано в {output_dir}")

class CMSHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        
        if path == "/" or path == "/index.html":
            self.serve_file(WEB_DIR / "index.html", "text/html")
        
        elif path.startswith("/content/"):
            block_id = path.replace("/content/", "").replace(".json", "")
            block = get_block(block_id)
            if block:
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                data = json.loads(block['data']) if isinstance(block['data'], str) else block['data']
                self.wfile.write(json.dumps(data).encode())
            else:
                self.send_error(404)
        
        elif path == "/api/blocks":
            blocks = get_all_blocks()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(blocks).encode())
        
        elif path.startswith("/api/block/"):
            block_id = path.replace("/api/block/", "")
            block = get_block(block_id)
            if block:
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                data = json.loads(block['data']) if isinstance(block['data'], str) else block['data']
                self.wfile.write(json.dumps(data).encode())
            else:
                self.send_error(404)
        
        elif path.startswith("/admin"):
            self.serve_file(PROJECT_DIR / "web" / "admin" / "index.html", "text/html")
        
        elif path.startswith("/assets/") or path.startswith("/styles/") or path.startswith("/js/"):
            file_path = WEB_DIR / path.lstrip("/")
            self.serve_file(file_path)
        
        else:
            file_path = WEB_DIR / path.lstrip("/")
            self.serve_file(file_path)
    
    def do_POST(self):
        parsed = urlparse(self.path)
        
        if parsed.path == "/api/save":
            self.handle_save()
        elif parsed.path == "/api/export":
            self.handle_export()
        elif parsed.path == "/api/import":
            self.handle_import()
        else:
            self.send_error(404)
    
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
            body = json.loads(post_data.decode('utf-8'))
            
            block_id = body.get('id')
            data = body.get('data')
            
            if not block_id or not data:
                self.send_error(400, "Missing id or data")
                return
            
            save_block(block_id, data)
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"success": True}).encode())
            
            print(f"✅ Сохранен блок: {block_id}")
            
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
                        print(f"✅ Импортирован: {block_id}")
                except Exception as e:
                    print(f"⚠️ Ошибка: {e}")
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "message": "Импорт завершен"}).encode())
            
        except Exception as e:
            self.send_error(500, str(e))
    
    def log_message(self, format, *args):
        print(f"{self.address_string()} - {format % args}")

def run_server(port=9000):
    init_db()
    
    if not DB_PATH.exists():
        init_db()
        if CONTENT_DIR.exists():
            print("📥 Импорт существующих блоков из content/")
            for json_file in CONTENT_DIR.rglob("*.json"):
                try:
                    with open(json_file, 'r', encoding='utf-8') as f:
                        data = json.load(f)
                    block_id = data.get('section', {}).get('id')
                    if block_id:
                        page = json_file.parent.name
                        data['section']['page'] = page
                        save_block(block_id, data)
                        print(f"✅ {block_id}")
                except:
                    pass
    
    server = HTTPServer(('localhost', port), CMSHandler)
    print(f"🚀 CMS Server запущен: http://localhost:{port}")
    print(f"   Админка: http://localhost:{port}/admin")
    print(f"   API: http://localhost:{port}/api/blocks")
    
    server.serve_forever()

if __name__ == "__main__":
    run_server()
