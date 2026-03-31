#!/usr/bin/env python3
"""
Simple static server with CMS API for BMITECH
Run: python3 server.py
"""
import http.server
import socketserver
import json
import os
import shutil
import subprocess
from pathlib import Path
from urllib.parse import urlparse

PORT = 9000
PROJECT_DIR = Path(__file__).parent
CONTENT_DIR = PROJECT_DIR / "src" / "content"
WEB_DIR = PROJECT_DIR / "web"

class CMSHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        
        print(f"[DEBUG] GET path: {path}, full: {self.path}")
        
        # API routes - handle these first
        if path == "/admin/api/blocks" or path == "/admin/api/blocks/":
            print(f"[DEBUG] Matched blocks API")
            self.handle_get_blocks()
            return
        elif path.startswith("/admin/api/block/"):
            print(f"[DEBUG] Matched single block API")
            block_id = path.split("/")[-1]
            self.handle_get_block(block_id)
            return
        elif path == "/admin/api/banners" or path == "/admin/api/banners/":
            print(f"[DEBUG] Matched banners API")
            self.handle_get_banners()
            return
        elif path == "/admin/api/export" or path == "/admin/api/export/":
            print(f"[DEBUG] Matched export API")
            self.handle_export()
            return
        elif path.startswith("/content/"):
            print(f"[DEBUG] Matched content")
            self.serve_content(path)
            return
        elif path == "/admin" or path == "/admin/":
            print(f"[DEBUG] Matched admin page")
            self.path = "/admin/index.html"
        
        print(f"[DEBUG] Falling through to static handler")
        return super().do_GET()
    
    def handle_get_banners(self):
        try:
            banners_dir = CONTENT_DIR / "home" / "hero_banners"
            banners = []
            
            if banners_dir.exists():
                for file_path in banners_dir.glob("*.json"):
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
    
    def handle_get_blocks(self):
        try:
            blocks = []
            blocks_map = {
                'hero': {'file': 'home/hero.json', 'page': 'home', 'order': 1},
                'about': {'file': 'home/about.json', 'page': 'home', 'order': 2},
                'research': {'file': 'home/research.json', 'page': 'home', 'order': 3},
                'services': {'file': 'home/services.json', 'page': 'home', 'order': 4},
                'product': {'file': 'home/product.json', 'page': 'home', 'order': 5},
                'advantages': {'file': 'home/advantages.json', 'page': 'home', 'order': 6},
                'partners': {'file': 'home/partners.json', 'page': 'home', 'order': 7},
                'tariffs': {'file': 'home/tariffs.json', 'page': 'home', 'order': 8},
                'contact': {'file': 'home/contact.json', 'page': 'home', 'order': 9}
            }
            
            for block_id, info in blocks_map.items():
                file_path = CONTENT_DIR / info['file']
                if file_path.exists():
                    try:
                        with open(file_path, 'r', encoding='utf-8') as f:
                            data = json.load(f)
                    except Exception as e:
                        print(f"Error loading {file_path}: {e}")
                        continue
                    
                    section = data.get('section', {})
                    blocks.append({
                        'id': block_id,
                        'title': section.get('title', block_id),
                        'page': info['page'],
                        'file': info['file'],
                        'order_num': info['order'],
                        'status': section.get('status', 'published'),
                        'data': data
                    })
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(blocks, ensure_ascii=False).encode())
        except Exception as e:
            self.send_error(500, str(e))
    
    def handle_get_block(self, block_id):
        try:
            blocks_map = {
                'hero': 'home/hero.json',
                'hero_banners': 'home/hero_banners',
                'about': 'home/about.json',
                'research': 'home/research.json',
                'services': 'home/services.json',
                'product': 'home/product.json',
                'advantages': 'home/advantages.json',
                'partners': 'home/partners.json',
                'tariffs': 'home/tariffs.json',
                'contact': 'home/contact.json'
            }
            
            file_rel = blocks_map.get(block_id)
            if not file_rel:
                self.send_error(404, "Block not found")
                return
            
            file_path = CONTENT_DIR / file_rel
            if not file_path.exists():
                self.send_error(404, "File not found")
                return
            
            with open(file_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            result = {
                'id': block_id,
                'data': data
            }
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(result, ensure_ascii=False).encode())
        except Exception as e:
            self.send_error(500, str(e))
    
    def serve_content(self, path):
        rel_path = path.lstrip("/").replace("content/", "")
        file_path = CONTENT_DIR / rel_path
        
        if not file_path.exists() or ".." in path:
            self.send_error(404, "File not found")
            return
        
        if file_path.suffix == ".json":
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            with open(file_path, 'r', encoding='utf-8') as f:
                self.wfile.write(f.read().encode())
        else:
            super().do_GET()
    
    def handle_export(self):
        """Export src/content to web/content for deployment"""
        try:
            import shutil
            
            src_content = PROJECT_DIR / "src" / "content"
            web_content = PROJECT_DIR / "web" / "content"
            
            if not src_content.exists():
                self.send_error(404, "src/content not found")
                return
            
            # Remove old web/content
            if web_content.exists():
                shutil.rmtree(web_content)
            
            # Copy src/content to web/content
            shutil.copytree(src_content, web_content)
            
            # Count files
            count = sum(1 for _ in src_content.rglob("*.json"))
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            response = {
                "success": True, 
                "message": f"Экспортировано {count} файлов",
                "from": str(src_content),
                "to": str(web_content)
            }
            self.wfile.write(json.dumps(response, ensure_ascii=False).encode())
            
            print(f"✅ Exported {count} files to web/content")
        except Exception as e:
            self.send_error(500, str(e))
    
    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        
        if path == "/admin/api/save":
            self.handle_save()
        elif path == "/admin/api/upload":
            self.handle_upload()
        elif path == "/admin/api/deploy":
            self.handle_deploy()
        else:
            self.send_error(404)
    
    def handle_save(self):
        try:
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            body = json.loads(post_data.decode('utf-8'))
            
            # block id -> file path
            block_id = body.get('id', '')
            
            # Handle banner save
            if block_id.startswith('banner_'):
                filename = body.get('filename', '')
                if not filename:
                    self.send_error(400, "Filename required for banner")
                    return
                file_path = CONTENT_DIR / "home" / "hero_banners" / filename
            else:
                file_path = self.get_file_path(block_id)
            
            if not file_path:
                self.send_error(403, "Access denied")
                return
            
            file_path.parent.mkdir(parents=True, exist_ok=True)
            
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(body['data'], f, ensure_ascii=False, indent=2)
            
            print(f"✅ Saved: {file_path}")
            
            self.rebuild_project()
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "rebuilt": True}).encode())
            
        except Exception as e:
            self.send_error(500, str(e))
    
    def get_file_path(self, block_id):
        # map block id to file path
        blocks = {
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
        
        rel_path = blocks.get(block_id)
        if not rel_path:
            return None
            
        return CONTENT_DIR / rel_path
    
    def rebuild_project(self):
        try:
            print("🔄 Пересборка проекта...")
            subprocess.run(
                ["npm", "run", "build"],
                cwd=PROJECT_DIR,
                capture_output=True,
                text=True
            )
            
            shutil.rmtree(WEB_DIR / "content", ignore_errors=True)
            shutil.copytree(CONTENT_DIR, WEB_DIR / "content", dirs_exist_ok=True)
            
            print("✅ Сайт обновлён!")
        except Exception as e:
            print(f"⚠️ Ошибка пересборки: {e}")
    
    def handle_upload(self):
        try:
            content_type = self.headers.get('Content-Type', '')
            if 'multipart/form-data' not in content_type:
                self.send_error(400, "Expected multipart/form-data")
                return
            
            content_length = int(self.headers['Content-Length'])
            boundary = content_type.split('boundary=')[-1]
            
            post_data = self.rfile.read(content_length)
            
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
                    
                    print(f"✅ Uploaded: {file_path}")
            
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
            
            print(f"🚀 Deploy requested to {target}")
            print(f"💡 Run: sh devops.sh → option {'10' if target == 'dev' else '9'}")
            
            self.wfile.write(json.dumps(response).encode())
            
        except Exception as e:
            self.send_error(500, str(e))
    
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()


if not WEB_DIR.exists():
    WEB_DIR.mkdir(parents=True)
    
os.chdir(WEB_DIR)

print(f"CMS Server BMITECH")
print(f"Preview: http://localhost:{PORT}")
print(f"Admin: http://localhost:{PORT}/admin")

with socketserver.TCPServer(("", PORT), CMSHandler) as httpd:
    httpd.serve_forever()
