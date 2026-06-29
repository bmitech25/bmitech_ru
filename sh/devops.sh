#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

if [[ "$SCRIPT_DIR" == */sh ]]; then
    PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
else
    PROJECT_DIR="$SCRIPT_DIR"
fi

# Fix PATH for Windows/Git Bash — find npm and node via NVM
NVM_DIR="/c/Users/$(whoami)/AppData/Local/nvm"
NVM_NODE_DIR="$NVM_DIR/v20.17.0"

if [ -f "$NVM_NODE_DIR/node.exe" ]; then
  export PATH="$NVM_NODE_DIR:$NVM_NODE_DIR/node_modules/npm/bin:$PATH"
fi

# Fallback: common install paths
if ! command -v node &>/dev/null; then
  for p in \
    "/c/Program Files/nodejs" \
    "/c/Program Files (x86)/nodejs"; do
    if [ -f "$p/node.exe" ]; then
      export PATH="$p:$PATH"
      break
    fi
  done
fi

if ! command -v npm &>/dev/null; then
  for p in \
    "/c/Users/$(whoami)/AppData/Roaming/npm" \
    "/c/Program Files/nodejs" \
    "/c/Program Files (x86)/nodejs"; do
    if [ -f "$p/npm" ] || [ -f "$p/npm.cmd" ]; then
      export PATH="$p:$PATH"
      break
    fi
  done
fi

# Final check
if ! command -v node &>/dev/null || ! command -v npm &>/dev/null; then
  echo -e "\033[0;31m❌ Node.js или npm не найдены. Установите Node.js: https://nodejs.org\033[0m"
  echo "   Или добавьте в PATH: C:\\Program Files\\nodejs"
  exit 1
fi

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

show_menu() {
    echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║     DevOps Menu - BMITECH              ║${NC}"
    echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${CYAN}=== LOCAL ===${NC}"
    echo "1) 🚀 Dev        - Vite dev server (localhost:5157)"
    echo "2) 📦 Build      - Собрать в web/"
    echo ""
    echo -e "${CYAN}=== ADMIN ===${NC}"
    echo "3) 🖥️  CMS        - Админ-панель с БД (localhost:9000)"
    echo "4) ⚡ CMS+Dev    - CMS + Vite dev (localhost:5157)"
    echo "5) 🍕 Food Admin - Food Data Management (localhost:9000/food)"
    echo ""
    echo -e "${CYAN}=== DEPLOY ===${NC}"
    echo "6) 🌐 Deploy    - bmitech.ru (только changed)"
    echo "7) 🌐 Deploy    - bmitech.ru (full)"
    echo "8) 📱 Deploy    - dev.bmitech.ru (changed)"
    echo "9) 📱 Deploy    - dev.bmitech.ru (full)"
    echo ""
    echo -e "${CYAN}=== TOOLS ===${NC}"
    echo "a) ✅ Validate - Проверить JSON"
    echo "b) 🔍 Check    - Проверить страницы"
    echo "0) ❌ Выход"
    echo ""
}

run_server() {
    cd "$PROJECT_DIR"
    
    if [ ! -d "node_modules" ]; then
        echo -e "${CYAN}📥 Установка npm зависимостей...${NC}"
        npm install
    fi
    
    echo -e "${GREEN}🌐 Запуск Vite dev server...${NC}"
    echo -e "${YELLOW}💡 http://localhost:5157${NC}"
    npm run dev
}

build_project() {
    cd "$PROJECT_DIR"
    echo -e "${YELLOW}📦 Сборка проекта...${NC}"
    
    if [ ! -d "src" ]; then
        echo -e "${RED}❌ Папка src/ не найдена!${NC}"
        return 1
    fi
    
    if [ ! -d "node_modules" ]; then
        echo -e "${CYAN}📥 Установка npm зависимостей...${NC}"
        npm install
    fi
    
    echo -e "${CYAN}🔨 Vite build...${NC}"
    npm run build
    
    echo -e "${GREEN}✅ Сборка завершена${NC}"
    echo -e "${YELLOW}💡 Статика в папке web/${NC}"
}

run_cms_server() {
    cd "$PROJECT_DIR"
    
    echo -e "${CYAN}🔄 Освобождение порта 9000...${NC}"
    fuser -k 9000/tcp 2>/dev/null || true
    sleep 1
    
    echo -e "${GREEN}🚀 Запуск CMS сервера...${NC}"
    echo ""
    echo -e "${GREEN}🌐 Сайт: http://localhost:9000${NC}"
    echo -e "${GREEN}🌐 Admin: http://localhost:9000/admin${NC}"
    echo -e "${GREEN}🍕 Food Admin: http://localhost:9000/food${NC}"
    echo -e "${CYAN}💡 Все изменения сохраняются и сразу видны${NC}"
    echo ""
    
    python3 cms_server.py
}

run_cms_dev() {
    cd "$PROJECT_DIR"
    
    if [ ! -d "node_modules" ]; then
        echo -e "${CYAN}📥 Установка npm зависимостей...${NC}"
        npm install
    fi
    
    echo -e "${CYAN}🔄 Освобождение портов...${NC}"
    fuser -k 9000/tcp 2>/dev/null || true
    fuser -k 5157/tcp 2>/dev/null || true
    sleep 1
    
    echo -e "${GREEN}🚀 Запуск CMS + Vite dev...${NC}"
    echo ""
    echo -e "${GREEN}🌐 CMS API: http://localhost:9000${NC}"
    echo -e "${GREEN}🌐 Admin: http://localhost:5157/admin${NC}"
    echo -e "${GREEN}🍕 Food Admin: http://localhost:9000/food${NC}"
    echo -e "${CYAN}💡 Админка (Vite) → API (CMS)${NC}"
    echo ""
    
    # Start CMS server in background
    python3 cms_server.py &
    CMS_PID=$!
    
    # Start Vite dev server
    npm run dev &
    VITE_PID=$!
    
    # Trap to kill both on exit
    trap "kill $CMS_PID $VITE_PID 2>/dev/null" EXIT
    
    wait
}

run_food_admin() {
    cd "$PROJECT_DIR"
    
    echo -e "${CYAN}🔄 Освобождение порта 9000...${NC}"
    fuser -k 9000/tcp 2>/dev/null || true
    sleep 1
    
    echo -e "${GREEN}🚀 Запуск Food Data Management...${NC}"
    echo ""
    echo -e "${GREEN}🌐 Сайт: http://localhost:9000${NC}"
    echo -e "${GREEN}🌐 CMS Admin: http://localhost:9000/admin${NC}"
    echo -e "${GREEN}🍕 Food Admin: http://localhost:9000/food${NC}"
    echo -e "${CYAN}💡 Промпты и источники — управление и сбор данных${NC}"
    echo ""
    
    python3 cms_server.py
}

deploy_prod_changed() {
    local host="217.114.8.5"
    local user="root"
    local path="/var/www/bmitech.ru"
    
    echo -e "${YELLOW}🌐 Деплой (changed) на bmitech.ru...${NC}"
    echo -e "${CYAN}💡 Только изменённые файлы${NC}"
    
    if ! ssh -o ConnectTimeout=5 -o StrictHostKeyChecking=no $user@$host "echo 'OK'" 2>/dev/null; then
        echo -e "${RED}❌ Не удалось подключиться к серверу${NC}"
        return 1
    fi
    
    cd "$PROJECT_DIR"
    build_project
    
    echo -e "${CYAN}📁 rsync web/ на сервер (changed)...${NC}"
    rsync -avz --delete -e "ssh -o StrictHostKeyChecking=no" web/. "$user@$host:$path/" 2>/dev/null
    
    ssh $user@$host "cd $path && find . -type f -exec chmod 644 {} \; && find . -type d -exec chmod 755 {} \;" 2>/dev/null
    
    echo -e "${GREEN}✅ Деплой завершён${NC}"
    echo -e "${YELLOW}🌐 https://bmitech.ru${NC}"
}

deploy_prod_full() {
    local host="217.114.8.5"
    local user="root"
    local path="/var/www/bmitech.ru"
    
    echo -e "${YELLOW}🌐 Деплой (full) на bmitech.ru...${NC}"
    echo -e "${CYAN}💡 Все файлы${NC}"
    
    if ! ssh -o ConnectTimeout=5 -o StrictHostKeyChecking=no $user@$host "echo 'OK'" 2>/dev/null; then
        echo -e "${RED}❌ Не удалось подключиться к серверу${NC}"
        return 1
    fi
    
    cd "$PROJECT_DIR"
    build_project
    
    echo -e "${CYAN}📁 Удаление старых файлов...${NC}"
    ssh $user@$host "rm -rf $path/*"
    
    echo -e "${CYAN}📁 Копирование web/ на сервер...${NC}"
    scp -o StrictHostKeyChecking=no -r web/. "$user@$host:$path/" 2>/dev/null
    
    ssh $user@$host "cd $path && find . -type f -exec chmod 644 {} \; && find . -type d -exec chmod 755 {} \;" 2>/dev/null
    
    echo -e "${GREEN}✅ Деплой завершён${NC}"
    echo -e "${YELLOW}🌐 https://bmitech.ru${NC}"
}

deploy_dev_changed() {
    local host="217.114.8.5"
    local user="root"
    local path="/var/www/dev.bmitech.ru"
    
    echo -e "${YELLOW}📱 Деплой (changed) на dev.bmitech.ru...${NC}"
    echo -e "${CYAN}💡 Только изменённые файлы${NC}"
    
    if ! ssh -o ConnectTimeout=5 -o StrictHostKeyChecking=no $user@$host "echo 'OK'"; then
        echo -e "${RED}❌ Не удалось подключиться к серверу${NC}"
        return 1
    fi
    
    cd "$PROJECT_DIR"
    build_project
    
    echo -e "${CYAN}📁 Копирование web/ на $user@$host:$path ...${NC}"
    scp -o StrictHostKeyChecking=no -r web/. "$user@$host:$path/"
    
    ssh $user@$host "cd $path && find . -type f -exec chmod 644 {} \; && find . -type d -exec chmod 755 {} \;"
    
    echo -e "${GREEN}✅ Деплой завершён${NC}"
    echo -e "${YELLOW}🌐 https://dev.bmitech.ru${NC}"
    echo -e "${CYAN}📁 Путь: $user@$host:$path${NC}"
}

deploy_dev_full() {
    local host="217.114.8.5"
    local user="root"
    local path="/var/www/dev.bmitech.ru"
    
    echo -e "${YELLOW}📱 Деплой (full) на dev.bmitech.ru...${NC}"
    echo -e "${CYAN}💡 Все файлы${NC}"
    
    if ! ssh -o ConnectTimeout=5 -o StrictHostKeyChecking=no $user@$host "echo 'OK'"; then
        echo -e "${RED}❌ Не удалось подключиться к серверу${NC}"
        return 1
    fi
    
    cd "$PROJECT_DIR"
    build_project
    
    echo -e "${CYAN}📁 Удаление старых файлов...${NC}"
    ssh $user@$host "rm -rf $path/*"
    
    echo -e "${CYAN}📁 Копирование web/ на $user@$host:$path ...${NC}"
    scp -o StrictHostKeyChecking=no -r web/. "$user@$host:$path/"
    
    ssh $user@$host "cd $path && find . -type f -exec chmod 644 {} \; && find . -type d -exec chmod 755 {} \;"
    
    echo -e "${GREEN}✅ Деплой завершён${NC}"
    echo -e "${YELLOW}🌐 https://dev.bmitech.ru${NC}"
    echo -e "${CYAN}📁 Путь: $user@$host:$path${NC}"
}

validate_json() {
    cd "$PROJECT_DIR"
    echo -e "${CYAN}📋 Проверка JSON файлов...${NC}"
    
    local errors=0
    
    for file in $(find src/content -name "*.json" 2>/dev/null); do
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
}

check_pages() {
    cd "$PROJECT_DIR"
    echo -e "${CYAN}🔍 Проверка страниц...${NC}"
    
    local base_url="http://localhost:9000"
    local pages="index.html privacy.html terms.html cookies.html admin/"
    
    for page in $pages; do
        if curl -s -o /dev/null -w "%{http_code}" "$base_url/$page" 2>/dev/null | grep -q "200"; then
            echo -e "${GREEN}✓ $page${NC}"
        else
            echo -e "${RED}✗ $page${NC}"
        fi
    done
    
    echo -e "${YELLOW}💡 Запустите CMS (опция 3) для проверки${NC}"
}

# Main menu loop
while true; do
    show_menu
    read -p "Ваш выбор: " choice
    echo ""
    
    case $choice in
        1) run_server ;;
        2) build_project ;;
        3) run_cms_server ;;
        4) run_cms_dev ;;
        5) run_food_admin ;;
        6) deploy_prod_changed ;;
        7) deploy_prod_full ;;
        8) deploy_dev_changed ;;
        9) deploy_dev_full ;;
        a) validate_json ;;
        b) check_pages ;;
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
