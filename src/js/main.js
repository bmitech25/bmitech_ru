/**
 * NutriChat App - Main JS
 * Основной файл приложения
 */

// SVG Icon Library with animations
const SvgIcons = {
  code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-code">
    <polyline points="16 18 22 12 16 6"></polyline>
    <polyline points="8 6 2 12 8 18"></polyline>
    <animate attributeName="stroke-dashoffset" from="44" to="0" dur="2s" repeatCount="indefinite"/>
  </svg>`,
  
  rocket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-rocket">
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/>
    <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/>
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>
    <animateTransform attributeName="transform" type="translate" values="0 0; 0 -2; 0 0" dur="2s" repeatCount="indefinite"/>
  </svg>`,
  
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-calendar">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
    <circle cx="12" cy="15" r="1.5" fill="currentColor">
      <animate attributeName="r" values="1.5;2;1.5" dur="1.5s" repeatCount="indefinite"/>
    </circle>
  </svg>`,
  
  utensils: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="svg-icon svg-icon-utensils">
    <!-- Page/Document -->
    <rect x="4" y="2" width="16" height="20" rx="2"/>
    
    <!-- Header line -->
    <rect x="6" y="4" width="12" height="1.5" rx="0.5" fill="currentColor" opacity="0.3"/>
    
    <!-- Animated numbers row 1 -->
    <text x="7" y="9" font-family="monospace" font-size="4" fill="currentColor" font-weight="bold">
      42
      <animate attributeName="opacity" values="1;0.3;1" dur="4s" repeatCount="indefinite"/>
    </text>
    <text x="13" y="9" font-family="monospace" font-size="4" fill="currentColor" font-weight="bold">
      87
      <animate attributeName="opacity" values="0.3;1;0.3" dur="4s" repeatCount="indefinite"/>
    </text>
    
    <!-- Animated numbers row 2 -->
    <text x="7" y="13" font-family="monospace" font-size="4" fill="currentColor" font-weight="bold">
      <animate attributeName="textContent" values="15;23;31;15" dur="6s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.5;1;0.5;1" dur="6s" repeatCount="indefinite"/>
    </text>
    <text x="13" y="13" font-family="monospace" font-size="4" fill="currentColor" font-weight="bold">
      <animate attributeName="textContent" values="7;9;12;7" dur="5s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="1;0.5;1;0.5" dur="5s" repeatCount="indefinite"/>
    </text>
    
    <!-- Animated numbers row 3 -->
    <text x="7" y="17" font-family="monospace" font-size="4" fill="currentColor" font-weight="bold">
      <animate attributeName="textContent" values="3;5;8;3" dur="3s" repeatCount="indefinite"/>
    </text>
    
    <!-- Progress bar -->
    <rect x="7" y="19" width="10" height="2" rx="1" fill="none" stroke="currentColor" stroke-width="0.5"/>
    <rect x="7" y="19" rx="1" fill="currentColor">
      <animate attributeName="width" values="0;10;0" dur="4s" repeatCount="indefinite"/>
    </rect>
    
    <!-- Corner fold -->
    <path d="M16 2v4h4" fill="none" stroke-width="1"/>
    <path d="M16 2l4 4" fill="none" stroke-width="1"/>
    
    <!-- Glow effect -->
    <rect x="4" y="2" width="16" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="0.3">
      <animate attributeName="opacity" values="0.3;0.8;0.3" dur="3s" repeatCount="indefinite"/>
    </rect>
  </svg>`,
  
  brain: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-brain">
    <!-- Radar circles -->
    <circle cx="12" cy="12" r="10" stroke-dasharray="2 2"/>
    <circle cx="12" cy="12" r="6"/>
    <circle cx="12" cy="12" r="2" fill="currentColor"/>
    <!-- Neural nodes -->
    <circle cx="12" cy="5" r="1.5" fill="currentColor">
      <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite"/>
    </circle>
    <circle cx="18" cy="9" r="1.5" fill="currentColor">
      <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" begin="0.3s"/>
    </circle>
    <circle cx="18" cy="15" r="1.5" fill="currentColor">
      <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" begin="0.6s"/>
    </circle>
    <circle cx="12" cy="19" r="1.5" fill="currentColor">
      <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" begin="0.9s"/>
    </circle>
    <circle cx="6" cy="15" r="1.5" fill="currentColor">
      <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" begin="1.2s"/>
    </circle>
    <circle cx="6" cy="9" r="1.5" fill="currentColor">
      <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" begin="1.5s"/>
    </circle>
    <!-- Radar sweep line -->
    <line x1="12" y1="12" x2="12" y2="2" stroke-width="2">
      <animateTransform attributeName="transform" type="rotate" values="0 12 12;360 12 12" dur="3s" repeatCount="indefinite"/>
    </line>
    <!-- Pulse effect on center -->
    <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1">
      <animate attributeName="r" values="3;10;3" dur="2s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.8;0;0.8" dur="2s" repeatCount="indefinite"/>
    </circle>
  </svg>`,
  
  target: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-target">
    <circle cx="12" cy="12" r="10"/>
    <circle cx="12" cy="12" r="6"/>
    <circle cx="12" cy="12" r="2"/>
    <circle cx="12" cy="12" r="8" stroke-dasharray="4 4">
      <animateTransform attributeName="transform" type="rotate" values="0 12 12;360 12 12" dur="8s" repeatCount="indefinite"/>
    </circle>
  </svg>`,
  
  book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-book">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    <path d="M8 7h8"/>
    <path d="M8 11h6"/>
    <animate attributeName="opacity" values="1;0.8;1" dur="3s" repeatCount="indefinite"/>
  </svg>`,
  
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="svg-icon svg-icon-users">
    <!-- Center hub -->
    <circle cx="12" cy="12" r="1.5" fill="currentColor" opacity="0.5"/>
    
    <!-- 5 heads as circles arranged in pentagon -->
    <circle cx="12" cy="3" r="2" fill="currentColor" opacity="0.8"/>
    <circle cx="20.5" cy="8.5" r="2" fill="currentColor" opacity="0.8"/>
    <circle cx="17.5" cy="18.5" r="2" fill="currentColor" opacity="0.8"/>
    <circle cx="6.5" cy="18.5" r="2" fill="currentColor" opacity="0.8"/>
    <circle cx="3.5" cy="8.5" r="2" fill="currentColor" opacity="0.8"/>
    
    <!-- Dotted lines connecting heads (pentagon) -->
    <line x1="12" y1="3" x2="20.5" y2="8.5" stroke-dasharray="1 2" stroke-width="0.8"/>
    <line x1="20.5" y1="8.5" x2="17.5" y2="18.5" stroke-dasharray="1 2" stroke-width="0.8"/>
    <line x1="17.5" y1="18.5" x2="6.5" y2="18.5" stroke-dasharray="1 2" stroke-width="0.8"/>
    <line x1="6.5" y1="18.5" x2="3.5" y2="8.5" stroke-dasharray="1 2" stroke-width="0.8"/>
    <line x1="3.5" y1="8.5" x2="12" y2="3" stroke-dasharray="1 2" stroke-width="0.8"/>
    
    <!-- Lines to center -->
    <line x1="12" y1="4.5" x2="12" y2="11" stroke-dasharray="1 1.5" stroke-width="0.5" opacity="0.4"/>
    <line x1="19" y1="9" x2="13" y2="11.5" stroke-dasharray="1 1.5" stroke-width="0.5" opacity="0.4"/>
    <line x1="16.5" y1="17" x2="12.5" y2="12.5" stroke-dasharray="1 1.5" stroke-width="0.5" opacity="0.4"/>
    <line x1="8.5" y1="17" x2="11.5" y2="12.5" stroke-dasharray="1 1.5" stroke-width="0.5" opacity="0.4"/>
    <line x1="5" y1="9" x2="11" y2="11.5" stroke-dasharray="1 1.5" stroke-width="0.5" opacity="0.4"/>
    
    <!-- Flying dots between heads (messages) -->
    <!-- 1->2 -->
    <circle r="0.8" fill="currentColor">
      <animateMotion dur="1.5s" repeatCount="indefinite" path="M12,3 L20.5,8.5"/>
      <animate attributeName="opacity" values="0;1;1;0" dur="1.5s" repeatCount="indefinite"/>
    </circle>
    <!-- 2->3 -->
    <circle r="0.8" fill="currentColor">
      <animateMotion dur="1.5s" repeatCount="indefinite" begin="0.3s" path="M20.5,8.5 L17.5,18.5"/>
      <animate attributeName="opacity" values="0;1;1;0" dur="1.5s" repeatCount="indefinite" begin="0.3s"/>
    </circle>
    <!-- 3->4 -->
    <circle r="0.8" fill="currentColor">
      <animateMotion dur="1.5s" repeatCount="indefinite" begin="0.6s" path="M17.5,18.5 L6.5,18.5"/>
      <animate attributeName="opacity" values="0;1;1;0" dur="1.5s" repeatCount="indefinite" begin="0.6s"/>
    </circle>
    <!-- 4->5 -->
    <circle r="0.8" fill="currentColor">
      <animateMotion dur="1.5s" repeatCount="indefinite" begin="0.9s" path="M6.5,18.5 L3.5,8.5"/>
      <animate attributeName="opacity" values="0;1;1;0" dur="1.5s" repeatCount="indefinite" begin="0.9s"/>
    </circle>
    <!-- 5->1 -->
    <circle r="0.8" fill="currentColor">
      <animateMotion dur="1.5s" repeatCount="indefinite" begin="1.2s" path="M3.5,8.5 L12,3"/>
      <animate attributeName="opacity" values="0;1;1;0" dur="1.5s" repeatCount="indefinite" begin="1.2s"/>
    </circle>
    
    <!-- Pulse rings on heads -->
    <circle cx="12" cy="3" r="2" fill="none" stroke="currentColor" stroke-width="0.5">
      <animate attributeName="r" values="2;3.5;2" dur="2s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite"/>
    </circle>
    <circle cx="20.5" cy="8.5" r="2" fill="none" stroke="currentColor" stroke-width="0.5">
      <animate attributeName="r" values="2;3.5;2" dur="2s" repeatCount="indefinite" begin="0.4s"/>
      <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" begin="0.4s"/>
    </circle>
    <circle cx="17.5" cy="18.5" r="2" fill="none" stroke="currentColor" stroke-width="0.5">
      <animate attributeName="r" values="2;3.5;2" dur="2s" repeatCount="indefinite" begin="0.8s"/>
      <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" begin="0.8s"/>
    </circle>
    <circle cx="6.5" cy="18.5" r="2" fill="none" stroke="currentColor" stroke-width="0.5">
      <animate attributeName="r" values="2;3.5;2" dur="2s" repeatCount="indefinite" begin="1.2s"/>
      <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" begin="1.2s"/>
    </circle>
    <circle cx="3.5" cy="8.5" r="2" fill="none" stroke="currentColor" stroke-width="0.5">
      <animate attributeName="r" values="2;3.5;2" dur="2s" repeatCount="indefinite" begin="1.6s"/>
      <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" begin="1.6s"/>
    </circle>
  </svg>`,
  
  chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-chart">
    <line x1="18" y1="20" x2="18" y2="10"/>
    <line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6" y1="20" x2="6" y2="14"/>
    <circle cx="18" cy="7" r="2" fill="currentColor">
      <animate attributeName="cy" values="7;5;7" dur="2s" repeatCount="indefinite"/>
    </circle>
  </svg>`,
  
  link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-link">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
    <circle cx="12" cy="12" r="1" fill="currentColor">
      <animate attributeName="r" values="1;1.5;1" dur="1.5s" repeatCount="indefinite"/>
    </circle>
  </svg>`,
  
  network: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-network">
    <circle cx="12" cy="5" r="2"/>
    <circle cx="5" cy="19" r="2"/>
    <circle cx="19" cy="19" r="2"/>
    <line x1="12" y1="7" x2="5" y2="17"/>
    <line x1="12" y1="7" x2="19" y2="17"/>
    <line x1="5" y1="19" x2="19" y2="19"/>
    <circle cx="12" cy="5" r="1" fill="currentColor">
      <animate attributeName="r" values="1;1.5;1" dur="2s" repeatCount="indefinite"/>
    </circle>
  </svg>`,
  
  radar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-radar">
    <circle cx="12" cy="12" r="10"/>
    <circle cx="12" cy="12" r="6"/>
    <circle cx="12" cy="12" r="2"/>
    <line x1="12" y1="12" x2="12" y2="2">
      <animateTransform attributeName="transform" type="rotate" values="0 12 12;360 12 12" dur="4s" repeatCount="indefinite"/>
    </line>
  </svg>`,
  
  wave: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-wave">
    <path d="M2 12h2l2-6 3 12 3-8 2 4h7"/>
    <animate attributeName="d" 
      values="M2 12h2l2-6 3 12 3-8 2 4h7;M2 12h2l2-6 3 12 3-8 2 4h7;M2 12h2l2-6 3 12 3-8 2 4h7" 
      dur="2s" repeatCount="indefinite"/>
  </svg>`
};

// Function to get SVG icon by name
function getSvgIcon(name, size = 24) {
  const icon = SvgIcons[name] || SvgIcons['network'];
  return icon.replace('class="svg-icon', `class="svg-icon" style="width:${size}px;height:${size}px"`);
}

// Function to create animated SVG element
function createAnimatedIcon(name, size = 24) {
  const div = document.createElement('div');
  div.className = 'svg-icon-wrapper';
  div.innerHTML = getSvgIcon(name, size);
  return div;
}

// ============================================
// CONFIG
// ============================================
const CONFIG = {
  contentPath: '/content/',
  defaultTheme: 'light-corporate',
  animationThreshold: 0.1
};

// ============================================
// THEME SWITCHER
// ============================================
class ThemeSwitcher {
  constructor() {
    this.buttons = document.querySelectorAll('.style-switcher button');
    this.init();
  }

  init() {
    // Load saved theme or use default
    const savedTheme = localStorage.getItem('bmi-theme') || CONFIG.defaultTheme;
    this.setTheme(savedTheme);

    // Add click handlers
    this.buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const theme = btn.dataset.theme;
        this.setTheme(theme);
      });
    });
  }

  setTheme(theme) {
    // Update HTML attribute
    document.documentElement.setAttribute('data-theme', theme);
    
    // Update button states
    this.buttons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === theme);
    });

    // Save to localStorage
    localStorage.setItem('bmi-theme', theme);
  }
}

// ============================================
// CONTENT LOADER
// ============================================
class ContentLoader {
  constructor() {
    this.cache = new Map();
  }

  async load(path) {
    if (this.cache.has(path)) {
      return this.cache.get(path);
    }

    try {
      const response = await fetch(CONFIG.contentPath + path);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      this.cache.set(path, data);
      return data;
    } catch (error) {
      console.error(`Error loading ${path}:`, error);
      return null;
    }
  }

  async loadMultiple(paths) {
    const promises = paths.map(p => this.load(p));
    return Promise.all(promises);
  }
}

// ============================================
// CONTENT RENDERER
// ============================================
class ContentRenderer {
  constructor(loader) {
    this.loader = loader;
  }

  // Check section status and hide if not published
  checkSectionStatus(data, sectionId) {
    if (!data || !data.section) return true;
    const status = data.section.status || 'published';
    if (status !== 'published') {
      const section = document.getElementById(sectionId);
      if (section) {
        section.style.display = 'none';
      }
      return false;
    }
    return true;
  }

  // Render navigation
  async renderNavigation() {
    const nav = await this.loader.load('_meta/navigation.json');
    if (!nav) return;

    // Header navigation
    const navList = document.getElementById('navList');
    if (navList && nav.header.menu) {
      navList.innerHTML = nav.header.menu.map(item => `
        <li><a href="${item.link}" class="nav-link">${item.text}</a></li>
      `).join('');
    }
  }

  // Render Hero
  async renderHero() {
    const data = await this.loader.load('home/hero.json');
    if (!data) return;
    if (!this.checkSectionStatus(data, 'hero')) return;

    const content = data.content;
    
    this.setText('[data-content="hero-title"]', content.title);
    this.setText('[data-content="hero-subtitle"]', content.subtitle);
    
    // Render badges
    const badgesContainer = document.getElementById('heroBadges');
    if (badgesContainer && content.badges && content.badges.length > 0) {
      badgesContainer.innerHTML = content.badges.map(badge => `
        <div class="hero-badge" data-el-id="hero-badge">
          <span class="hero-badge-value">${badge.value}</span>
          <span class="hero-badge-label">${badge.label}</span>
        </div>
      `).join('');
      badgesContainer.style.display = 'flex';
    }
    
    const ctaPrimary = document.querySelector('[data-content="hero-cta-primary"]');
    const ctaSecondary = document.querySelector('[data-content="hero-cta-secondary"]');
    
    if (ctaPrimary && content.ctaPrimary) {
      ctaPrimary.textContent = content.ctaPrimary.text;
      ctaPrimary.href = content.ctaPrimary.link;
    }
    
    if (ctaSecondary && content.ctaSecondary) {
      ctaSecondary.textContent = content.ctaSecondary.text;
      ctaSecondary.href = content.ctaSecondary.link;
    }

    // Render promo banner
    if (content.promoBanner) {
      const heroContent = document.getElementById('heroContent');
      if (heroContent) {
        const existingBanner = heroContent.querySelector('.hero-promo-banner');
        if (existingBanner) existingBanner.remove();
        
        const banner = document.createElement('div');
        banner.className = 'hero-promo-banner';
        banner.innerHTML = `
          ${content.promoBanner.logo ? `<img src="${content.promoBanner.logo}" alt="NutriChat" class="hero-promo-logo">` : ''}
          <div class="hero-promo-title">${content.promoBanner.title}</div>
          <div class="hero-promo-subtitle">${content.promoBanner.subtitle}</div>
          <div class="hero-promo-badges chart-badges">
            ${content.promoBanner.badges.map(badge => `
              <span class="chart-badge badge-${badge.color}">
                <span class="badge-label">${badge.label}</span>
                <span class="badge-value">${badge.value}</span>
              </span>
            `).join('')}
          </div>
          ${content.promoBanner.features ? `
            <ul class="hero-promo-features">
              ${content.promoBanner.features.map(f => `<li>${f}</li>`).join('')}
            </ul>
          ` : ''}
          <a href="${content.promoBanner.url}" target="${content.promoBanner.target || '_blank'}" class="hero-promo-cta">
            Попробовать NutriChat →
          </a>
        `;
        heroContent.appendChild(banner);
      }
    }
  }

  // Render Hero Banners - Drum Carousel (Static JSON version)
  async renderBanners() {
    try {
      // Load manifest to get list of banner files
      const manifest = await this.loader.load('home/hero_banners/manifest.json');
      if (!manifest || !manifest.banners) return;
      
      // Load all banner files
      const bannerPromises = manifest.banners.map(filename => 
        this.loader.load(`home/hero_banners/${filename}`)
      );
      const allBanners = await Promise.all(bannerPromises);
      
      // Filter valid banners with published status
      const banners = allBanners
        .filter(b => b && b.status === 'published')
        .sort((a, b) => (a.order || 0) - (b.order || 0));
      
      if (banners.length === 0) return;
      
      this.bannersData = banners;
      this.currentBannerIndex = 0;
      
      // Get settings from first banner
      const bannerDuration = banners[0]?.duration || 2;
      const bannerDelay = (banners[0]?.delay || 3) * 1000;
      
      // Set CSS variable for animation duration
      document.querySelector('.hero-banners')?.style.setProperty('--banner-duration', bannerDuration + 's');
      
      const drum = document.getElementById('bannersDrum');
      
      if (drum) {
        // Store references
        this.drumElement = drum;
        this.drumBanners = banners;
        this.bannerPaused = false;
        
        // Render all items once
        drum.innerHTML = banners.map((banner, index) => `
          <div class="drum-item" data-index="${index}">${banner.title}</div>
        `).join('');
        
        // Position drum
        this.drumOffset = 0;
        this.updateDrumVisuals();
        
        // Click handlers for items
        drum.addEventListener('click', (e) => {
          const item = e.target.closest('.drum-item');
          if (item) {
            const index = parseInt(item.dataset.index);
            this.currentBannerIndex = index;
            this.updateDrumVisuals();
            this.showBannerContent(this.currentBannerIndex);
          }
        });
        
        // Pause/resume on click container
        const container = document.querySelector('.banners-drum-container');
        container?.addEventListener('click', (e) => {
          if (!e.target.closest('.drum-item')) {
            this.bannerPaused = !this.bannerPaused;
            container.classList.toggle('paused', this.bannerPaused);
          }
        });
        
        // Mouse wheel scroll
        container?.addEventListener('wheel', (e) => {
          e.preventDefault();
          const direction = e.deltaY > 0 ? 1 : -1;
          this.currentBannerIndex = (this.currentBannerIndex + direction + banners.length) % banners.length;
          this.updateDrumVisuals();
          this.showBannerContent(this.currentBannerIndex);
        }, { passive: false });
      }
      
      // Show first banner content
      this.showBannerContent(0);
      
      // Auto-rotate drum with pause support
      setInterval(() => {
        if (!this.bannerPaused) {
          this.currentBannerIndex = (this.currentBannerIndex + 1) % banners.length;
          this.updateDrumVisuals();
        }
      }, bannerDelay);
      
    } catch (e) {
      console.log('Banners not loaded:', e.message);
    }
  }
  
  updateDrumVisuals() {
    if (!this.drumElement || !this.drumBanners) return;
    
    const items = this.drumElement.querySelectorAll('.drum-item');
    const itemHeight = 28;
    const containerHeight = 160;
    const centerOffset = (containerHeight / 2) - (itemHeight / 2);
    
    // Calculate smooth offset - add padding to center the items properly
    const offset = centerOffset - (this.currentBannerIndex * itemHeight);
    
    // Apply transform for smooth movement
    this.drumElement.style.transform = `translateY(${offset}px)`;
    
    // Update active state with smooth transition
    items.forEach((item, i) => {
      const isActive = i === this.currentBannerIndex;
      item.classList.toggle('active', isActive);
      
      // Calculate distance from center for opacity gradient
      const distance = Math.abs(i - this.currentBannerIndex);
      const opacity = isActive ? 1 : Math.max(0.2, 1 - (distance * 0.15));
      
      item.style.opacity = opacity.toString();
      item.style.color = isActive ? 'var(--accent)' : 'var(--text-muted)';
      item.style.zIndex = isActive ? '10' : '1';
    });
    
    this.showBannerContent(this.currentBannerIndex);
  }

  updateDrum() {
    this.updateDrumVisuals();
  }
  
  showBannerContent(index) {
    const banner = this.bannersData[index];
    if (!banner) return;
    
    const contentEl = document.getElementById('bannerContentInner');
    if (!contentEl) return;
    
    // Start fade out
    contentEl.classList.remove('fade-in');
    contentEl.classList.add('fade-out');
    
    // After fade out completes, update content and fade in
    setTimeout(() => {
      const titleEl = document.getElementById('bannerDetailTitle');
      const textEl = document.getElementById('bannerDetailText');
      const sourceEl = document.getElementById('bannerDetailSource');
      const linkEl = document.getElementById('bannerDetailLink');
      const badgesEl = document.getElementById('bannerDetailBadges');
      
      if (titleEl) titleEl.textContent = banner.title;
      if (textEl) textEl.textContent = banner.text;
      if (sourceEl) sourceEl.textContent = banner.citation || banner.source;
      
      // Render badges if present
      if (badgesEl) {
        if (banner.badges && banner.badges.length > 0) {
          badgesEl.innerHTML = banner.badges.map(badge => 
            `<span class="banner-badge">${badge}</span>`
          ).join('');
          badgesEl.style.display = 'flex';
        } else {
          badgesEl.innerHTML = '';
          badgesEl.style.display = 'none';
        }
      }
      
      if (linkEl && banner.url) {
        linkEl.href = banner.url;
        linkEl.style.display = 'inline-block';
        linkEl.textContent = 'Читать статью ↗';
      } else if (linkEl) {
        linkEl.style.display = 'none';
      }
      
      // Fade in new content
      contentEl.classList.remove('fade-out');
      contentEl.classList.add('fade-in');
    }, 500); // Wait for fade out to complete
  }

  // Render About
  async renderAbout() {
    const data = await this.loader.load('home/about.json');
    if (!data) return;
    if (!this.checkSectionStatus(data, 'about')) return;

    const content = data.content;

    this.setText('[data-content="about-heading"]', content.heading);
    this.setText('[data-content="about-description"]', content.description);

    // Stats with SVG icons
    const statsContainer = document.getElementById('aboutStats');
    if (statsContainer && content.stats) {
      statsContainer.innerHTML = content.stats.map(stat => `
        <div class="stat">
          <div class="stat-icon" style="margin: 0 auto var(--space-xs);">
            ${getSvgIcon(stat.icon || 'network', 32)}
          </div>
          <div class="stat-value">${stat.value}</div>
          <div class="stat-label">${stat.label}</div>
        </div>
      `).join('');
    }

    // Values - Approach - removed (now static HTML)
  }

  // Render Research
  async renderResearch() {
    const data = await this.loader.load('home/research.json');
    if (!data) return;
    if (!this.checkSectionStatus(data, 'research')) return;

    const content = data.content;

    this.setText('[data-content="research-heading"]', content.heading);
    this.setText('[data-content="research-subtitle"]', content.subtitle);

    const container = document.getElementById('researchSubsections');
    if (container && content.subsections) {
      container.innerHTML = content.subsections.map(sub => `
        <article class="research-subsection">
          <h3>${sub.title}</h3>
          <p>${sub.content}</p>
          ${sub.facts ? `<ul class="research-facts">${sub.facts.map(fact => `<li>${fact}</li>`).join('')}</ul>` : ''}
          ${sub.methods ? `<ul class="research-facts">${sub.methods.map(method => `<li>${method}</li>`).join('')}</ul>` : ''}
          ${sub.principles ? `<ul class="research-facts">${sub.principles.map(principle => `<li>${principle}</li>`).join('')}</ul>` : ''}
          ${sub.models ? `<ul class="research-facts">${sub.models.map(model => `<li>${model}</li>`).join('')}</ul>` : ''}
          ${sub.applications ? `<ul class="research-facts">${sub.applications.map(app => `<li>${app}</li>`).join('')}</ul>` : ''}
          ${sub.outcomes ? `<ul class="research-facts">${sub.outcomes.map(outcome => `<li>${outcome}</li>`).join('')}</ul>` : ''}
          ${sub.links ? `<div class="research-links">${sub.links.map(link => `<a href="${link.url}" target="_blank" rel="noopener" class="btn btn-sm">${link.text}</a>`).join('')}</div>` : ''}
          ${sub.badges ? `<div class="badges-bottom">${sub.badges.map(b => `<span class="badge badge-pill" title="${b.title}">${b.abbr}</span>`).join('')}</div>` : ''}
        </article>
      `).join('');
    }
  }

  // Render Charts
  async renderCharts() {
    console.log('[Charts] Starting render...');
    const data = await this.loader.load('home/charts.json');
    console.log('[Charts] Data loaded:', data);
    if (!data) {
      console.log('[Charts] No data, returning');
      return;
    }
    
    // Skip status check for standalone charts page, always render
    if (!this.checkSectionStatus(data, 'charts')) {
      console.log('[Charts] Section not published');
      return;
    }

    const content = data.content;

    this.setText('[data-content="charts-heading"]', content.heading);
    this.setText('[data-content="charts-subtitle"]', content.subtitle);
    this.setText('[data-content="charts-cta"]', content.cta?.text || 'Все графики');

    const container = document.getElementById('chartsGrid');
    console.log('[Charts] Container found:', !!container);
    console.log('[Charts] Charts count:', content.charts?.length);
    
    // Check if this is the standalone charts page
    const isChartsPage = window.location.pathname === '/charts.html' || document.getElementById('charts-list');
    
    // On main page show only 3 charts, on charts.html show all 20
    const chartsToShow = isChartsPage ? content.charts : (content.charts ? content.charts.slice(0, 3) : []);
    console.log('[Charts] Showing:', chartsToShow.length, 'charts');
    
    if (container && chartsToShow) {
      container.innerHTML = chartsToShow.map(chart => `
        <article class="chart-card" data-chart-id="${chart.id}">
          <div class="chart-card-header">
            <h3 class="chart-card-title">${chart.title}</h3>
            <p class="chart-card-description">${chart.description}</p>
          </div>
          <div class="chart-card-visual ${chart.type === 'text' ? 'chart-text-visual' : ''}">
            ${chart.type === 'text' ? 
              `<div class="chart-text-content"><h4>${chart.title}</h4><p>${chart.description}</p></div>` :
              chart.embedUrl ? 
                `<iframe src="${chart.embedUrl}" class="chart-iframe" loading="lazy" frameborder="0" allowfullscreen></iframe>` :
                chart.imageUrl ? 
                  `<img src="${chart.imageUrl}" alt="${chart.title}" class="chart-image" onclick="openChartModal(this.src, this.alt)" />` : 
                  this.renderChartSvg(chart)}
          </div>
          ${chart.badges ? `
            <div class="chart-badges">
              ${chart.badges.map(badge => `
                <span class="chart-badge badge-${badge.color}">
                  <span class="badge-label">${badge.label}</span>
                  <span class="badge-value">${badge.value}</span>
                </span>
              `).join('')}
            </div>
          ` : ''}
          ${chart.insight ? `
            <div class="chart-card-insight">${chart.insight}</div>
          ` : ''}
          ${chart.source ? `
            <div class="chart-card-source">
              ${chart.sourceUrl ? `<a href="${chart.sourceUrl}" target="_blank" rel="noopener noreferrer">${chart.source}</a>` : chart.source}
            </div>
          ` : ''}
          ${!isChartsPage && !chart.priority ? `<a href="/charts.html" class="btn btn-sm" style="margin-top: 12px;">Подробнее</a>` : ''}
        </article>
      `).join('');
    }
  }

  // Render Chart SVG based on type
  renderChartSvg(chart) {
    const chartId = chart.id;
    
    // Line chart - Obesity growth
    if (chartId === 'obesity-growth') {
      return `<svg viewBox="0 0 280 160" class="chart-svg">
        <g class="chart-grid" stroke="#E5E7EB" stroke-width="0.5">
          <line x1="40" y1="10" x2="40" y2="130" />
          <line x1="40" y1="130" x2="270" y2="130" />
          <line x1="40" y1="98" x2="270" y2="98" stroke-dasharray="2" />
          <line x1="40" y1="66" x2="270" y2="66" stroke-dasharray="2" />
          <line x1="40" y1="34" x2="270" y2="34" stroke-dasharray="2" />
        </g>
        <g class="chart-labels" font-size="10" fill="#6B7280">
          <text x="40" y="145" text-anchor="middle">1975</text>
          <text x="86" y="145" text-anchor="middle">1985</text>
          <text x="132" y="145" text-anchor="middle">1995</text>
          <text x="178" y="145" text-anchor="middle">2005</text>
          <text x="224" y="145" text-anchor="middle">2015</text>
          <text x="270" y="145" text-anchor="middle">2024</text>
        </g>
        <g class="chart-axis" font-size="9" fill="#6B7280">
          <text x="30" y="14" text-anchor="end">50%</text>
          <text x="30" y="42" text-anchor="end">40%</text>
          <text x="30" y="70" text-anchor="end">30%</text>
          <text x="30" y="98" text-anchor="end">20%</text>
          <text x="30" y="126" text-anchor="end">0%</text>
        </g>
        <path d="M40,98 L86,86 L132,74 L178,50 L224,30 L270,14" fill="none" stroke="#58A6FF" stroke-width="2.5" />
        <path d="M40,122 L86,114 L132,106 L178,90 L224,74 L270,54" fill="none" stroke="#F85149" stroke-width="2.5" />
        <circle cx="270" cy="14" r="4" fill="#58A6FF" />
        <circle cx="270" cy="54" r="4" fill="#F85149" />
      </svg>`;
    }
    
    // Curve chart - BMI risk
    if (chartId === 'bmi-risk') {
      return `<svg viewBox="0 0 280 160" class="chart-svg">
        <g class="chart-grid" stroke="#E5E7EB" stroke-width="0.5">
          <line x1="40" y1="10" x2="40" y2="130" />
          <line x1="40" y1="130" x2="270" y2="130" />
          <line x1="40" y1="98" x2="270" y2="98" stroke-dasharray="2" />
          <line x1="40" y1="66" x2="270" y2="66" stroke-dasharray="2" />
          <line x1="40" y1="34" x2="270" y2="34" stroke-dasharray="2" />
        </g>
        <g class="chart-labels" font-size="10" fill="#6B7280">
          <text x="40" y="145" text-anchor="middle">18.5</text>
          <text x="78" y="145" text-anchor="middle">22</text>
          <text x="116" y="145" text-anchor="middle">25</text>
          <text x="154" y="145" text-anchor="middle">27</text>
          <text x="192" y="145" text-anchor="middle">30</text>
          <text x="230" y="145" text-anchor="middle">35</text>
          <text x="268" y="145" text-anchor="middle">40</text>
        </g>
        <path d="M40,130 Q90,125 116,120 T154,105 T192,70 T230,38 T270,10" fill="none" stroke="#3FB950" stroke-width="3" />
        <circle cx="154" cy="105" r="4" fill="#3FB950" />
        <circle cx="270" cy="10" r="4" fill="#3FB950" />
        <text x="270" y="25" font-size="10" fill="#3FB950" font-weight="600">+12x риск</text>
      </svg>`;
    }
    
    // Bar chart - Interventions
    if (chartId === 'interventions') {
      return `<svg viewBox="0 0 280 160" class="chart-svg">
        <g class="chart-grid" stroke="#E5E7EB" stroke-width="0.5">
          <line x1="40" y1="10" x2="40" y2="130" />
          <line x1="40" y1="130" x2="270" y2="130" />
          <line x1="40" y1="98" x2="270" y2="98" stroke-dasharray="2" />
          <line x1="40" y1="66" x2="270" y2="66" stroke-dasharray="2" />
        </g>
        <g class="chart-labels" font-size="8" fill="#6B7280">
          <text x="50" y="138" text-anchor="middle">Диета</text>
          <text x="90" y="138" text-anchor="middle">Спорт</text>
          <text x="130" y="138" text-anchor="middle">Повед.</text>
          <text x="170" y="138" text-anchor="middle">GLP-1</text>
          <text x="210" y="138" text-anchor="middle">Комплекс</text>
        </g>
        <rect x="42" y="30" width="16" height="100" fill="#F85149" rx="2" />
        <rect x="82" y="46" width="16" height="84" fill="#F85149" rx="2" />
        <rect x="122" y="88" width="16" height="42" fill="#F85149" rx="2" />
        <rect x="162" y="98" width="16" height="32" fill="#F85149" rx="2" />
        <rect x="202" y="106" width="16" height="24" fill="#F85149" rx="2" />
        <text x="50" y="26" font-size="9" fill="#F85149" text-anchor="middle">85%</text>
        <text x="90" y="42" font-size="9" fill="#F85149" text-anchor="middle">70%</text>
        <text x="130" y="84" font-size="9" fill="#3FB950" text-anchor="middle">35%</text>
        <text x="170" y="94" font-size="9" fill="#3FB950" text-anchor="middle">25%</text>
        <text x="210" y="102" font-size="9" fill="#3FB950" text-anchor="middle">15%</text>
        <rect x="42" y="60" width="16" height="70" fill="#3FB950" rx="2" opacity="0.3" />
        <rect x="82" y="60" width="16" height="84" fill="#3FB950" rx="2" opacity="0.3" />
        <rect x="122" y="60" width="16" height="70" fill="#3FB950" rx="2" opacity="0.3" />
        <rect x="162" y="60" width="16" height="70" fill="#3FB950" rx="2" opacity="0.3" />
        <rect x="202" y="60" width="16" height="70" fill="#3FB950" rx="2" opacity="0.3" />
      </svg>`;
    }
    
    // Show placeholder with chart type name for other charts
    const typeNames = {
      'adherence': 'Adherence (Retention)',
      'yoyo-effect': 'Йо-йо эффект',
      'behavior-therapy': 'Поведенческая терапия',
      'factors-weight': 'Факторы веса',
      'digital-health-market': 'Рынок Digital Health',
      'behavior-funnel': 'Funnel поведения',
      'economic-cost': 'Экономический ущерб',
      'ai-vs-human': 'AI vs Человек',
      'self-monitoring': 'Самомониторинг',
      'nudging-effect': 'Эффект Nudging',
      'time-to-result': 'Время до результата',
      'triggers-heatmap': 'Триггеры питания',
      'combined-therapy': 'Комбинированная терапия',
      'personalization': 'Персонализация',
      'ltv-user': 'Lifetime Value',
      'habit-formation': 'Формирование привычки',
      'user-journey': 'User Journey'
    };
    
    return `<div class="chart-placeholder">
      <div class="chart-type-label">${typeNames[chartId] || chartId}</div>
    </div>`;
  }

  // Render Services
  async renderServices() {
    const data = await this.loader.load('home/services.json');
    if (!data) return;
    if (!this.checkSectionStatus(data, 'services')) return;

    const content = data.content;
    this.setText('[data-content="services-heading"]', content.heading);

    const container = document.getElementById('servicesGrid');
    if (container && content.items) {
      container.innerHTML = content.items.map(service => `
        <article class="card">
          <div class="card-icon">${this.getIcon(service.icon)}</div>
          <h3>${service.title}</h3>
          <p>${service.description}</p>
          <ul class="service-features">
            ${service.features.map(f => `<li>${f}</li>`).join('')}
          </ul>
          <a href="${service.cta.link}" class="btn btn-sm">${service.cta.text}</a>
        </article>
      `).join('');
    }
  }

  // Render Product
  async renderProduct() {
    const data = await this.loader.load('home/product.json');
    if (!data) return;
    if (!this.checkSectionStatus(data, 'product')) return;

    const content = data.content;

    this.setText('[data-content="product-heading"]', content.heading);
    this.setText('[data-content="product-description"]', content.description);

    const cta = document.querySelector('[data-content="product-cta"]');
    if (cta && content.cta) {
      cta.textContent = content.cta.text;
    }

    // Render badges
    const badgesContainer = document.getElementById('productBadges');
    if (badgesContainer && content.badges) {
      badgesContainer.innerHTML = content.badges.map(badge => 
        badge.isExternal ? 
          `<a href="${badge.link}" target="_blank" rel="noopener noreferrer" class="badge badge-accent">${badge.text}</a>` :
          `<a href="${badge.link}" class="badge">${badge.text}</a>`
      ).join('');
    }

    // Render features
    const container = document.getElementById('productFeatures');
    if (container && content.features) {
      container.innerHTML = content.features.map(feature => `
        <div class="card text-center">
          <div class="card-icon" style="margin: 0 auto var(--space-sm);">${this.getIcon(feature.icon)}</div>
          <h3>${feature.title}</h3>
          <p>${feature.description}</p>
          ${feature.link ? (feature.isExternal ? 
            `<a href="${feature.link}" target="_blank" rel="noopener noreferrer" class="btn btn-sm" style="margin-top: 12px;">Подробнее →</a>` : 
            `<a href="${feature.link}" class="btn btn-sm" style="margin-top: 12px;">Подробнее</a>`) : ''}
          ${feature.badge ? `<span class="badge badge-accent" style="margin-top: 8px;">${feature.badge}</span>` : ''}
        </div>
      `).join('');
    }

    // Render experiment section
    const experimentContainer = document.getElementById('experimentSection');
    if (experimentContainer && content.experiment) {
      const exp = content.experiment;
      experimentContainer.innerHTML = `
        <div class="experiment-card">
          <h3>${exp.title}</h3>
          <p>${exp.description}</p>
          <ul class="experiment-features">
            ${exp.features.map(f => `<li>${f}</li>`).join('')}
          </ul>
          <div class="experiment-groups">
            <div class="experiment-group group-a">
              <h4>${exp.groups.a.title}</h4>
              <p>${exp.groups.a.description}</p>
              <div class="interventions-list">
                ${exp.groups.a.interventions.map(i => `<span class="intervention-tag">${i}</span>`).join('')}
              </div>
            </div>
            <div class="experiment-group group-b">
              <h4>${exp.groups.b.title}</h4>
              <p>${exp.groups.b.description}</p>
              <div class="interventions-list">
                ${exp.groups.b.interventions.map(i => `<span class="intervention-tag">${i}</span>`).join('')}
              </div>
            </div>
          </div>
          <a href="${exp.link}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${exp.cta}</a>
        </div>
      `;
    }
  }

  // Render Advantages
  async renderAdvantages() {
    const data = await this.loader.load('home/advantages.json');
    if (!data) return;
    if (!this.checkSectionStatus(data, 'advantages')) return;

    const content = data.content;
    this.setText('[data-content="advantages-heading"]', content.heading);

    const container = document.getElementById('advantagesGrid');
    if (container && content.items) {
      container.innerHTML = content.items.map(item => `
        <div class="card">
          <span class="text-accent" style="font-family: var(--font-mono); font-size: 24px; font-weight: 600;">${item.number}</span>
          <h3 class="mt-sm">${item.title}</h3>
          <p>${item.description}</p>
        </div>
      `).join('');
    }
  }

  // Render Partners
  async renderPartners() {
    const data = await this.loader.load('home/partners.json');
    if (!data) return;
    if (!this.checkSectionStatus(data, 'partners')) return;

    const content = data.content;

    this.setText('[data-content="partners-heading"]', content.heading);
    this.setText('[data-content="partners-subtitle"]', content.subtitle);

    const container = document.getElementById('partnersGrid');
    if (container && content.items) {
      container.innerHTML = content.items.map(partner => {
        // Render logo: image or text fallback
        const logoHtml = partner.logoImage 
          ? `<img src="${partner.logoImage.src}" alt="${partner.logoImage.alt || partner.name}" 
               width="${partner.logoImage.width || 60}" height="${partner.logoImage.height || 60}"
               class="partner-logo-img" loading="lazy"
               onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">
             <div class="partner-logo-text" style="display:none">${partner.shortName}</div>`
          : `<div class="partner-logo-text">${partner.shortName}</div>`;
        
        const typeLabel = partner.type === 'grant' ? 'Фонд' 
          : partner.type === 'academic' ? 'Учебное заведение' 
          : partner.type === 'company' ? 'Компания' 
          : partner.type === 'ecosystem' ? 'Экосистема'
          : partner.type || 'Партнёр';
        
        return `
          <article class="card partner-card" data-el-id="partner-card">
            <div class="partner-logo">${logoHtml}</div>
            <span class="partner-type" data-el-id="partner-type">${typeLabel}</span>
            <h3 data-el-id="partner-name">${partner.name}</h3>
            <p data-el-id="partner-description">${partner.description}</p>
            ${partner.programs ? `
              <ul class="partner-programs" data-el-id="partner-programs">
                ${partner.programs.map(p => `<li data-el-id="partner-program-item">${p}</li>`).join('')}
              </ul>
            ` : ''}
            ${partner.directions ? `
              <ul class="partner-programs" data-el-id="partner-directions">
                ${partner.directions.map(d => `<li data-el-id="partner-direction-item">${d}</li>`).join('')}
              </ul>
            ` : ''}
            <a href="${partner.url}" target="_blank" rel="noopener noreferrer" class="btn btn-sm mt-md" data-el-id="partner-link">Перейти</a>
          </article>
        `;
      }).join('');
    }
  }

  // Render Tariffs
  async renderTariffs() {
    const data = await this.loader.load('home/tariffs.json');
    if (!data) return;
    if (!this.checkSectionStatus(data, 'tariffs')) return;

    const content = data.content;

    this.setText('[data-content="tariffs-heading"]', content.heading);
    this.setText('[data-content="tariffs-subtitle"]', content.subtitle);

    const container = document.getElementById('tariffsGrid');
    if (container && content.items) {
      container.innerHTML = content.items.map(tariff => `
        <article class="card tariff-card ${tariff.popular ? 'popular' : ''}">
          <h3 class="tariff-name">${tariff.name}</h3>
          <div class="tariff-price">
            ${tariff.price ? `${tariff.price.toLocaleString()} ₽` : 'По запросу'}
            ${tariff.price ? `<span class="period">/ ${tariff.period}</span>` : ''}
          </div>
          <p class="tariff-description">${tariff.description}</p>
          <ul class="tariff-features">
            ${tariff.features.map(f => `
              <li>
                <span class="${f.included ? 'included' : 'excluded'}">${f.included ? '✓' : '×'}</span>
                ${f.text}
              </li>
            `).join('')}
          </ul>
          <a href="${tariff.cta.link}" class="btn ${tariff.popular ? 'btn-primary' : ''}">${tariff.cta.text}</a>
        </article>
      `).join('');
    }
  }

  // Render Contact
  async renderContact() {
    const data = await this.loader.load('home/contact.json');
    if (!data) return;
    if (!this.checkSectionStatus(data, 'contact')) return;

    const content = data.content;

    this.setText('[data-content="contact-heading"]', content.heading);
    this.setText('[data-content="contact-subtitle"]', content.subtitle);

    const container = document.getElementById('contactInfo');
    if (container && content.info) {
      container.innerHTML = `
        <div class="contact-item">
          <div>
            <p class="contact-label">Email</p>
            <p class="contact-value"><a href="mailto:${content.info.email}">${content.info.email}</a></p>
          </div>
        </div>
        <div class="contact-item">
          <div>
            <p class="contact-label">Телефон</p>
            <p class="contact-value"><a href="tel:${content.info.phone}">${content.info.phone}</a></p>
          </div>
        </div>
        <div class="contact-item">
          <div>
            <p class="contact-label">Адрес</p>
            <p class="contact-value">${content.info.address}</p>
          </div>
        </div>
        <div class="contact-item">
          <div>
            <p class="contact-label">Время работы</p>
            <p class="contact-value">${content.info.workHours}</p>
          </div>
        </div>
      `;
    }
  }

  // Render Footer
  async renderFooter() {
    // Load footer data
    const [contacts, legal, site] = await Promise.all([
      this.loader.load('footer/contacts.json'),
      this.loader.load('footer/legal.json'),
      this.loader.load('_meta/site.json')
    ]);

    // Description
    this.setText('[data-content="footer-description"]', 
      'Инновационные решения для здорового образа жизни. Система Нутричат — контроль питания и ЗОЖ.');

    // Company links
    const companyLinks = document.getElementById('footerCompanyLinks');
    if (companyLinks) {
      companyLinks.innerHTML = `
        <li><a href="#about">О нас</a></li>
        <li><a href="#services">Услуги</a></li>
        <li><a href="#product">Продукт</a></li>
        <li><a href="#contact">Контакты</a></li>
      `;
    }

    // Legal links
    const legalLinks = document.getElementById('footerLegalLinks');
    if (legalLinks && legal) {
      legalLinks.innerHTML = legal.links.map(link => 
        `<li><a href="${link.url}">${link.text}</a></li>`
      ).join('');
    }

    // Requisites
    const requisites = document.getElementById('footerRequisites');
    if (requisites && site) {
      requisites.innerHTML = `ООО «БМИТЕХ» | ИНН: ${site.company.inn} | ОГРН: ${site.company.ogrn}`;
    }

    // Copyright
    const copyright = document.getElementById('footerCopyright');
    if (copyright && legal) {
      const year = new Date().getFullYear();
      copyright.textContent = `© ${year} BMITECH. Все права защищены.`;
    }
  }

  // Helper: Set text content
  setText(selector, text) {
    const el = document.querySelector(selector);
    if (el) el.textContent = text;
  }

  // Helper: Get icon SVG
  getIcon(name) {
    const icons = {
      code: getSvgIcon('code', 40),
      chart: getSvgIcon('chart', 40),
      link: getSvgIcon('link', 40),
      brain: getSvgIcon('brain', 40),
      target: getSvgIcon('target', 40),
      book: getSvgIcon('book', 40),
      users: getSvgIcon('users', 40),
      utensils: getSvgIcon('utensils', 40),
      calendar: getSvgIcon('calendar', 40),
      rocket: getSvgIcon('rocket', 40),
      star: getSvgIcon('target', 40),
      flask: getSvgIcon('flask', 40)
    };
    return icons[name] || getSvgIcon('network', 40);
  }

  // Render all
  async renderAll() {
    await Promise.all([
      this.renderNavigation(),
      this.renderHero(),
      this.renderBanners(),
      this.renderAbout(),
      this.renderResearch(),
      this.renderCharts(),
      this.renderServices(),
      this.renderProduct(),
      this.renderAdvantages(),
      this.renderPartners(),
      this.renderTariffs(),
      this.renderContact(),
      this.renderFooter()
    ]);
  }
}

// ============================================
// MOBILE MENU
// ============================================
class MobileMenu {
  constructor() {
    this.toggle = document.getElementById('navToggle');
    this.list = document.getElementById('navList');
    this.init();
  }

  init() {
    if (!this.toggle || !this.list) return;

    this.toggle.addEventListener('click', () => {
      this.list.classList.toggle('active');
      this.toggle.classList.toggle('active');
    });

    // Close on link click
    this.list.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        this.list.classList.remove('active');
        this.toggle.classList.remove('active');
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!this.toggle.contains(e.target) && !this.list.contains(e.target)) {
        this.list.classList.remove('active');
        this.toggle.classList.remove('active');
      }
    });
  }
}

// ============================================
// SCROLL ANIMATIONS
// ============================================
class ScrollAnimations {
  constructor() {
    this.init();
  }

  init() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: CONFIG.animationThreshold }
    );

    document.querySelectorAll('.fade-in, .section, .card').forEach(el => {
      el.classList.add('fade-in');
      observer.observe(el);
    });
  }
}

// ============================================
// SMOOTH SCROLL
// ============================================
class SmoothScroll {
  constructor() {
    this.init();
  }

  init() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (href === '#') return;

        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }
}

// ============================================
// FORM HANDLER
// ============================================
class FormHandler {
  constructor() {
    this.form = document.getElementById('contactForm');
    this.init();
  }

  init() {
    if (!this.form) return;

    this.form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const formData = new FormData(this.form);
      const data = Object.fromEntries(formData.entries());

      // Get submit button
      const btn = this.form.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Отправка...';

      try {
        // Simulate send (replace with actual endpoint)
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Show success
        alert('Сообщение отправлено! Мы свяжемся с вами в ближайшее время.');
        this.form.reset();
      } catch (error) {
        alert('Ошибка отправки. Попробуйте ещё раз.');
      } finally {
        btn.disabled = false;
        btn.textContent = originalText;
      }
    });
  }
}

// ============================================
// CHART MODAL FUNCTIONS
// ============================================
window.openChartModal = function(src, alt) {
  const overlay = document.createElement('div');
  overlay.className = 'chart-modal-overlay';
  overlay.onclick = window.closeChartModal;

  const container = document.createElement('div');
  container.className = 'chart-modal-container';

  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  img.className = 'chart-image-full';

  const closeBtn = document.createElement('button');
  closeBtn.className = 'chart-close-btn';
  closeBtn.innerHTML = '×';
  closeBtn.onclick = window.closeChartModal;

  container.appendChild(img);
  container.appendChild(closeBtn);
  document.body.appendChild(overlay);
  document.body.appendChild(container);
  document.body.style.overflow = 'hidden';
}

window.closeChartModal = function() {
  const overlay = document.querySelector('.chart-modal-overlay');
  const container = document.querySelector('.chart-modal-container');
  if (overlay) overlay.remove();
  if (container) container.remove();
  document.body.style.overflow = '';
}

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeChartModal();
});

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  // Initialize classes
  new ThemeSwitcher();
  
  const loader = new ContentLoader();
  const renderer = new ContentRenderer(loader);
  
  renderer.renderAll().then(() => {
    console.log('Content loaded successfully');
  });
  
  new MobileMenu();
  new ScrollAnimations();
  new SmoothScroll();
  new FormHandler();
});
