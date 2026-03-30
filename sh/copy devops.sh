#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

if [[ "$SCRIPT_DIR" == */sh ]]; then
    PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
else
    PROJECT_DIR="$SCRIPT_DIR"
fi

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Путь к источнику для экспорта (опция 6)
EXPORT_SOURCE="E:/_dev/57.BMITECH/www/versions/v0.2/web/content"
# Конвертация пути Windows в формат Git Bash, если нужно
if [[ "$EXPORT_SOURCE" =~ ^[A-Za-z]:\\ ]]; then
    drive=$(echo "$EXPORT_SOURCE" | cut -d: -f1 | tr '[:upper:]' '[:lower:]')
    path=$(echo "$EXPORT_SOURCE" | cut -d: -f2- | sed 's/\\/\//g')
    EXPORT_SOURCE="/$drive$path"
fi

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     DevOps Menu - BMITECH          ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
echo ""

show_menu() {
    echo -e "${CYAN}=== LOCAL ===${NC}"
    echo "1) 🚀 Dev        - Vite dev server (localhost:5157)"
    echo "2) 📦 Build      - Собрать в web/"
    echo ""
    echo -e "${CYAN}=== ADMIN ===${NC}"
    echo "3) 🖥️  CMS Server - Python сервер с БД (рекомендуется)"
    echo "4) ⚡ Admin Dev  - Vite dev server + Admin из src/"
    echo ""
    echo -e "${CYAN}=== DATABASE ===${NC}"
    echo "5) 📥 Import    - Импорт из content/ в БД"
    echo "6) 📤 Export    - Копирование из $EXPORT_SOURCE в web/content/"
    echo ""
    echo -e "${CYAN}=== DEPLOY ===${NC}"
    echo "7) 🌐 Deploy    - bmitech.ru"
    echo "8) 📱 Deploy    - dev.bmitech.ru"
    echo ""
    echo -e "${CYAN}=== TOOLS ===${NC}"
    echo "9) ✅ Validate  - Проверить JSON"
    echo "0) ❌ Выход"
    echo ""
}

run_cms_server() {
    cd "$PROJECT_DIR"
    echo -e "${GREEN}🚀 Запуск CMS сервера с базой данных...${NC}"
    echo ""
    echo -e "${GREEN}🌐 Сайт: http://localhost:9000${NC}"
    echo -e "${GREEN}🌐 Admin: http://localhost:9000/admin${NC}"
    echo -e "${CYAN}💡 Изменения сохраняются в БД и сразу видны на сайте${NC}"
    echo ""
    python3 cms_server.py
}

import_db() {
    cd "$PROJECT_DIR"
    echo -e "${YELLOW}📥 Импорт блоков из content/ в базу данных...${NC}"
    python3 -c "
import cms_db
cms_db.init_db()
cms_db.import_from_content('content')
print('✅ Импорт завершен')
"
}

export_db() {
    cd "$PROJECT_DIR"
    echo -e "${YELLOW}📤 Копирование из $EXPORT_SOURCE в web/content/...${NC}"
    
    if [ ! -d "$EXPORT_SOURCE" ]; then
        echo -e "${RED}❌ Источник не найден: $EXPORT_SOURCE${NC}"
        return 1
    fi
    
    # Создаём целевую папку
    mkdir -p web/content
    
    # Копируем файлы
    local count=0
    for file in $(find "$EXPORT_SOURCE" -name "*.json" -type f 2>/dev/null); do
        local rel_path="${file#$EXPORT_SOURCE/}"
        local dest_dir="web/content/$(dirname "$rel_path")"
        mkdir -p "$dest_dir"
        cp "$file" "$dest_dir/"
        count=$((count + 1))
        echo -e "${GREEN}✓ $rel_path${NC}"
    done
    
    echo ""
    echo -e "${GREEN}✅ Скопировано $count файлов в web/content/${NC}"
}

build_and_preview() {
    cd "$PROJECT_DIR"
    echo -e "${YELLOW}📦 Сборка проекта...${NC}"
    
    if [ ! -d "src" ]; then
        echo -e "${RED}❌ Папка src/ не найдена!${NC}"
        return 1
    fi
    
    if [ ! -d "content" ]; then
        echo -e "${RED}❌ Папка content/ не найдена!${NC}"
        return 1
    fi
    
    sync_to_src
    
    if [ ! -d "node_modules" ]; then
        echo -e "${CYAN}📥 Установка npm зависимостей...${NC}"
        npm install
    fi
    
    echo -e "${CYAN}🔨 Vite build...${NC}"
    npm run build
    
    sync_to_web
    
    if [ -d "public/assets" ] && [ ! -d "web/assets" ]; then
        cp -r public/assets web/
    fi
    
    echo -e "${GREEN}✅ Сборка завершена${NC}"
    echo -e "${YELLOW}📁 Откройте web/index.html для просмотра${NC}"
}

sync_to_src() {
    cd "$PROJECT_DIR"
    
    if [ ! -d "content" ]; then
        echo -e "${RED}❌ Папка content/ не найдена!${NC}"
        return 1
    fi
    
    if [ ! -d "src" ]; then
        echo -e "${RED}❌ Папка src/ не найдена!${NC}"
        return 1
    fi
    
    echo -e "${CYAN}🔄 Синхронизация content → src/content...${NC}"
    
    local count=0
    
    for file in $(find content -name "*.json" -type f 2>/dev/null); do
        local dest="src/${file}"
        if [ -f "$dest" ]; then
            cp "$file" "$dest"
            count=$((count + 1))
            echo -e "${GREEN}✓ ${file}${NC}"
        fi
    done
    
    echo ""
    echo -e "${GREEN}✅ Синхронизировано $count файлов → src/content${NC}"
}

sync_to_web() {
    cd "$PROJECT_DIR"
    
    if [ ! -d "content" ]; then
        echo -e "${RED}❌ Папка content/ не найдена!${NC}"
        return 1
    fi
    
    if [ ! -d "web" ]; then
        echo -e "${RED}❌ Папка web/ не найдена!${NC}"
        return 1
    fi
    
    echo -e "${CYAN}🔄 Синхронизация content → web/content...${NC}"
    
    local count=0
    
    for file in $(find content -name "*.json" -type f 2>/dev/null); do
        local dest="web/${file}"
        if [ -f "$dest" ]; then
            cp "$file" "$dest"
            count=$((count + 1))
            echo -e "${GREEN}✓ ${file}${NC}"
        fi
    done
    
    echo ""
    echo -e "${GREEN}✅ Синхронизировано $count файлов → web/content${NC}"
}

restart_server() {
    cd "$PROJECT_DIR"
    
    echo -e "${CYAN}🔄 Пересборка проекта...${NC}"
    
    sync_to_src
    
    if [ ! -d "node_modules" ]; then
        echo -e "${CYAN}📥 Установка npm зависимостей...${NC}"
        npm install
    fi
    
    echo -e "${CYAN}🔨 Vite build...${NC}"
    npm run build
    
    sync_to_web
    
    if [ -d "public/assets" ] && [ ! -d "web/assets" ]; then
        cp -r public/assets web/
    fi
    
    echo -e "${GREEN}✅ Готово!${NC}"
    echo -e "${YELLOW}📁 Статика в папке web/${NC}"
    echo -e "${YELLOW}💡 Для превью откройте файл web/index.html${NC}"
}

git_menu() {
    echo "1) 📊 Status   - Git статус"
    echo "2) ✅ Commit  - Создать коммит"
    echo "3) ⬆️  Push   - Запушить"
    echo "0) ← Назад"
    read -p "Git > " git_choice
    case $git_choice in
        1) git_status ;;
        2) git_commit ;;
        3) git_push ;;
        0) return ;;
    esac
}

run_server() {
    cd "$PROJECT_DIR"
    
    # Sync content to src
    sync_to_src
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        echo -e "${CYAN}📥 Установка npm зависимостей...${NC}"
        npm install
    fi
    
    echo -e "${GREEN}🌐 Запуск Vite dev server...${NC}"
    echo -e "${YELLOW}💡 http://localhost:5157${NC}"
    npm run dev
}

run_admin_dev() {
    cd "$PROJECT_DIR"
    
    # Sync content to src
    sync_to_src
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        echo -e "${CYAN}📥 Установка npm зависимостей...${NC}"
        npm install
    fi
    
    # Create a simple static server for admin from src/
    echo -e "${GREEN}⚡ Запуск Admin Dev Server...${NC}"
    echo -e "${YELLOW}   Admin: http://localhost:5157/admin${NC}"
    echo -e "${YELLOW}   Main:  http://localhost:5157${NC}"
    echo -e "${CYAN}💡 Изменения в src/admin/ применяются без пересборки!${NC}"
    echo ""
    
    # Run Vite in dev mode
    echo -e "${YELLOW}💡 Откройте: http://localhost:5157/admin/index.html${NC}"
    npm run dev
}

build_project() {
    cd "$PROJECT_DIR"
    echo -e "${YELLOW}📦 Сборка проекта (Vite)...${NC}"
    
    if [ -d "src" ]; then
        echo -e "${GREEN}→ src/ найден${NC}"
    else
        echo -e "${RED}❌ Папка src/ не найдена!${NC}"
        return 1
    fi
    
    if [ -d "content" ]; then
        echo -e "${GREEN}→ content/ найден${NC}"
    else
        echo -e "${RED}❌ Папка content/ не найдена!${NC}"
        return 1
    fi
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        echo -e "${CYAN}📥 Установка npm зависимостей...${NC}"
        npm install
    fi
    
    # Build with Vite
    echo -e "${CYAN}🔨 Запуск vite build...${NC}"
    npm run build
    
    # Copy content folder to web
    echo -e "${CYAN}📁 Копирование content/ в web/${NC}"
    rm -rf web/content
    cp -r content web/
    
    # Assets from public are already copied by Vite
    # Ensure favicon exists in output
    if [ -d "public/assets" ] && [ ! -d "web/assets" ]; then
        cp -r public/assets web/
    fi
    
    echo -e "${GREEN}✅ Сборка завершена${NC}"
    echo -e "${YELLOW}💡 Статика доступна в папке web/${NC}"
}

validate_json() {
    cd "$PROJECT_DIR"
    echo -e "${CYAN}📋 Проверка JSON файлов...${NC}"
    
    errors=0
    
    if command -v python3 &> /dev/null; then
        for file in $(find content -name "*.json" 2>/dev/null); do
            if ! python3 -c "import json; json.load(open('$file'))" 2>/dev/null; then
                echo -e "${RED}❌ Ошибка в $file${NC}"
                errors=$((errors + 1))
            fi
        done
        
        if [ $errors -eq 0 ]; then
            echo -e "${GREEN}✅ Все JSON файлы валидны${NC}"
        else
            echo -e "${RED}❌ Найдено $errors ошибок${NC}"
        fi
    else
        echo -e "${RED}❌ Python3 не найден!${NC}"
    fi
}

check_links() {
    cd "$PROJECT_DIR"
    echo -e "${CYAN}🔍 Проверка основных страниц...${NC}"
    
    base_url="http://localhost:8057"
    pages="index.html privacy.html terms.html cookies.html"
    
    for page in $pages; do
        if curl -s -o /dev/null -w "%{http_code}" "$base_url/$page" | grep -q "200"; then
            echo -e "${GREEN}✓ $page${NC}"
        else
            echo -e "${RED}✗ $page (404 или ошибка)${NC}"
        fi
    done
    
    echo -e "${YELLOW}💡 Сначала запустите локальный сервер (опция 2)${NC}"
}

lint_html() {
    cd "$PROJECT_DIR"
    echo -e "${CYAN}📋 Базовая проверка HTML...${NC}"
    
    if ! command -v python3 &> /dev/null; then
        echo -e "${RED}❌ Python3 не найден!${NC}"
        return 1
    fi
    
    errors=0
    
    for file in $(find . -name "*.html" -type f 2>/dev/null); do
        if ! python3 -c "
import re
with open('$file', 'r', encoding='utf-8') as f:
    content = f.read()
    if '<html' in content and '</html>' not in content:
        raise Exception('Missing closing tag')
    if '<body' in content and '</body>' not in content:
        raise Exception('Missing closing body tag')
    if '<head' in content and '</head>' not in content:
        raise Exception('Missing closing head tag')
" 2>/dev/null; then
            echo -e "${RED}❌ Ошибки в $file${NC}"
            errors=$((errors + 1))
        fi
    done
    
    if [ $errors -eq 0 ]; then
        echo -e "${GREEN}✅ HTML файлы в порядке${NC}"
    fi
}

deploy_prod() {
    local host="217.114.8.5"
    local user="root"
    local path="/var/www/bmitech.ru"
    
    echo -e "${YELLOW}🌐 Деплой на bmitech.ru...${NC}"
    echo "Host: $user@$host"
    echo "Path: $path"
    
    if ! ssh -o ConnectTimeout=5 -o StrictHostKeyChecking=no $user@$host "echo 'OK'" 2>/dev/null; then
        echo -e "${RED}❌ Не удалось подключиться к серверу${NC}"
        return 1
    fi
    
    cd "$PROJECT_DIR"
    
    echo ""
    echo -e "${CYAN}📁 Копируемые файлы:${NC}"
    echo "-------------------------------------------"
    
    echo -e "${GREEN}→ src/${NC}"
    scp -o StrictHostKeyChecking=no -r src "$user@$host:$path/" 2>/dev/null || true
    
    echo -e "${GREEN}→ content/${NC}"
    scp -o StrictHostKeyChecking=no -r content "$user@$host:$path/" 2>/dev/null || true
    
    if [ -d "web" ]; then
        echo -e "${GREEN}→ web/${NC}"
        scp -o StrictHostKeyChecking=no -r web "$user@$host:$path/" 2>/dev/null || true
    fi
    
    if [ -f "CNAME" ]; then
        echo -e "${GREEN}→ CNAME${NC}"
        scp -o StrictHostKeyChecking=no CNAME "$user@$host:$path/" 2>/dev/null || true
    fi
    
    echo "-------------------------------------------"
    echo -e "${GREEN}✅ Файлы скопированы${NC}"
    
    echo ""
    echo -e "${YELLOW}🔧 Настройка прав на сервере...${NC}"
    
    ssh $user@$host << 'EOF'
        cd /var/www/bmitech.ru
        
        echo "→ Установка прав..."
        find . -type f -exec chmod 644 {} \;
        find . -type d -exec chmod 755 {} \;
        
        echo "→ Проверка структуры:"
        ls -la
        
        echo ""
        echo "✅ Deploy complete!"
EOF
    
    echo ""
    echo -e "${GREEN}✅ Деплой завершён${NC}"
    echo -e "${YELLOW}🌐 https://bmitech.ru${NC}"
}

deploy_dev() {
    local host="217.114.8.5"
    local user="root"
    local path="/var/www/dev.bmitech.ru"
    
    echo -e "${YELLOW}📱 Деплой на dev.bmitech.ru...${NC}"
    echo "Host: $user@$host"
    echo "Path: $path"
    
    if ! ssh -o ConnectTimeout=5 -o StrictHostKeyChecking=no $user@$host "echo 'OK'" 2>/dev/null; then
        echo -e "${RED}❌ Не удалось подключиться к серверу${NC}"
        return 1
    fi
    
    cd "$PROJECT_DIR"
    
    echo ""
    echo -e "${CYAN}📁 Копируемые файлы:${NC}"
    echo "-------------------------------------------"
    
    echo -e "${GREEN}→ src/${NC}"
    scp -o StrictHostKeyChecking=no -r src "$user@$host:$path/" 2>/dev/null || true
    
    echo -e "${GREEN}→ content/${NC}"
    scp -o StrictHostKeyChecking=no -r content "$user@$host:$path/" 2>/dev/null || true
    
    if [ -d "web" ]; then
        echo -e "${GREEN}→ web/${NC}"
        scp -o StrictHostKeyChecking=no -r web "$user@$host:$path/" 2>/dev/null || true
    fi
    
    if [ -f "CNAME" ]; then
        echo -e "${GREEN}→ CNAME${NC}"
        scp -o StrictHostKeyChecking=no CNAME "$user@$host:$path/" 2>/dev/null || true
    fi
    
    echo "-------------------------------------------"
    echo -e "${GREEN}✅ Файлы скопированы${NC}"
    
    echo ""
    echo -e "${YELLOW}🔧 Настройка прав на сервере...${NC}"
    
    ssh $user@$host << 'EOF'
        cd /var/www/dev.bmitech.ru
        
        echo "→ Установка прав..."
        find . -type f -exec chmod 644 {} \;
        find . -type d -exec chmod 755 {} \;
        
        echo "→ Проверка структуры:"
        ls -la
        
        echo ""
        echo "✅ Deploy complete!"
EOF
    
    echo ""
    echo -e "${GREEN}✅ Деплой завершён${NC}"
    echo -e "${YELLOW}🌐 https://dev.bmitech.ru${NC}"
}

git_status() {
    cd "$PROJECT_DIR"
    git status
}

git_version() {
    cd "$PROJECT_DIR"
    local current=$(git describe --tags --always --dirty 2>/dev/null || echo "нет тегов")
    echo -e "${CYAN}Текущая версия: ${GREEN}$current${NC}"
    
    local latest=$(git describe --tags 2>/dev/null || echo "нет")
    if [ "$latest" != "нет" ]; then
        echo "Последний тег: $latest"
    fi
}

git_commit() {
    cd "$PROJECT_DIR"
    git status
    
    echo ""
    echo -e "${CYAN}Типы коммитов (semver):${NC}"
    echo "  feat     - новая фича"
    echo "  fix      - баг-фикс"
    echo "  docs     - документация"
    echo "  style    - стили"
    echo "  refactor - рефакторинг"
    echo "  perf     - оптимизация"
    echo "  test     - тесты"
    echo "  chore    - прочее"
    echo ""
    echo "Формат: <type>: <description>"
    echo "Пример: feat: добавить форму контактов"
    echo ""
    read -p "Коммит > " msg
    
    if [ -z "$msg" ]; then
        echo "Сообщение не может быть пустым"
        return 1
    fi
    
    git add -A
    git commit -m "$msg"
    echo -e "${GREEN}✅ Коммит создан${NC}"
}

bump_version() {
    local bump_type=$1
    cd "$PROJECT_DIR"
    
    local current=$(git describe --tags --abbrev=0 2>/dev/null || echo "v0.0.0")
    current=${current#v}
    
    local major=$(echo $current | cut -d. -f1)
    local minor=$(echo $current | cut -d. -f2)
    local patch=$(echo $current | cut -d. -f3)
    
    if [ -z "$patch" ]; then patch=0; fi
    if [ -z "$minor" ]; then minor=0; fi
    
    case $bump_type in
        major) major=$((major + 1)); minor=0; patch=0 ;;
        minor) minor=$((minor + 1)); patch=0 ;;
        patch) patch=$((patch + 1)) ;;
    esac
    
    local new_version="v${major}.${minor}.${patch}"
    
    echo "Текущая: $current"
    echo "Новая:   $new_version"
    
    read -p "Создать коммит и тег? (y/n) > " confirm
    
    if [ "$confirm" = "y" ] || [ "$confirm" = "Y" ]; then
        git add -A
        git commit -m "release: $new_version"
        git tag -a "$new_version" -m "Release $new_version"
        echo -e "${GREEN}✅ Версия $new_version создана${NC}"
    fi
}

git_push() {
    cd "$PROJECT_DIR"
    local confirm
    read -p "Запушить коммиты и теги? (y/n) > " confirm
    
    if [ "$confirm" = "y" ] || [ "$confirm" = "Y" ]; then
        git push --all
        git push --tags
        echo -e "${GREEN}✅ Запушено${NC}"
    fi
}

while true; do
    show_menu
    read -p "Ваш выбор: " choice
    echo ""
    
    case $choice in
        1) run_server ;;
        2) build_and_preview ;;
        3) run_cms_server ;;
        4) run_admin_dev ;;
        5) import_db ;;
        6) export_db ;;
        7) deploy_prod ;;
        8) deploy_dev ;;
        9) validate_json ;;
        0)
            echo -e "${GREEN}До свидания! 👋${NC}"
            exit 0
            ;;
        *)
            echo -e "${RED}Неверный выбор!${NC}"
            ;;
    esac
    echo ""
    read -p "Нажмите Enter для продолжения..."
done