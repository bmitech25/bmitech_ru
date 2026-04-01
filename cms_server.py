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
CONTENT_DIR = PROJECT_DIR / "src" / "content"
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
    
    print(f"OK: Экспортировано в {output_dir}")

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

def run_server(port=9000):
    init_db()
    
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
    print(f"  API: http://localhost:{port}/admin/api/blocks")
    
    server.serve_forever()

if __name__ == "__main__":
    run_server()
