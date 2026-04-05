/* ── Food Data Management SPA ── */

const API = '/api/food';

/* ── State ── */
const state = {
    prompts: [],
    sources: [],
    currentRoute: 'prompts',
    filters: {
        promptPurpose: '',
        promptEntity: '',
        promptSearch: '',
        sourceType: '',
        sourceStatus: '',
        sourceSearch: ''
    }
};

/* ── Router ── */
function navigate(route) {
    window.location.hash = route;
}

function handleRoute() {
    const hash = window.location.hash.replace('#', '') || 'prompts';
    state.currentRoute = hash;

    document.querySelectorAll('.sidebar-link').forEach(el => {
        el.classList.toggle('active', el.dataset.route === hash);
    });

    document.querySelectorAll('.view').forEach(el => {
        el.classList.toggle('hidden', el.id !== `view-${hash}`);
    });

    if (hash === 'prompts') renderPrompts();
    else if (hash === 'sources') renderSources();
}

/* ── API Helpers ── */
async function apiGet(path) {
    const res = await fetch(`${API}${path}`);
    if (!res.ok) throw new Error(`GET ${path}: ${res.status}`);
    return res.json();
}

async function apiPost(path, data) {
    const res = await fetch(`${API}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(`POST ${path}: ${res.status}`);
    return res.json();
}

/* ── Toast ── */
function toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 4000);
}

/* ── Modal ── */
function openModal(title, bodyHTML, footerHTML) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    document.getElementById('modal-footer').innerHTML = footerHTML || '';
    document.getElementById('modal-overlay').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
}

document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal();
});

/* ── Badge Helpers ── */
function badgePurpose(p) {
    const labels = { extraction: 'Извлечение', enrichment: 'Обогащение', validation: 'Валидация', generation: 'Генерация', comparison: 'Сравнение' };
    return `<span class="badge badge-${p}">${labels[p] || p}</span>`;
}

function badgeEntity(e) {
    const labels = { product: 'Продукт', dish: 'Блюдо', cuisine: 'Кухня', practice: 'Практика', publication: 'Публикация' };
    return `<span class="badge badge-${e}">${labels[e] || e}</span>`;
}

function badgeSourceStatus(s) {
    const labels = { active: 'Активен', paused: 'Пауза', error: 'Ошибка', deprecated: 'Устарел' };
    return `<span class="badge badge-${s}">${labels[s] || s}</span>`;
}

function badgeSourceType(t) {
    const labels = { WEB_SEARCH: 'Поиск', LLM_SEARCH: 'LLM', SCIENTIFIC: 'Научный', RESTAURANT: 'Ресторан', NUTRITION_DB: 'Нутриенты', RECIPE_SITE: 'Рецепты', WIKI: 'Вики', GOV_DB: 'Гос. база', BOOK: 'Книга', EXPERT: 'Эксперт', USER: 'Ручной' };
    return `<span class="badge badge-${t.toLowerCase()}">${labels[t] || t}</span>`;
}

function formatDate(d) {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function shortId(id) {
    if (!id) return '';
    return id.substring(0, 8);
}

function escapeHTML(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/* ═══════════════════════════════════════════
   PROMPTS
   ═══════════════════════════════════════════ */

async function loadPrompts() {
    try {
        state.prompts = await apiGet('/prompts');
        document.getElementById('prompts-count').textContent = state.prompts.length;
    } catch (e) {
        console.error(e);
        toast('Ошибка загрузки промптов', 'error');
    }
}

function getFilteredPrompts() {
    return state.prompts.filter(p => {
        if (state.filters.promptPurpose && p.purpose !== state.filters.promptPurpose) return false;
        if (state.filters.promptEntity && p.target_entity !== state.filters.promptEntity) return false;
        if (state.filters.promptSearch && !p.name.toLowerCase().includes(state.filters.promptSearch.toLowerCase())) return false;
        return true;
    });
}

function renderPrompts() {
    const filtered = getFilteredPrompts();
    const tbody = document.getElementById('prompts-tbody');

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="empty-state">Нет промптов</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(p => `
        <tr>
            <td>
                <div class="table-name" onclick="viewPrompt('${p.id}')">${escapeHTML(p.name)}</div>
                <div class="table-id">${shortId(p.id)}</div>
            </td>
            <td>${badgePurpose(p.purpose)}</td>
            <td>${p.target_entity ? badgeEntity(p.target_entity) : '—'}</td>
            <td>${p.version || 1}</td>
            <td>${p.is_active ? badgeSourceStatus('active') : badgeSourceStatus('deprecated')}</td>
            <td>${formatDate(p.updated_at)}</td>
            <td class="actions">
                <div class="btn-group">
                    <button class="btn btn-sm" onclick="viewPrompt('${p.id}')">👁</button>
                    <button class="btn btn-sm" onclick="editPrompt('${p.id}')">✎</button>
                    <button class="btn btn-sm btn-danger" onclick="deletePrompt('${p.id}')">✕</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function viewPrompt(id) {
    const p = state.prompts.find(x => x.id === id);
    if (!p) return;

    const modelConfig = typeof p.model_config === 'string' ? p.model_config : JSON.stringify(p.model_config, null, 2);
    const outputSchema = typeof p.output_schema === 'string' ? p.output_schema : JSON.stringify(p.output_schema, null, 2);
    const variables = typeof p.variables === 'string' ? p.variables : JSON.stringify(p.variables, null, 2);

    openModal(p.name, `
        <div class="detail-meta">
            ${badgePurpose(p.purpose)}
            ${p.target_entity ? badgeEntity(p.target_entity) : ''}
            <span class="badge">v${p.version || 1}</span>
        </div>
        <div class="detail-section">
            <h3>Шаблон</h3>
            <div class="detail-template">${escapeHTML(p.template)}</div>
        </div>
        <div class="detail-section">
            <h3>Переменные</h3>
            <div class="detail-template">${escapeHTML(variables)}</div>
        </div>
        <div class="detail-section">
            <h3>Конфигурация модели</h3>
            <div class="detail-template">${escapeHTML(modelConfig)}</div>
        </div>
        ${outputSchema && outputSchema !== 'null' ? `
        <div class="detail-section">
            <h3>Схема вывода</h3>
            <div class="detail-template">${escapeHTML(outputSchema)}</div>
        </div>
        ` : ''}
        <div class="detail-section">
            <h3>Метаданные</h3>
            <dl class="detail-field">
                <dt>ID</dt><dd class="table-id">${p.id}</dd>
                <dt>Создан</dt><dd>${formatDate(p.created_at)}</dd>
                <dt>Обновлён</dt><dd>${formatDate(p.updated_at)}</dd>
            </dl>
        </div>
    `, `
        <button class="btn" onclick="closeModal()">Закрыть</button>
        <button class="btn btn-primary" onclick="closeModal(); editPrompt('${p.id}')">Редактировать</button>
    `);
}

function editPrompt(id) {
    const p = id ? state.prompts.find(x => x.id === id) : null;
    const isEdit = !!p;

    const modelConfigStr = p && p.model_config ? (typeof p.model_config === 'string' ? p.model_config : JSON.stringify(p.model_config, null, 2)) : '';
    const outputSchemaStr = p && p.output_schema ? (typeof p.output_schema === 'string' ? p.output_schema : JSON.stringify(p.output_schema, null, 2)) : '';
    const variablesStr = p && p.variables ? (typeof p.variables === 'string' ? p.variables : JSON.stringify(p.variables, null, 2)) : '';

    openModal(isEdit ? 'Редактировать промпт' : 'Новый промпт', `
        <form id="prompt-form">
            <input type="hidden" id="prompt-id" value="${p ? p.id : ''}">
            <div class="form-group">
                <label>Название <span class="required">*</span></label>
                <input type="text" id="prompt-name" value="${p ? escapeHTML(p.name) : ''}" required>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Цель <span class="required">*</span></label>
                    <select id="prompt-purpose" required>
                        <option value="">Выбрать...</option>
                        <option value="extraction" ${p && p.purpose === 'extraction' ? 'selected' : ''}>Извлечение</option>
                        <option value="enrichment" ${p && p.purpose === 'enrichment' ? 'selected' : ''}>Обогащение</option>
                        <option value="validation" ${p && p.purpose === 'validation' ? 'selected' : ''}>Валидация</option>
                        <option value="generation" ${p && p.purpose === 'generation' ? 'selected' : ''}>Генерация</option>
                        <option value="comparison" ${p && p.purpose === 'comparison' ? 'selected' : ''}>Сравнение</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Сущность</label>
                    <select id="prompt-target-entity">
                        <option value="">Выбрать...</option>
                        <option value="product" ${p && p.target_entity === 'product' ? 'selected' : ''}>Продукт</option>
                        <option value="dish" ${p && p.target_entity === 'dish' ? 'selected' : ''}>Блюдо</option>
                        <option value="cuisine" ${p && p.target_entity === 'cuisine' ? 'selected' : ''}>Кухня</option>
                        <option value="practice" ${p && p.target_entity === 'practice' ? 'selected' : ''}>Практика</option>
                        <option value="publication" ${p && p.target_entity === 'publication' ? 'selected' : ''}>Публикация</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label>Шаблон промпта <span class="required">*</span></label>
                <textarea id="prompt-template" required placeholder="SYSTEM:\n...\n\nUSER:\n...">{p ? escapeHTML(p.template) : ''}</textarea>
                <div class="form-hint">Используйте {variable_name} для плейсхолдеров</div>
            </div>
            <div class="form-group">
                <label>Переменные (JSON array)</label>
                <textarea id="prompt-variables" style="min-height:80px" placeholder='[{"name":"text","type":"string"}]'>${escapeHTML(variablesStr)}</textarea>
            </div>
            <div class="form-group">
                <label>Конфигурация модели (JSON)</label>
                <textarea id="prompt-model-config" style="min-height:80px" placeholder='{"model":"gpt-4o-mini","temperature":0.1}'>${escapeHTML(modelConfigStr)}</textarea>
            </div>
            <div class="form-group">
                <label>Схема вывода (JSON Schema)</label>
                <textarea id="prompt-output-schema" style="min-height:80px" placeholder='{"type":"object","properties":{...}}'>${escapeHTML(outputSchemaStr)}</textarea>
            </div>
        </form>
    `, `
        <button class="btn" onclick="closeModal()">Отмена</button>
        <button class="btn btn-primary" onclick="savePrompt()">Сохранить</button>
    `);
}

async function savePrompt() {
    const name = document.getElementById('prompt-name').value.trim();
    const purpose = document.getElementById('prompt-purpose').value;
    const template = document.getElementById('prompt-template').value;

    if (!name || !purpose || !template) {
        toast('Заполните обязательные поля', 'error');
        return;
    }

    const data = {
        id: document.getElementById('prompt-id').value || undefined,
        name,
        purpose,
        target_entity: document.getElementById('prompt-target-entity').value || null,
        template,
    };

    const variablesVal = document.getElementById('prompt-variables').value.trim();
    if (variablesVal) {
        try { data.variables = JSON.parse(variablesVal); } catch { data.variables = variablesVal; }
    }

    const modelConfigVal = document.getElementById('prompt-model-config').value.trim();
    if (modelConfigVal) {
        try { data.model_config = JSON.parse(modelConfigVal); } catch { data.model_config = modelConfigVal; }
    }

    const outputSchemaVal = document.getElementById('prompt-output-schema').value.trim();
    if (outputSchemaVal) {
        try { data.output_schema = JSON.parse(outputSchemaVal); } catch { data.output_schema = outputSchemaVal; }
    }

    try {
        await apiPost('/prompts', data);
        closeModal();
        toast('Промпт сохранён', 'success');
        await loadPrompts();
        renderPrompts();
    } catch (e) {
        toast('Ошибка сохранения: ' + e.message, 'error');
    }
}

async function deletePrompt(id) {
    const p = state.prompts.find(x => x.id === id);
    if (!p) return;
    if (!confirm(`Удалить промпт "${p.name}"?`)) return;

    try {
        await apiPost('/prompts/delete', { id });
        toast('Промпт удалён', 'success');
        await loadPrompts();
        renderPrompts();
    } catch (e) {
        toast('Ошибка удаления: ' + e.message, 'error');
    }
}

/* ═══════════════════════════════════════════
   SOURCES
   ═══════════════════════════════════════════ */

async function loadSources() {
    try {
        state.sources = await apiGet('/sources');
        document.getElementById('sources-count').textContent = state.sources.length;
    } catch (e) {
        console.error(e);
        toast('Ошибка загрузки источников', 'error');
    }
}

function getFilteredSources() {
    return state.sources.filter(s => {
        if (state.filters.sourceType && s.type !== state.filters.sourceType) return false;
        if (state.filters.sourceStatus && s.status !== state.filters.sourceStatus) return false;
        if (state.filters.sourceSearch && !s.name.toLowerCase().includes(state.filters.sourceSearch.toLowerCase())) return false;
        return true;
    });
}

function renderSources() {
    const filtered = getFilteredSources();
    const tbody = document.getElementById('sources-tbody');

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="empty-state">Нет источников</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(s => `
        <tr>
            <td>
                <div class="table-name" onclick="viewSource('${s.id}')">${escapeHTML(s.name)}</div>
                <div class="table-id">${shortId(s.id)}</div>
            </td>
            <td>${badgeSourceType(s.type)}</td>
            <td>${s.credibility_score ? (s.credibility_score * 100).toFixed(0) + '%' : '—'}</td>
            <td>${s.schedule_frequency || s.crawl_frequency || '—'}</td>
            <td>${badgeSourceStatus(s.status)}</td>
            <td>${s.last_run ? formatDate(s.last_run) : '—'}</td>
            <td class="actions">
                <div class="btn-group">
                    <button class="btn btn-sm" onclick="viewSource('${s.id}')">👁</button>
                    <button class="btn btn-sm" onclick="editSource('${s.id}')">✎</button>
                    <button class="btn btn-sm" onclick="triggerCrawl('${s.id}')" title="Запустить обход">▶</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteSource('${s.id}')">✕</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function viewSource(id) {
    const s = state.sources.find(x => x.id === id);
    if (!s) return;

    const apiConfig = typeof s.api_config === 'string' ? s.api_config : JSON.stringify(s.api_config, null, 2);
    const metadata = typeof s.metadata === 'string' ? s.metadata : JSON.stringify(s.metadata, null, 2);

    openModal(s.name, `
        <div class="detail-meta">
            ${badgeSourceType(s.type)}
            ${badgeSourceStatus(s.status)}
        </div>
        <div class="detail-section">
            <h3>Информация</h3>
            <dl class="detail-field">
                <dt>ID</dt><dd class="table-id">${s.id}</dd>
                <dt>URL</dt><dd>${s.url ? `<a href="${escapeHTML(s.url)}" target="_blank">${escapeHTML(s.url)}</a>` : '—'}</dd>
                <dt>Доверие</dt><dd>${s.credibility_score ? (s.credibility_score * 100).toFixed(0) + '%' : '—'}</dd>
                <dt>Частота</dt><dd>${s.schedule_frequency || s.crawl_frequency || '—'}</dd>
                <dt>Rate Limit</dt><dd>${s.rate_limit || 60} зап/мин</dd>
            </dl>
        </div>
        <div class="detail-section">
            <h3>Статистика обходов</h3>
            <dl class="detail-field">
                <dt>Последний</dt><dd>${s.last_run ? formatDate(s.last_run) : '—'}</dd>
                <dt>Статус</dt><dd>${s.last_status || '—'}</dd>
                <dt>Ошибки</dt><dd>${s.error_count || 0}</dd>
                <dt>Собрано</dt><dd>${s.items_collected || 0}</dd>
                <dt>Обновлено</dt><dd>${s.items_updated || 0}</dd>
            </dl>
        </div>
        ${apiConfig && apiConfig !== 'null' && apiConfig !== '""' ? `
        <div class="detail-section">
            <h3>Конфигурация API</h3>
            <div class="detail-template">${escapeHTML(apiConfig)}</div>
        </div>
        ` : ''}
        ${metadata && metadata !== 'null' && metadata !== '""' ? `
        <div class="detail-section">
            <h3>Метаданные</h3>
            <div class="detail-template">${escapeHTML(metadata)}</div>
        </div>
        ` : ''}
    `, `
        <button class="btn" onclick="closeModal()">Закрыть</button>
        <button class="btn" onclick="closeModal(); triggerCrawl('${s.id}')">▶ Запустить обход</button>
        <button class="btn btn-primary" onclick="closeModal(); editSource('${s.id}')">Редактировать</button>
    `);
}

function editSource(id) {
    const s = id ? state.sources.find(x => x.id === id) : null;
    const isEdit = !!s;

    const apiConfigStr = s && s.api_config ? (typeof s.api_config === 'string' ? s.api_config : JSON.stringify(s.api_config, null, 2)) : '';
    const metadataStr = s && s.metadata ? (typeof s.metadata === 'string' ? s.metadata : JSON.stringify(s.metadata, null, 2)) : '';

    openModal(isEdit ? 'Редактировать источник' : 'Новый источник', `
        <form id="source-form">
            <input type="hidden" id="source-id" value="${s ? s.id : ''}">
            <div class="form-group">
                <label>Название <span class="required">*</span></label>
                <input type="text" id="source-name" value="${s ? escapeHTML(s.name) : ''}" required>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Тип <span class="required">*</span></label>
                    <select id="source-type" required>
                        <option value="">Выбрать...</option>
                        <option value="WEB_SEARCH" ${s && s.type === 'WEB_SEARCH' ? 'selected' : ''}>Поисковая система</option>
                        <option value="LLM_SEARCH" ${s && s.type === 'LLM_SEARCH' ? 'selected' : ''}>LLM-поиск</option>
                        <option value="SCIENTIFIC" ${s && s.type === 'SCIENTIFIC' ? 'selected' : ''}>Научная публикация</option>
                        <option value="RESTAURANT" ${s && s.type === 'RESTAURANT' ? 'selected' : ''}>Ресторан</option>
                        <option value="NUTRITION_DB" ${s && s.type === 'NUTRITION_DB' ? 'selected' : ''}>База нутриентов</option>
                        <option value="RECIPE_SITE" ${s && s.type === 'RECIPE_SITE' ? 'selected' : ''}>Кулинарный сайт</option>
                        <option value="WIKI" ${s && s.type === 'WIKI' ? 'selected' : ''}>Вики-ресурс</option>
                        <option value="GOV_DB" ${s && s.type === 'GOV_DB' ? 'selected' : ''}>Государственная база</option>
                        <option value="BOOK" ${s && s.type === 'BOOK' ? 'selected' : ''}>Книга/справочник</option>
                        <option value="EXPERT" ${s && s.type === 'EXPERT' ? 'selected' : ''}>Экспертное мнение</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Статус</label>
                    <select id="source-status">
                        <option value="active" ${s && s.status === 'active' ? 'selected' : ''}>Активен</option>
                        <option value="paused" ${s && s.status === 'paused' ? 'selected' : ''}>Пауза</option>
                        <option value="error" ${s && s.status === 'error' ? 'selected' : ''}>Ошибка</option>
                        <option value="deprecated" ${s && s.status === 'deprecated' ? 'selected' : ''}>Устарел</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label>URL</label>
                <input type="url" id="source-url" value="${s ? escapeHTML(s.url || '') : ''}" placeholder="https://...">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Доверие (0-1)</label>
                    <input type="number" id="source-credibility" min="0" max="1" step="0.05" value="${s ? s.credibility_score : '0.5'}">
                </div>
                <div class="form-group">
                    <label>Rate Limit (зап/мин)</label>
                    <input type="number" id="source-rate-limit" min="1" value="${s ? s.rate_limit || 60 : 60}">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Частота обхода</label>
                    <select id="source-frequency">
                        <option value="hourly" ${s && (s.schedule_frequency || s.crawl_frequency) === 'hourly' ? 'selected' : ''}>Каждый час</option>
                        <option value="daily" ${s && (s.schedule_frequency || s.crawl_frequency) === 'daily' ? 'selected' : ''}>Ежедневно</option>
                        <option value="weekly" ${s && (s.schedule_frequency || s.crawl_frequency) === 'weekly' ? 'selected' : ''}>Еженедельно</option>
                        <option value="monthly" ${s && (s.schedule_frequency || s.crawl_frequency) === 'monthly' ? 'selected' : ''}>Ежемесячно</option>
                        <option value="on_demand" ${s && (s.schedule_frequency || s.crawl_frequency) === 'on_demand' ? 'selected' : ''}>По требованию</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label>Конфигурация API (JSON)</label>
                <textarea id="source-api-config" style="min-height:100px" placeholder='{"api_key":"","base_url":""}'>${escapeHTML(apiConfigStr)}</textarea>
            </div>
            <div class="form-group">
                <label>Метаданные (JSON)</label>
                <textarea id="source-metadata" style="min-height:80px" placeholder='{"language":"ru"}'>${escapeHTML(metadataStr)}</textarea>
            </div>
        </form>
    `, `
        <button class="btn" onclick="closeModal()">Отмена</button>
        <button class="btn btn-primary" onclick="saveSource()">Сохранить</button>
    `);
}

async function saveSource() {
    const name = document.getElementById('source-name').value.trim();
    const type = document.getElementById('source-type').value;

    if (!name || !type) {
        toast('Заполните обязательные поля', 'error');
        return;
    }

    const data = {
        id: document.getElementById('source-id').value || undefined,
        name,
        type,
        url: document.getElementById('source-url').value.trim() || null,
        credibility_score: parseFloat(document.getElementById('source-credibility').value) || 0.5,
        rate_limit: parseInt(document.getElementById('source-rate-limit').value) || 60,
        status: document.getElementById('source-status').value,
        schedule_frequency: document.getElementById('source-frequency').value,
        crawl_frequency: document.getElementById('source-frequency').value,
    };

    const apiConfigVal = document.getElementById('source-api-config').value.trim();
    if (apiConfigVal) {
        try { data.api_config = JSON.parse(apiConfigVal); } catch { data.api_config = apiConfigVal; }
    }

    const metadataVal = document.getElementById('source-metadata').value.trim();
    if (metadataVal) {
        try { data.metadata = JSON.parse(metadataVal); } catch { data.metadata = metadataVal; }
    }

    try {
        await apiPost('/sources', data);
        closeModal();
        toast('Источник сохранён', 'success');
        await loadSources();
        renderSources();
    } catch (e) {
        toast('Ошибка сохранения: ' + e.message, 'error');
    }
}

async function deleteSource(id) {
    const s = state.sources.find(x => x.id === id);
    if (!s) return;
    if (!confirm(`Удалить источник "${s.name}"?`)) return;

    try {
        await apiPost('/sources/delete', { id });
        toast('Источник удалён', 'success');
        await loadSources();
        renderSources();
    } catch (e) {
        toast('Ошибка удаления: ' + e.message, 'error');
    }
}

async function triggerCrawl(id) {
    try {
        await apiPost('/crawl', { source_id: id });
        toast('Обход запущен', 'success');
    } catch (e) {
        toast('Ошибка: ' + e.message, 'error');
    }
}

/* ═══════════════════════════════════════════
   FILTERS
   ═══════════════════════════════════════════ */

function setupFilters() {
    document.getElementById('filter-prompt-purpose').addEventListener('change', e => {
        state.filters.promptPurpose = e.target.value;
        renderPrompts();
    });

    document.getElementById('filter-prompt-entity').addEventListener('change', e => {
        state.filters.promptEntity = e.target.value;
        renderPrompts();
    });

    document.getElementById('filter-prompt-search').addEventListener('input', e => {
        state.filters.promptSearch = e.target.value;
        renderPrompts();
    });

    document.getElementById('filter-source-type').addEventListener('change', e => {
        state.filters.sourceType = e.target.value;
        renderSources();
    });

    document.getElementById('filter-source-status').addEventListener('change', e => {
        state.filters.sourceStatus = e.target.value;
        renderSources();
    });

    document.getElementById('filter-source-search').addEventListener('input', e => {
        state.filters.sourceSearch = e.target.value;
        renderSources();
    });
}

/* ═══════════════════════════════════════════
   BUTTONS
   ═══════════════════════════════════════════ */

document.getElementById('btn-new-prompt').addEventListener('click', () => editPrompt(null));
document.getElementById('btn-new-source').addEventListener('click', () => editSource(null));

/* ═══════════════════════════════════════════
   INIT
   ═══════════════════════════════════════════ */

async function init() {
    setupFilters();
    await Promise.all([loadPrompts(), loadSources()]);
    handleRoute();
    window.addEventListener('hashchange', handleRoute);
}

init();
