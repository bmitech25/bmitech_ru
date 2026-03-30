const API_BASE = '/admin/api';

class CMS {
  constructor() {
    this.blocks = [];
    this.currentBlock = null;
    this.changes = new Map();
    this.init();
  }

  async init() {
    await this.loadBlocks();
    this.bindEvents();
    this.updateSaveButton();
    this.initResize();
    
    document.getElementById('preview-template')?.addEventListener('change', () => {
      if (this.currentBlock) {
        this.renderPreview(this.currentBlock);
      }
    });
  }

  log(message, type = 'info') {
    const logPanel = document.getElementById('log-panel');
    const logContent = document.getElementById('log-content');
    const crudTable = document.getElementById('crud-table');
    if (!logPanel || !logContent) return;

    logPanel.classList.add('visible');
    if (crudTable) {
      crudTable.style.height = 'calc(100vh - 290px)';
    }
    
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
    logContent.appendChild(entry);
    logContent.scrollTop = logContent.scrollHeight;
  }

  clearLog() {
    const logContent = document.getElementById('log-content');
    const logPanel = document.getElementById('log-panel');
    const crudTable = document.getElementById('crud-table');
    if (logContent) logContent.innerHTML = '';
    if (logPanel) logPanel.classList.remove('visible');
    if (crudTable) {
      crudTable.style.height = 'calc(100vh - 140px)';
    }
  }

  initResize() {
    const table = document.getElementById('crud-table');
    if (!table) return;

    const cols = table.querySelectorAll('th');
    
    for (let i = 0; i < cols.length - 1; i++) {
      const col = cols[i];
      const resizer = col.querySelector('.resizer');
      this.createResizableColumn(col, resizer);
    }
  }

  createResizableColumn(col, resizer) {
    let x = 0;
    let w = 0;

    const mouseDownHandler = (e) => {
      x = e.clientX;
      const styles = window.getComputedStyle(col);
      w = parseInt(styles.width, 10);

      document.addEventListener('mousemove', mouseMoveHandler);
      document.addEventListener('mouseup', mouseUpHandler);
      resizer.classList.add('resizing');
    };

    const mouseMoveHandler = (e) => {
      const dx = e.clientX - x;
      const minWidth = 200;
      const maxWidth = col.querySelector('.blocks-sidebar') ? 600 : 9999;
      const newWidth = Math.max(minWidth, Math.min(maxWidth, w + dx));
      col.style.width = newWidth + 'px';
    };

    const mouseUpHandler = () => {
      document.removeEventListener('mousemove', mouseMoveHandler);
      document.removeEventListener('mouseup', mouseUpHandler);
      resizer.classList.remove('resizing');
    };

    resizer.addEventListener('mousedown', mouseDownHandler);
  }

  async loadBlocks() {
    try {
      const response = await fetch(API_BASE + '/blocks');
      const blocksData = await response.json();
      
      this.blocks = blocksData.map(block => ({
        id: block.id,
        title: block.title,
        page: block.page,
        file: block.file,
        order: block.order_num,
        status: block.status,
        data: typeof block.data === 'string' ? JSON.parse(block.data) : block.data
      }));
      
      this.blocks.sort((a, b) => a.order - b.order);
      this.renderBlocks();
    } catch (e) {
      this.log('Ошибка загрузки блоков: ' + e.message, 'error');
    }
  }

  renderBlocks() {
    const container = document.getElementById('blocks-list');
    container.innerHTML = this.blocks.map(block => `
      <div class="block-card ${block.status === 'hide' ? 'disabled' : ''} ${this.currentBlock?.id === block.id ? 'active' : ''}" data-id="${block.id}">
        <div class="block-header">
          <div>
            <span class="block-title">${block.title}</span>
            <span class="block-id" data-el-id="section-${block.id}">section-${block.id}</span>
          </div>
        </div>
        <div class="block-status">
          <span class="status-badge ${block.status}">${this.getStatusLabel(block.status)}</span>
        </div>
      </div>
    `).join('');
  }

  changeStatus(blockId, status) {
    const block = this.blocks.find(b => b.id === blockId);
    if (!block) return;

    block.status = status;
    if (block.data && block.data.section) {
      block.data.section.status = status;
    }
    
    // Update textarea if this block is open in editor
    if (this.currentBlock && this.currentBlock.id === blockId) {
      const textarea = document.getElementById('panel-editor');
      if (textarea) {
        textarea.value = JSON.stringify(block.data, null, 2);
      }
    }
    
    this.changes.set(block.id, block.data);
    this.renderBlocks();
    this.updateSaveButton();
  }

  getStatusLabel(status) {
    const labels = {
      'published': 'Опубликовано',
      'hide': 'Скрыто',
      'in_progress': 'В работе',
      'draft': 'Черновик'
    };
    return labels[status] || status;
  }

  bindEvents() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        this.switchView(item.dataset.view);
      });
    });

    document.getElementById('blocks-list').addEventListener('click', (e) => {
      const card = e.target.closest('.block-card');
      if (card) {
        this.openEditor(card.dataset.id);
      }
    });

    document.getElementById('blocks-list').addEventListener('change', (e) => {
      if (e.target.matches('.toggle-switch input')) {
        this.toggleStatus(e.target.dataset.id, e.target.checked);
      }
    });

    document.getElementById('save-btn').addEventListener('click', () => this.saveAllChanges());

    document.querySelectorAll('.deploy-card button').forEach(btn => {
      btn.addEventListener('click', () => this.deploy(btn.dataset.target));
    });

    // Banner handlers
    document.getElementById('add-banner-btn')?.addEventListener('click', () => this.addNewBanner());
    document.querySelector('[data-action="save-banner"]')?.addEventListener('click', () => this.saveBanner());
    document.querySelector('[data-action="delete-banner"]')?.addEventListener('click', () => this.deleteBanner());
    document.querySelector('[data-action="refresh-banner"]')?.addEventListener('click', () => {
      if (this.currentBanner) this.openBannerEditor(this.currentBanner.filename);
    });

    this.initUpload();
  }

  switchView(view) {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.view === view);
    });

    document.querySelectorAll('.admin-view').forEach(v => {
      v.classList.toggle('hidden', v.id !== `${view}-view`);
    });

    const titles = {
      'blocks': 'Управление блоками',
      'banners': 'Баннеры Hero',
      'files': 'Файлы',
      'settings': 'Настройки',
      'deploy': 'Деплой'
    };

    // Load banners when switching to banners view
    if (view === 'banners') {
      this.loadBanners();
    }
  }

  openEditor(blockId) {
    const block = this.blocks.find(b => b.id === blockId);
    if (!block) return;

    this.currentBlock = block;
    this.renderBlocks();

    const panel = document.getElementById('editor-panel');
    panel.innerHTML = `
      <div class="editor-header">
        <div class="editor-header-left">
          <span class="editor-title">${block.title}</span>
          <span class="block-id">${block.file}</span>
          <select class="status-select" data-id="${block.id}" onchange="window.cms.changeStatus('${block.id}', this.value)">
            <option value="published" ${block.status === 'published' ? 'selected' : ''}>Опубликовано</option>
            <option value="hide" ${block.status === 'hide' ? 'selected' : ''}>Скрыто</option>
            <option value="in_progress" ${block.status === 'in_progress' ? 'selected' : ''}>В работе</option>
            <option value="draft" ${block.status === 'draft' ? 'selected' : ''}>Черновик</option>
          </select>
        </div>
        <div class="editor-actions">
          <button class="btn btn-secondary btn-sm icon-only" data-action="refresh" title="Обновить из БД">↻</button>
          <a href="/" target="_blank" class="btn btn-secondary btn-sm icon-only" title="Превью">👁️</a>
          <button class="btn btn-primary btn-sm icon-only" data-action="save-edit" title="Сохранить">💾</button>
        </div>
      </div>
      <textarea class="panel-editor" id="panel-editor">${JSON.stringify(block.data, null, 2)}</textarea>
    `;

    const textarea = document.getElementById('panel-editor');
    textarea.addEventListener('input', () => {
      try {
        JSON.parse(textarea.value);
        textarea.style.borderColor = 'var(--accent-green)';
        this.updatePreview(blockId, textarea.value);
      } catch(e) {
        textarea.style.borderColor = 'var(--accent-red)';
      }
    });
    textarea.addEventListener('keydown', (e) => {
      if (e.key === 's' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        this.savePanelEdit();
      }
    });

    panel.querySelector('[data-action="save-edit"]').addEventListener('click', () => this.savePanelEdit());
    panel.querySelector('[data-action="refresh"]')?.addEventListener('click', () => this.refreshFromDb(block.id));
    textarea.focus();

    this.renderPreview(block);
  }

  renderPreview(block) {
    const previewPanel = document.getElementById('preview-panel');
    if (!previewPanel) return;

    const previewContent = previewPanel.querySelector('.preview-content');
    const templateSelect = document.getElementById('preview-template');
    const template = templateSelect ? templateSelect.value : 'default';
    
    const previewHtml = this.generateBlockPreview(block, template);
    
    previewContent.innerHTML = `<iframe srcdoc="${this.escapeHtml(previewHtml)}"></iframe>`;
  }

  getPreviewTemplate(template, content) {
    const templates = {
      default: (c) => `<div style="padding: 40px;">${c}</div>`,
      container: (c) => `<div class="container" style="max-width: 1200px; margin: 0 auto; padding: 40px 20px;">${c}</div>`,
      section: (c) => `<section style="padding: 60px 20px;">${c}</section>`,
      full: (c) => `<div style="padding: 60px 20px; width: 100%;">${c}</div>`
    };
    return (templates[template] || templates.default)(content);
  }

  generateBlockPreview(block, template = 'default') {
    const data = block.data;
    let html = '';

    if (data.section?.id === 'hero' && data.content) {
      const c = data.content;
      html = `
        <div style="min-height: 300px; background: ${c.background?.from || '#0d1117'}; display: flex; align-items: center; justify-content: center; padding: 40px;">
          <div style="text-align: center; max-width: 600px;">
            <h1 style="color: #fff; font-size: 48px; margin: 0 0 20px;">${c.title || ''}</h1>
            <p style="color: #8b949e; font-size: 18px;">${c.subtitle || ''}</p>
          </div>
        </div>
      `;
    } else if (data.section?.id === 'research' && data.content) {
      const c = data.content;
      const innerHtml = `
        <h2 style="color: #1a1a1a; font-size: 32px; margin: 0 0 16px;">${c.title || ''}</h2>
        <p style="color: #666; font-size: 16px;">${c.description || ''}</p>
      `;
      html = template === 'container' 
        ? `<div class="container" style="padding: 40px 20px; max-width: 1200px; margin: 0 auto;">${innerHtml}</div>`
        : `<div style="background: #fff; padding: 40px;">${innerHtml}</div>`;
    } else if (data.section?.id === 'services' && data.content) {
      const c = data.content;
      html = `
        <div style="min-height: 200px; background: #f5f5f5; padding: 40px;">
          <h2 style="color: #1a1a1a; font-size: 32px; margin: 0 0 16px;">${c.title || ''}</h2>
          <p style="color: #666; font-size: 16px;">${c.description || ''}</p>
        </div>
      `;
    } else if (data.section?.id === 'advantages' && data.content) {
      const c = data.content;
      html = `
        <div style="min-height: 200px; background: #fff; padding: 40px;">
          <h2 style="color: #1a1a1a; font-size: 32px; margin: 0 0 16px;">${c.title || ''}</h2>
          <p style="color: #666; font-size: 16px;">${c.description || ''}</p>
        </div>
      `;
    } else if (data.section?.id === 'partners' && data.content) {
      const c = data.content;
      html = `
        <div style="min-height: 200px; background: #f5f5f5; padding: 40px;">
          <h2 style="color: #1a1a1a; font-size: 32px; margin: 0 0 16px;">${c.title || ''}</h2>
          <p style="color: #666; font-size: 16px;">${c.description || ''}</p>
        </div>
      `;
    } else if (data.section?.id === 'tariffs' && data.content) {
      const c = data.content;
      html = `
        <div style="min-height: 200px; background: #fff; padding: 40px;">
          <h2 style="color: #1a1a1a; font-size: 32px; margin: 0 0 16px;">${c.title || ''}</h2>
          <p style="color: #666; font-size: 16px;">${c.description || ''}</p>
        </div>
      `;
    } else if (data.section?.id === 'contact' && data.content) {
      const c = data.content;
      html = `
        <div style="min-height: 200px; background: #f5f5f5; padding: 40px;">
          <h2 style="color: #1a1a1a; font-size: 32px; margin: 0 0 16px;">${c.title || ''}</h2>
          <p style="color: #666; font-size: 16px;">${c.description || ''}</p>
        </div>
      `;
    } else {
      html = `
        <div style="min-height: 200px; background: #f5f5f5; padding: 40px; display: flex; align-items: center; justify-content: center;">
          <p style="color: #666;">Превью для блока "${block.title}"</p>
        </div>
      `;
    }

    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{margin:0;font-family:system-ui,-apple-system,sans-serif;}</style></head><body>${html}</body></html>`;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  updatePreview(blockId, jsonString) {
    try {
      const data = JSON.parse(jsonString);
      const block = { ...this.currentBlock, data };
      this.renderPreview(block);
    } catch(e) {
    }
  }

  validateJson(value) {
    const statusEl = document.getElementById('editor-status');
    if (!statusEl) return true;
    try {
      JSON.parse(value);
      statusEl.className = 'editor-status valid';
      statusEl.innerHTML = '<span class="status-icon">✓</span><span class="status-text">Валидный JSON</span>';
      return true;
    } catch (e) {
      statusEl.className = 'editor-status invalid';
      statusEl.innerHTML = '<span class="status-icon">✗</span><span class="status-text">Ошибка: ' + e.message + '</span>';
      return false;
    }
  }

  savePanelEdit() {
    if (!this.currentBlock) return;
    const textarea = document.getElementById('panel-editor');
    const value = textarea.value;

    if (!this.validateJson(value)) {
        this.log('Исправьте ошибки в JSON', 'error');
      return;
    }

    try {
      const data = JSON.parse(value);
      this.currentBlock.data = data;
      this.changes.set(this.currentBlock.id, data);
      this.updateSaveButton();
      this.renderPreview(this.currentBlock);
      this.log('Изменения сохранены локально', 'success');
    } catch (e) {
        this.log('Ошибка JSON: ' + e.message, 'error');
    }
  }

  async refreshFromDb(blockId) {
    try {
      const response = await fetch(API_BASE + '/block/' + blockId);
      if (!response.ok) throw new Error('Not found');
      
      const blockData = await response.json();
      
      // API returns the full block with data field
      let data;
      if (typeof blockData.data === 'string') {
        data = JSON.parse(blockData.data);
      } else {
        data = blockData.data;
      }
      
      const textarea = document.getElementById('panel-editor');
      if (textarea) {
        textarea.value = JSON.stringify(data, null, 2);
      }
      
      this.currentBlock.data = data;
      this.changes.delete(blockId);
      this.updateSaveButton();
      this.renderPreview(this.currentBlock);
      
      this.log('Обновлено из базы: ' + blockId, 'success');
    } catch (e) {
      this.log('Ошибка обновления: ' + e.message, 'error');
    }
  }

  toggleStatus(blockId, enabled) {
    const block = this.blocks.find(b => b.id === blockId);
    if (!block) return;

    block.status = enabled ? 'published' : 'hide';
    if (block.data && block.data.section) {
      block.data.section.status = block.status;
    }
    
    // Update textarea if this block is open in editor
    if (this.currentBlock && this.currentBlock.id === blockId) {
      const textarea = document.getElementById('panel-editor');
      if (textarea) {
        textarea.value = JSON.stringify(block.data, null, 2);
      }
    }
    
    this.changes.set(block.id, block.data);
    this.renderBlocks();
    this.updateSaveButton();
  }

  updateSaveButton() {
    const btn = document.getElementById('save-btn');
    btn.disabled = this.changes.size === 0;
    btn.textContent = this.changes.size > 0 
      ? `💾 Сохранить (${this.changes.size})` 
      : '💾 Сохранить';
  }

  async saveAllChanges() {
    if (this.changes.size === 0) return;

    this.log(`Сохранение ${this.changes.size} блоков...`, 'info');

    for (const [blockId, data] of this.changes) {
      try {
        const response = await fetch(API_BASE + '/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: blockId, data })
        });

        if (!response.ok) throw new Error('Save failed');
        this.log(`✅ Сохранен: ${blockId}`, 'success');
      } catch (e) {
        this.log(`❌ Ошибка сохранения ${blockId}: ${e.message}`, 'error');
        return;
      }
    }

    this.changes.clear();
    this.updateSaveButton();
    this.log('✅ Все изменения сохранены в базу!', 'success');
    
    await this.loadBlocks();
    
    if (this.currentBlock) {
      const updatedBlock = this.blocks.find(b => b.id === this.currentBlock.id);
      if (updatedBlock) {
        this.renderPreview(updatedBlock);
      }
    }
  }

  initUpload() {
    const zone = document.getElementById('upload-zone');
    const input = document.getElementById('file-input');

    if (!zone || !input) return;

    zone.addEventListener('click', () => input.click());
    
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('dragover');
    });

    zone.addEventListener('dragleave', () => {
      zone.classList.remove('dragover');
    });

    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('dragover');
      this.handleFiles(e.dataTransfer.files);
    });

    input.addEventListener('change', () => {
      this.handleFiles(input.files);
    });
  }

  async handleFiles(files) {
    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);

      try {
        const response = await fetch(API_BASE + '/upload', {
          method: 'POST',
          body: formData
        });

        if (response.ok) {
          this.log(`Файл ${file.name} загружен`, 'success');
        }
      } catch (e) {
        this.log(`Ошибка загрузки ${file.name}: ${e.message}`, 'error');
      }
    }
  }

  async deploy(target) {
    const logEl = document.getElementById('deploy-log pre');
    const log = (msg, type = 'info') => {
      logEl.innerHTML += `<span class="${type}">${msg}</span>\n`;
      logEl.parentElement.scrollTop = logEl.parentElement.scrollHeight;
    };

    logEl.innerHTML = '';
    log(`🚀 Начинаем деплой на ${target}...`);

    try {
      const response = await fetch(API_BASE + '/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target })
      });

      const result = await response.json();
      
      if (result.success) {
        log(`✅ Деплой завершён!`, 'success');
        log(`🌐 ${result.url}`, 'success');
      } else {
        log(`❌ Ошибка: ${result.error}`, 'error');
      }
    } catch (e) {
      log(`❌ Ошибка: ${e.message}`, 'error');
      log(`💡 Для деплоя используйте: sh devops.sh → опция ${target === 'prod' ? '9' : '10'}`, 'info');
    }
  }

  // Banner Management (CRUD)
  async loadBanners() {
    try {
      const response = await fetch(API_BASE + '/banners');
      const banners = await response.json();
      
      this.banners = banners;
      this.renderBannerList();
    } catch (e) {
      this.log('Ошибка загрузки баннеров: ' + e.message, 'error');
    }
  }

  renderBannerList() {
    const container = document.getElementById('banners-list');
    if (!container) return;
    
    container.innerHTML = this.banners.map(banner => `
      <div class="block-card ${this.currentBanner?.filename === banner.filename ? 'active' : ''}" data-filename="${banner.filename}">
        <div class="block-header">
          <div>
            <span class="block-title">${banner.icon} ${banner.title}</span>
            <span class="block-id">${banner.filename}</span>
          </div>
        </div>
        <div class="block-status">
          <span class="status-badge ${banner.status}">${banner.status === 'published' ? 'Опубликовано' : 'Скрыто'}</span>
        </div>
      </div>
    `).join('');
    
    // Bind click events
    container.querySelectorAll('.block-card').forEach(card => {
      card.addEventListener('click', () => this.openBannerEditor(card.dataset.filename));
    });
  }

  openBannerEditor(filename) {
    const banner = this.banners.find(b => b.filename === filename);
    if (!banner) return;
    
    this.currentBanner = { ...banner };
    
    // Update UI
    document.getElementById('banner-editor-title').textContent = banner.title;
    document.getElementById('banner-file-name').textContent = filename;
    document.getElementById('banner-status-select').value = banner.status;
    document.getElementById('banner-editor').value = JSON.stringify(banner, null, 2);
    document.getElementById('banner-editor').disabled = false;
    
    // Update preview
    this.renderBannerPreview(banner);
    
    // Update active state
    this.renderBannerList();
    
    // Bind editor events
    const textarea = document.getElementById('banner-editor');
    textarea.oninput = () => {
      try {
        const data = JSON.parse(textarea.value);
        textarea.style.borderColor = 'var(--accent-green)';
        this.renderBannerPreview(data);
      } catch(e) {
        textarea.style.borderColor = 'var(--accent-red)';
      }
    };
    
    textarea.onkeydown = (e) => {
      if (e.key === 's' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        this.saveBanner();
      }
    };
  }

  renderBannerPreview(banner) {
    const preview = document.querySelector('#banner-preview-panel .preview-content');
    if (!preview) return;
    
    const html = `
      <div style="padding: 20px; background: #161b22; border-radius: 8px;">
        <div style="text-align: center; margin-bottom: 12px; font-size: 32px;">${banner.icon || '🎯'}</div>
        <div style="text-align: center; font-size: 12px; color: #58a6ff; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">${banner.title || ''}</div>
        <div style="text-align: center; font-size: 14px; color: #c9d1d9; line-height: 1.6; margin-bottom: 8px;">${banner.text || ''}</div>
        <div style="text-align: center; font-size: 11px; color: #8b949e; font-style: italic;">${banner.source || ''}</div>
      </div>
    `;
    preview.innerHTML = html;
  }

  changeBannerStatus(status) {
    if (!this.currentBanner) return;
    this.currentBanner.status = status;
    
    // Update textarea
    const textarea = document.getElementById('banner-editor');
    try {
      const data = JSON.parse(textarea.value);
      data.status = status;
      textarea.value = JSON.stringify(data, null, 2);
    } catch(e) {}
    
    this.renderBannerPreview({ ...this.currentBanner });
  }

  async saveBanner() {
    if (!this.currentBanner) return;
    
    const textarea = document.getElementById('banner-editor');
    let data;
    try {
      data = JSON.parse(textarea.value);
    } catch(e) {
      this.log('Ошибка JSON: ' + e.message, 'error');
      return;
    }
    
    const payload = {
      id: 'banner_' + this.currentBanner.filename,
      filename: this.currentBanner.filename,
      data: data
    };
    
    try {
      const response = await fetch(API_BASE + '/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (response.ok) {
        this.log('✅ Баннер сохранён: ' + this.currentBanner.filename, 'success');
        this.loadBanners();
      }
    } catch (e) {
      this.log('Ошибка: ' + e.message, 'error');
    }
  }

  async addNewBanner() {
    const num = this.banners.length + 1;
    const filename = String(num).padStart(2, '0') + '_new_banner.json';
    
    const newBanner = {
      id: 'new_banner',
      title: 'Новый баннер',
      text: 'Текст баннера',
      source: 'Источник, 2024',
      icon: '🎯',
      order: num,
      status: 'published',
      filename: filename
    };
    
    const payload = {
      id: 'banner_' + filename,
      filename: filename,
      data: newBanner
    };
    
    try {
      const response = await fetch(API_BASE + '/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (response.ok) {
        this.log('✅ Создан новый баннер', 'success');
        await this.loadBanners();
        this.openBannerEditor(filename);
      }
    } catch (e) {
      this.log('Ошибка: ' + e.message, 'error');
    }
  }

  async deleteBanner() {
    if (!this.currentBanner) return;
    if (!confirm('Удалить баннер ' + this.currentBanner.filename + '?')) return;
    
    // Hide instead of delete
    const textarea = document.getElementById('banner-editor');
    try {
      const data = JSON.parse(textarea.value);
      data.status = 'hide';
      
      const payload = {
        id: 'banner_' + this.currentBanner.filename,
        filename: this.currentBanner.filename,
        data: data
      };
      
      await fetch(API_BASE + '/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      this.log('✅ Баннер скрыт', 'success');
      this.currentBanner = null;
      document.getElementById('banner-editor').value = '';
      document.getElementById('banner-editor').disabled = true;
      document.getElementById('banner-editor-title').textContent = 'Выберите баннер';
      document.getElementById('banner-file-name').textContent = '';
      this.loadBanners();
    } catch (e) {
      this.log('Ошибка: ' + e.message, 'error');
    }
  }

  showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: #3fb950;
      color: white;
      padding: 12px 20px;
      border-radius: 6px;
      z-index: 2000;
      animation: fadeIn 0.3s;
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.cms = new CMS();
});
