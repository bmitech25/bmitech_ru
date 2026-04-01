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
    
    // Check URL hash for initial view
    const hashView = location.hash.slice(1);
    if (hashView) {
      this.switchView(hashView);
    }
    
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
      'disabled': 'Скрыто',
      'in_progress': 'В работе',
      'draft': 'Черновик'
    };
    return labels[status] || status;
  }

  bindEvents() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const view = item.dataset.view;
        this.switchView(view);
        history.pushState({ view }, '', `#${view}`);
      });
    });

    window.addEventListener('popstate', (e) => {
      const view = e.state?.view || location.hash.slice(1) || 'blocks';
      this.switchView(view);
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

    // Export handler
    document.getElementById('export-btn')?.addEventListener('click', () => this.exportToWeb());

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
    
    // Render icons when switching to files view
    if (view === 'files') {
      this.renderIcons();
    }
  }

  openEditor(blockId) {
    const block = this.blocks.find(b => b.id === blockId);
    if (!block) return;

    this.currentBlock = block;
    this.renderBlocks();

    const panel = document.getElementById('editor-panel');
    
    // Keep badges editor but rebuild the editor content
    const badgesEditor = document.getElementById('block-badges-editor');
    const badgesList = document.getElementById('block-badges-list');
    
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
        </div>
      </div>
      <textarea class="panel-editor" id="panel-editor">${JSON.stringify(block.data, null, 2)}</textarea>
      <div class="badges-editor" id="block-badges-editor">
        <div class="badges-editor-header">
          <span class="badges-editor-title">🏷️ Бейджи (статистика)</span>
          <button class="btn btn-secondary btn-sm" onclick="window.cms.addBlockBadge()">+ Добавить</button>
        </div>
        <div class="badges-list" id="block-badges-list"></div>
      </div>
      ${block.data?.section?.id === 'partners' ? `
      <div class="images-helper" id="images-helper">
        <div class="images-helper-header">
          <span class="images-helper-title">🖼️ Изображения партнёров</span>
          <button class="btn btn-secondary btn-sm" onclick="window.cms.refreshImages()">↻ Обновить</button>
        </div>
        <div class="images-list" id="images-list">
          <div class="image-item" onclick="window.cms.insertImageUrl('/images/logos/fsi.svg')">
            <img src="/images/logos/fsi.svg" alt="ФСИ">
            <span>fsi.svg</span>
          </div>
          <div class="image-item" onclick="window.cms.insertImageUrl('/images/logos/mipt.svg')">
            <img src="/images/logos/mipt.svg" alt="МФТИ">
            <span>mipt.svg</span>
          </div>
        </div>
        <p class="images-helper-hint">💡 Добавьте поле <code>logoImage</code> в JSON партнёра:</p>
        <pre class="image-example">"logoImage": {
  "src": "/images/logos/имя.svg",
  "alt": "Название",
  "width": 60,
  "height": 60
}</pre>
      </div>
      ` : ''}
    `;

    // Render badges for this block
    this.renderBlockBadges();

    const textarea = document.getElementById('panel-editor');
    textarea.addEventListener('input', () => {
      try {
        JSON.parse(textarea.value);
        textarea.style.borderColor = 'var(--accent-green)';
        this.updatePreview(blockId, textarea.value);
        this.renderBlockBadges();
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

    panel.querySelector('[data-action="refresh"]')?.addEventListener('click', () => this.refreshFromDb(block.id));
    textarea.focus();

    this.renderPreview(block);
  }

  renderBlockBadges() {
    const container = document.getElementById('block-badges-list');
    if (!container || !this.currentBlock) return;

    const data = this.currentBlock.data;
    let badges = [];

    // Get badges from content.badges (hero) or content.subsections[].facts (research)
    if (data.content?.badges) {
      badges = data.content.badges;
    } else if (data.content?.subsections) {
      // For research section, collect facts as badges
      data.content.subsections.forEach(sub => {
        if (sub.facts) {
          badges = badges.concat(sub.facts.map(f => typeof f === 'string' ? f : f));
        }
      });
    }

    if (badges.length === 0) {
      container.innerHTML = '<div class="badges-empty">Нет бейджей для этого блока. Добавьте в JSON поле content.badges</div>';
      return;
    }

    container.innerHTML = badges.map((badge, index) => {
      const val = typeof badge === 'string' ? badge : (badge.value || '');
      const label = typeof badge === 'string' ? '' : (badge.label || '');
      return `
      <div class="badge-item" data-index="${index}">
        <input type="text" class="badge-value-input" value="${val}" placeholder="Значение" onchange="window.cms.updateBlockBadge(${index}, this.value)">
        <button class="btn-remove-badge" onclick="window.cms.removeBlockBadge(${index})" title="Удалить">×</button>
      </div>
    `}).join('');
  }

  addBlockBadge() {
    if (!this.currentBlock) return;
    
    const textarea = document.getElementById('panel-editor');
    try {
      const data = JSON.parse(textarea.value);
      if (!data.content) data.content = {};
      if (!data.content.badges) data.content.badges = [];
      
      data.content.badges.push("Новый бейдж");
      textarea.value = JSON.stringify(data, null, 2);
      
      this.currentBlock.data = data;
      this.renderBlockBadges();
      this.renderPreview(this.currentBlock);
    } catch(e) {
      this.log('Ошибка JSON: ' + e.message, 'error');
    }
  }

  removeBlockBadge(index) {
    if (!this.currentBlock) return;
    
    const textarea = document.getElementById('panel-editor');
    try {
      const data = JSON.parse(textarea.value);
      if (!data.content?.badges) return;
      
      data.content.badges.splice(index, 1);
      textarea.value = JSON.stringify(data, null, 2);
      
      this.currentBlock.data = data;
      this.renderBlockBadges();
      this.renderPreview(this.currentBlock);
    } catch(e) {
      this.log('Ошибка JSON: ' + e.message, 'error');
    }
  }

  updateBlockBadge(index, value) {
    if (!this.currentBlock) return;
    
    const textarea = document.getElementById('panel-editor');
    try {
      const data = JSON.parse(textarea.value);
      if (!data.content?.badges || !data.content.badges[index]) return;
      
      data.content.badges[index] = value;
      textarea.value = JSON.stringify(data, null, 2);
      
      this.currentBlock.data = data;
      this.renderPreview(this.currentBlock);
    } catch(e) {
      this.log('Ошибка JSON: ' + e.message, 'error');
    }
  }

  insertImageUrl(url) {
    const textarea = document.getElementById('panel-editor');
    if (!textarea || !this.currentBlock) return;
    
    try {
      const data = JSON.parse(textarea.value);
      if (!data.content?.items) {
        this.log('Нет массива items для добавления изображения', 'warning');
        return;
      }
      
      // Prompt for partner selection
      const partnerIndex = prompt(`Введите номер партнёра (1-${data.content.items.length}):`);
      const idx = parseInt(partnerIndex) - 1;
      
      if (isNaN(idx) || idx < 0 || idx >= data.content.items.length) {
        this.log('Неверный номер партнёра', 'error');
        return;
      }
      
      // Add logoImage to the partner
      if (!data.content.items[idx].logoImage) {
        data.content.items[idx].logoImage = {};
      }
      data.content.items[idx].logoImage.src = url;
      data.content.items[idx].logoImage.alt = data.content.items[idx].name || '';
      data.content.items[idx].logoImage.width = 60;
      data.content.items[idx].logoImage.height = 60;
      
      textarea.value = JSON.stringify(data, null, 2);
      this.currentBlock.data = data;
      this.renderPreview(this.currentBlock);
      this.log(`Изображение добавлено к партнёру: ${data.content.items[idx].name}`, 'success');
    } catch(e) {
      this.log('Ошибка JSON: ' + e.message, 'error');
    }
  }

  async refreshImages() {
    const container = document.getElementById('images-list');
    if (!container) return;
    
    container.innerHTML = '<p style="color: var(--text-secondary); font-size: 12px;">Загрузка...</p>';
    
    try {
      const response = await fetch('/admin/api/images');
      if (!response.ok) throw new Error('Failed to fetch');
      const images = await response.json();
      
      container.innerHTML = images.map(img => `
        <div class="image-item" onclick="window.cms.insertImageUrl('${img}')">
          <img src="${img}" alt="${img.split('/').pop()}">
          <span>${img.split('/').pop()}</span>
        </div>
      `).join('');
    } catch(e) {
      container.innerHTML = '<p style="color: var(--accent-red); font-size: 12px;">Не удалось загрузить изображения</p>';
    }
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
      const badgesHtml = c.badges && c.badges.length > 0
        ? `<div style="display: flex; gap: 8px; justify-content: center; margin: 16px 0; flex-wrap: wrap;">
             ${c.badges.map(b => {
               const val = typeof b === 'string' ? b : (b.value || '');
               const label = typeof b === 'string' ? '' : (b.label || '');
               return `
               <div style="padding: 8px 12px; background: rgba(88,166,255,0.1); border: 1px solid rgba(88,166,255,0.3); border-radius: 8px; text-align: center;">
                 <div style="font-family: monospace; font-size: 18px; font-weight: 700; color: #58a6ff;">${val}</div>
                 ${label ? `<div style="font-size: 10px; color: #8b949e; margin-top: 2px;">${label}</div>` : ''}
               </div>
             `}).join('')}
           </div>`
        : '';
      
      html = `
        <div style="min-height: 300px; background: ${c.background?.from || '#0d1117'}; display: flex; align-items: center; justify-content: center; padding: 40px;">
          <div style="text-align: center; max-width: 600px;">
            <h1 style="color: #fff; font-size: 48px; margin: 0 0 20px;">${c.title || ''}</h1>
            <p style="color: #8b949e; font-size: 18px;">${c.subtitle || ''}</p>
            ${badgesHtml}
          </div>
        </div>
      `;
    } else if (data.section?.id === 'research' && data.content) {
      const c = data.content;
      // Collect facts from subsections as badges
      let allFacts = [];
      if (c.subsections) {
        c.subsections.forEach(sub => {
          if (sub.facts) allFacts = allFacts.concat(sub.facts);
        });
      }
      const factsHtml = allFacts.length > 0
        ? `<div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px;">
             ${allFacts.map(f => `<span style="padding: 4px 10px; background: rgba(248,81,73,0.1); border: 1px solid rgba(248,81,73,0.3); border-radius: 6px; font-size: 12px; color: #f85149;">${f}</span>`).join('')}
           </div>`
        : '';
      const innerHtml = `
        <h2 style="color: #1a1a1a; font-size: 32px; margin: 0 0 16px;">${c.heading || c.title || ''}</h2>
        <p style="color: #666; font-size: 16px;">${c.subtitle || c.description || ''}</p>
        ${factsHtml}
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
    
    // Sync status from dropdown to JSON before saving
    const statusSelect = document.querySelector(`.status-select[data-id="${this.currentBlock.id}"]`);
    if (statusSelect && textarea) {
      try {
        const data = JSON.parse(textarea.value);
        if (data.section) {
          data.section.status = statusSelect.value;
        }
        this.currentBlock.status = statusSelect.value;
        textarea.value = JSON.stringify(data, null, 2);
      } catch(e) {}
    }
    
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
      this.renderBlocks();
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

    // Sync status from dropdowns to changes map before saving
    document.querySelectorAll('.status-select').forEach(select => {
      const blockId = select.dataset.id;
      const block = this.blocks.find(b => b.id === blockId);
      if (block && this.changes.has(blockId)) {
        const newStatus = select.value;
        block.status = newStatus;
        if (block.data?.section) {
          block.data.section.status = newStatus;
        }
        this.changes.set(blockId, block.data);
      }
    });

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

  async importFromFiles() {
    if (!confirm('Импортировать данные из файлов? Текущие изменения в БД будут перезаписаны.')) return;
    
    try {
      this.log('📥 Импорт из файлов...', 'info');
      
      const response = await fetch(API_BASE + '/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      const result = await response.json();
      
      if (result.success) {
        this.log(`✅ Импортировано: ${result.imported.join(', ')}`, 'success');
        await this.loadBlocks();
        
        if (this.currentBlock) {
          const updatedBlock = this.blocks.find(b => b.id === this.currentBlock.id);
          if (updatedBlock) {
            this.openEditor(updatedBlock.id);
          }
        }
      }
    } catch (e) {
      this.log('Ошибка импорта: ' + e.message, 'error');
    }
  }

  async addNewBlock() {
    const blockId = prompt('Введите ID блока (латиницей, например: features):');
    if (!blockId) return;
    
    const title = prompt('Введите название блока:');
    if (!title) return;
    
    const newBlockData = {
      section: {
        id: blockId,
        title: title,
        order: Object.keys(this.blocks).length + 1,
        status: 'draft',
        page: 'home'
      },
      content: {
        heading: title,
        description: 'Описание раздела'
      },
      seo: {
        visible: true,
        title: `${title} — BMITECH`,
        description: ''
      }
    };
    
    try {
      this.log(`Создание блока: ${blockId}...`, 'info');
      
      const response = await fetch(API_BASE + '/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: blockId, data: newBlockData })
      });
      
      if (response.ok) {
        this.log(`✅ Блок ${blockId} создан`, 'success');
        await this.loadBlocks();
        this.openEditor(blockId);
      }
    } catch (e) {
      this.log('Ошибка: ' + e.message, 'error');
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
      this.initBannersResize();
    } catch (e) {
      this.log('Ошибка загрузки баннеров: ' + e.message, 'error');
    }
  }

  initBannersResize() {
    const table = document.getElementById('banners-table');
    if (!table) return;

    const cols = table.querySelectorAll('th');
    
    for (let i = 0; i < cols.length - 1; i++) {
      const col = cols[i];
      const resizer = col.querySelector('.resizer');
      if (resizer) {
        this.createResizableColumn(col, resizer);
      }
    }
  }

  renderBannerList() {
    const container = document.getElementById('banners-list');
    if (!container) return;
    
    container.innerHTML = this.banners.map(banner => `
      <div class="block-card ${this.currentBanner?.filename === banner.filename ? 'active' : ''}" data-filename="${banner.filename}">
        <div class="block-header">
          <div>
            <span class="block-title">${banner.title}</span>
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
    
    // Render badges editor
    this.renderBadgesEditor(banner.badges || []);
    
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
        this.renderBadgesEditor(data.badges || []);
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
    
    const badgesHtml = banner.badges && banner.badges.length > 0
      ? `<div style="display: flex; gap: 8px; justify-content: center; margin-top: 12px; flex-wrap: wrap;">
           ${banner.badges.map(b => {
             const val = typeof b === 'string' ? b : (b.value || b.label || '');
             return `<span style="padding: 2px 8px; background: rgba(88,166,255,0.2); border: 1px solid #58a6ff; border-radius: 4px; font-size: 11px; color: #58a6ff;">${val}</span>`;
           }).join('')}
         </div>`
      : '';
    
    const html = `
      <div style="padding: 20px; background: #161b22; border-radius: 8px;">
        <div style="text-align: center; font-size: 12px; color: #58a6ff; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">${banner.title || ''}</div>
        <div style="text-align: center; font-size: 14px; color: #c9d1d9; line-height: 1.6; margin-bottom: 8px;">${banner.text || ''}</div>
        ${badgesHtml}
        <div style="text-align: center; font-size: 11px; color: #8b949e; font-style: italic; margin-top: 12px;">${banner.source || ''}</div>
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
    
    // Update badge in list
    const card = document.querySelector(`#banners-list .block-card[data-filename="${this.currentBanner.filename}"]`);
    if (card) {
      const badge = card.querySelector('.status-badge');
      if (badge) {
        badge.className = `status-badge ${status}`;
        badge.textContent = status === 'published' ? 'Опубликовано' : 'Скрыто';
      }
    }
    
    // Update banner in array
    const bannerIndex = this.banners.findIndex(b => b.filename === this.currentBanner.filename);
    if (bannerIndex >= 0) {
      this.banners[bannerIndex].status = status;
    }
    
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
      order: num,
      status: 'published',
      badges: [],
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

  // ============================================
  // BADGES MANAGEMENT
  // ============================================
  
  renderBadgesEditor(badges = []) {
    const container = document.getElementById('badges-list');
    if (!container) return;
    
    if (badges.length === 0) {
      container.innerHTML = '<div class="badges-empty">Нет бейджей. Нажмите "+ Добавить" чтобы создать.</div>';
      return;
    }
    
    container.innerHTML = badges.map((badge, index) => {
      const val = typeof badge === 'string' ? badge : (badge.value || '');
      const label = typeof badge === 'string' ? '' : (badge.label || '');
      return `
      <div class="badge-item" data-index="${index}">
        <input type="text" class="badge-value-input" value="${val}" placeholder="Значение (например: 1,9 млрд)" onchange="window.cms.updateBadge(${index}, 'value', this.value)">
        <input type="text" class="badge-label-input" value="${label}" placeholder="Подпись (например: с избыточным весом)" onchange="window.cms.updateBadge(${index}, 'label', this.value)">
        <button class="btn-remove-badge" onclick="window.cms.removeBadge(${index})" title="Удалить">×</button>
      </div>
    `}).join('');
  }
  
  addBadge() {
    if (!this.currentBanner) return;
    
    const textarea = document.getElementById('banner-editor');
    try {
      const data = JSON.parse(textarea.value);
      if (!data.badges) data.badges = [];
      
      data.badges.push({ value: '', label: '' });
      textarea.value = JSON.stringify(data, null, 2);
      
      this.renderBadgesEditor(data.badges);
      this.renderBannerPreview(data);
    } catch(e) {
      this.log('Ошибка JSON: ' + e.message, 'error');
    }
  }
  
  removeBadge(index) {
    if (!this.currentBanner) return;
    
    const textarea = document.getElementById('banner-editor');
    try {
      const data = JSON.parse(textarea.value);
      if (!data.badges) return;
      
      data.badges.splice(index, 1);
      textarea.value = JSON.stringify(data, null, 2);
      
      this.renderBadgesEditor(data.badges);
      this.renderBannerPreview(data);
    } catch(e) {
      this.log('Ошибка JSON: ' + e.message, 'error');
    }
  }
  
  updateBadge(index, field, value) {
    if (!this.currentBanner) return;
    
    const textarea = document.getElementById('banner-editor');
    try {
      const data = JSON.parse(textarea.value);
      if (!data.badges || !data.badges[index]) return;
      
      // Convert string to object if needed
      if (typeof data.badges[index] === 'string') {
        const oldVal = data.badges[index];
        data.badges[index] = { value: oldVal, label: '' };
      }
      
      data.badges[index][field] = value;
      textarea.value = JSON.stringify(data, null, 2);
      
      this.renderBannerPreview(data);
    } catch(e) {
      this.log('Ошибка JSON: ' + e.message, 'error');
    }
  }

  async exportToWeb() {
    this.log('📦 Экспорт src/content → web/content...', 'info');
    
    try {
      const response = await fetch(API_BASE + '/export');
      const result = await response.json();
      
      if (result.success) {
        this.log('✅ ' + result.message, 'success');
        alert('Экспорт завершён!\n' + result.message);
      } else {
        this.log('❌ Ошибка экспорта', 'error');
      }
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

  // ============================================
  // ICONS CRUD
  // ============================================
  
  getDefaultIcons() {
    return {
      code: {
        name: 'code',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline><animate attributeName="stroke-dashoffset" from="44" to="0" dur="2s" repeatCount="indefinite"/></svg>',
        category: 'ui'
      },
      rocket: {
        name: 'rocket',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><animateTransform attributeName="transform" type="translate" values="0 0; 0 -2; 0 0" dur="2s" repeatCount="indefinite"/></svg>',
        category: 'animated'
      },
      calendar: {
        name: 'calendar',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><circle cx="12" cy="15" r="1.5" fill="currentColor"><animate attributeName="r" values="1.5;2;1.5" dur="1.5s" repeatCount="indefinite"/></circle></svg>',
        category: 'animated'
      },
      brain: {
        name: 'brain',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10" stroke-dasharray="2 2"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="5" r="1.5" fill="currentColor"><animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite"/></circle><circle cx="18" cy="9" r="1.5" fill="currentColor"><animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" begin="0.3s"/></circle><circle cx="18" cy="15" r="1.5" fill="currentColor"><animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" begin="0.6s"/></circle><circle cx="12" cy="19" r="1.5" fill="currentColor"><animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" begin="0.9s"/></circle><circle cx="6" cy="15" r="1.5" fill="currentColor"><animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" begin="1.2s"/></circle><circle cx="6" cy="9" r="1.5" fill="currentColor"><animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" begin="1.5s"/></circle><line x1="12" y1="12" x2="12" y2="2" stroke-width="2"><animateTransform attributeName="transform" type="rotate" values="0 12 12;360 12 12" dur="3s" repeatCount="indefinite"/></line><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1"><animate attributeName="r" values="3;10;3" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0;0.8" dur="2s" repeatCount="indefinite"/></circle></svg>',
        category: 'animated'
      },
      target: {
        name: 'target',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="8" stroke-dasharray="4 4"><animateTransform attributeName="transform" type="rotate" values="0 12 12;360 12 12" dur="8s" repeatCount="indefinite"/></circle></svg>',
        category: 'animated'
      },
      chart: {
        name: 'chart',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><circle cx="18" cy="7" r="2" fill="currentColor"><animate attributeName="cy" values="7;5;7" dur="2s" repeatCount="indefinite"/></circle></svg>',
        category: 'animated'
      },
      users: {
        name: 'users',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="1.5" fill="currentColor" opacity="0.5"/><circle cx="12" cy="3" r="2" fill="currentColor" opacity="0.8"/><circle cx="20.5" cy="8.5" r="2" fill="currentColor" opacity="0.8"/><circle cx="17.5" cy="18.5" r="2" fill="currentColor" opacity="0.8"/><circle cx="6.5" cy="18.5" r="2" fill="currentColor" opacity="0.8"/><circle cx="3.5" cy="8.5" r="2" fill="currentColor" opacity="0.8"/><line x1="12" y1="3" x2="20.5" y2="8.5" stroke-dasharray="1 2" stroke-width="0.8"/><line x1="20.5" y1="8.5" x2="17.5" y2="18.5" stroke-dasharray="1 2" stroke-width="0.8"/><line x1="17.5" y1="18.5" x2="6.5" y2="18.5" stroke-dasharray="1 2" stroke-width="0.8"/><line x1="6.5" y1="18.5" x2="3.5" y2="8.5" stroke-dasharray="1 2" stroke-width="0.8"/><line x1="3.5" y1="8.5" x2="12" y2="3" stroke-dasharray="1 2" stroke-width="0.8"/><line x1="12" y1="4.5" x2="12" y2="11" stroke-dasharray="1 1.5" stroke-width="0.5" opacity="0.4"/><line x1="19" y1="9" x2="13" y2="11.5" stroke-dasharray="1 1.5" stroke-width="0.5" opacity="0.4"/><line x1="16.5" y1="17" x2="12.5" y2="12.5" stroke-dasharray="1 1.5" stroke-width="0.5" opacity="0.4"/><line x1="8.5" y1="17" x2="11.5" y2="12.5" stroke-dasharray="1 1.5" stroke-width="0.5" opacity="0.4"/><line x1="5" y1="9" x2="11" y2="11.5" stroke-dasharray="1 1.5" stroke-width="0.5" opacity="0.4"/><circle r="0.8" fill="currentColor"><animateMotion dur="1.5s" repeatCount="indefinite" path="M12,3 L20.5,8.5"/><animate attributeName="opacity" values="0;1;1;0" dur="1.5s" repeatCount="indefinite"/></circle><circle r="0.8" fill="currentColor"><animateMotion dur="1.5s" repeatCount="indefinite" begin="0.3s" path="M20.5,8.5 L17.5,18.5"/><animate attributeName="opacity" values="0;1;1;0" dur="1.5s" repeatCount="indefinite" begin="0.3s"/></circle><circle r="0.8" fill="currentColor"><animateMotion dur="1.5s" repeatCount="indefinite" begin="0.6s" path="M17.5,18.5 L6.5,18.5"/><animate attributeName="opacity" values="0;1;1;0" dur="1.5s" repeatCount="indefinite" begin="0.6s"/></circle><circle r="0.8" fill="currentColor"><animateMotion dur="1.5s" repeatCount="indefinite" begin="0.9s" path="M6.5,18.5 L3.5,8.5"/><animate attributeName="opacity" values="0;1;1;0" dur="1.5s" repeatCount="indefinite" begin="0.9s"/></circle><circle r="0.8" fill="currentColor"><animateMotion dur="1.5s" repeatCount="indefinite" begin="1.2s" path="M3.5,8.5 L12,3"/><animate attributeName="opacity" values="0;1;1;0" dur="1.5s" repeatCount="indefinite" begin="1.2s"/></circle><circle cx="12" cy="3" r="2" fill="none" stroke="currentColor" stroke-width="0.5"><animate attributeName="r" values="2;3.5;2" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite"/></circle><circle cx="20.5" cy="8.5" r="2" fill="none" stroke="currentColor" stroke-width="0.5"><animate attributeName="r" values="2;3.5;2" dur="2s" repeatCount="indefinite" begin="0.4s"/><animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" begin="0.4s"/></circle><circle cx="17.5" cy="18.5" r="2" fill="none" stroke="currentColor" stroke-width="0.5"><animate attributeName="r" values="2;3.5;2" dur="2s" repeatCount="indefinite" begin="0.8s"/><animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" begin="0.8s"/></circle><circle cx="6.5" cy="18.5" r="2" fill="none" stroke="currentColor" stroke-width="0.5"><animate attributeName="r" values="2;3.5;2" dur="2s" repeatCount="indefinite" begin="1.2s"/><animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" begin="1.2s"/></circle><circle cx="3.5" cy="8.5" r="2" fill="none" stroke="currentColor" stroke-width="0.5"><animate attributeName="r" values="2;3.5;2" dur="2s" repeatCount="indefinite" begin="1.6s"/><animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" begin="1.6s"/></circle></svg>',
        category: 'animated'
      },
      link: {
        name: 'link',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/><circle cx="12" cy="12" r="1" fill="currentColor"><animate attributeName="r" values="1;1.5;1" dur="1.5s" repeatCount="indefinite"/></circle></svg>',
        category: 'animated'
      },
      network: {
        name: 'network',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><line x1="12" y1="7" x2="5" y2="17"/><line x1="12" y1="7" x2="19" y2="17"/><line x1="5" y1="19" x2="19" y2="19"/></svg>',
        category: 'ui'
      },
      radar: {
        name: 'radar',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><line x1="12" y1="12" x2="12" y2="2"><animateTransform attributeName="transform" type="rotate" values="0 12 12;360 12 12" dur="4s" repeatCount="indefinite"/></line></svg>',
        category: 'animated'
      },
      wave: {
        name: 'wave',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h2l2-6 3 12 3-8 2 4h7"><animate attributeName="d" values="M2 12h2l2-6 3 12 3-8 2 4h7;M2 12h2l2-6 3 12 3-8 2 4h7;M2 12h2l2-6 3 12 3-8 2 4h7" dur="2s" repeatCount="indefinite"/></path></svg>',
        category: 'animated'
      },
      utensils: {
        name: 'utensils',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="2" width="16" height="20" rx="2"/><rect x="6" y="4" width="12" height="1.5" rx="0.5" fill="currentColor" opacity="0.3"/><text x="7" y="9" font-family="monospace" font-size="4" fill="currentColor" font-weight="bold"><animate attributeName="opacity" values="1;0.3;1" dur="4s" repeatCount="indefinite"/>42</text><text x="13" y="9" font-family="monospace" font-size="4" fill="currentColor" font-weight="bold"><animate attributeName="opacity" values="0.3;1;0.3" dur="4s" repeatCount="indefinite"/>87</text><text x="7" y="13" font-family="monospace" font-size="4" fill="currentColor" font-weight="bold"><animate attributeName="textContent" values="15;23;31;15" dur="6s" repeatCount="indefinite"/></text><text x="13" y="13" font-family="monospace" font-size="4" fill="currentColor" font-weight="bold"><animate attributeName="textContent" values="7;9;12;7" dur="5s" repeatCount="indefinite"/></text><text x="7" y="17" font-family="monospace" font-size="4" fill="currentColor" font-weight="bold"><animate attributeName="textContent" values="3;5;8;3" dur="3s" repeatCount="indefinite"/></text><rect x="7" y="19" width="10" height="2" rx="1" fill="none" stroke="currentColor" stroke-width="0.5"/><rect x="7" y="19" rx="1" fill="currentColor"><animate attributeName="width" values="0;10;0" dur="4s" repeatCount="indefinite"/></rect><path d="M16 2v4h4" fill="none" stroke-width="1"/><path d="M16 2l4 4" fill="none" stroke-width="1"/><rect x="4" y="2" width="16" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="0.3"><animate attributeName="opacity" values="0.3;0.8;0.3" dur="3s" repeatCount="indefinite"/></rect></svg>',
        category: 'animated'
      },
      book: {
        name: 'book',
        svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8"/><path d="M8 11h6"/></svg>',
        category: 'ui'
      }
    };
  }

  renderIcons() {
    const grid = document.getElementById('icons-grid');
    if (!grid) return;
    
    const icons = this.getSavedIcons();
    
    grid.innerHTML = Object.entries(icons).map(([name, data]) => `
      <div class="icon-card" onclick="window.cms.copyIcon('${name}')">
        ${data.svg}
        <span class="icon-name">${name}</span>
        <div class="icon-actions">
          <button class="btn btn-secondary btn-xs" onclick="event.stopPropagation(); window.cms.editIcon('${name}')">✏️</button>
          <button class="btn btn-danger btn-xs" onclick="event.stopPropagation(); window.cms.deleteIcon('${name}')">×</button>
        </div>
      </div>
    `).join('');
  }

  getSavedIcons() {
    const saved = localStorage.getItem('cms_icons');
    if (saved) {
      return JSON.parse(saved);
    }
    return this.getDefaultIcons();
  }

  saveIcons(icons) {
    localStorage.setItem('cms_icons', JSON.stringify(icons));
  }

  copyIcon(name) {
    const icons = this.getSavedIcons();
    const icon = icons[name];
    if (icon) {
      navigator.clipboard.writeText(icon.svg).then(() => {
        this.showToast(`SVG скопирован: ${name}`);
      });
    }
  }

  addIcon() {
    this.showIconEditor(null);
  }

  editIcon(name) {
    const icons = this.getSavedIcons();
    const icon = icons[name];
    if (icon) {
      this.showIconEditor({ name, ...icon });
    }
  }

  deleteIcon(name) {
    if (!confirm(`Удалить иконку "${name}"?`)) return;
    
    const icons = this.getSavedIcons();
    delete icons[name];
    this.saveIcons(icons);
    this.renderIcons();
    this.showToast(`Иконка "${name}" удалена`);
  }

  showIconEditor(iconData) {
    const isEdit = iconData !== null;
    const name = isEdit ? iconData.name : '';
    const svg = isEdit ? iconData.svg : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">\n  \n</svg>';
    const category = isEdit ? (iconData.category || 'custom') : 'custom';
    
    const modal = document.createElement('div');
    modal.className = 'icon-editor-modal';
    modal.innerHTML = `
      <div class="icon-editor-content">
        <h3>${isEdit ? 'Редактировать иконку' : 'Добавить иконку'}</h3>
        
        <div class="icon-preview-box" id="icon-preview">
          ${svg}
        </div>
        
        <div class="form-group">
          <label>Название (латиницей, без пробелов)</label>
          <input type="text" id="icon-name" value="${name}" placeholder="my_icon">
        </div>
        
        <div class="form-group">
          <label>SVG код</label>
          <textarea id="icon-svg" placeholder="<svg viewBox='0 0 24 24'>...</svg>">${svg}</textarea>
        </div>
        
        <div class="form-group">
          <label>Категория</label>
          <select id="icon-category" style="width: 100%; padding: 8px 12px; background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 6px; color: var(--text-primary);">
            <option value="custom" ${category === 'custom' ? 'selected' : ''}>Пользовательская</option>
            <option value="ui" ${category === 'ui' ? 'selected' : ''}>UI</option>
            <option value="animated" ${category === 'animated' ? 'selected' : ''}>Анимированная</option>
          </select>
        </div>
        
        <div class="icon-editor-actions">
          <button class="btn btn-secondary" onclick="this.closest('.icon-editor-modal').remove()">Отмена</button>
          <button class="btn btn-primary" onclick="window.cms.saveIconFromEditor('${isEdit ? name : ''}')">Сохранить</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Live preview
    const svgInput = document.getElementById('icon-svg');
    const preview = document.getElementById('icon-preview');
    svgInput.addEventListener('input', () => {
      preview.innerHTML = svgInput.value;
    });
    
    // Close on background click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
  }

  saveIconFromEditor(oldName) {
    const name = document.getElementById('icon-name').value.trim();
    const svg = document.getElementById('icon-svg').value.trim();
    const category = document.getElementById('icon-category').value;
    
    if (!name) {
      alert('Введите название иконки');
      return;
    }
    
    if (!svg.includes('<svg')) {
      alert('Введите корректный SVG код');
      return;
    }
    
    const icons = this.getSavedIcons();
    
    // Delete old if name changed
    if (oldName && oldName !== name) {
      delete icons[oldName];
    }
    
    icons[name] = { svg, category };
    this.saveIcons(icons);
    
    document.querySelector('.icon-editor-modal')?.remove();
    this.renderIcons();
    this.showToast(`Иконка "${name}" сохранена`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.cms = new CMS();
});
