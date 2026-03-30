/**
 * BMITECH Website - Main JavaScript
 * Version: 0.2.0
 * Handles: Content loading, Theme switching, Interactions
 */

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
  }

  // Render Hero Banners
  async renderBanners() {
    try {
      const response = await fetch(this.loader.basePath + 'home/hero_banners/');
      if (!response.ok) return;
      
      const html = await response.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const links = doc.querySelectorAll('a[href$=".json"]');
      
      const banners = [];
      for (const link of links) {
        const filename = link.getAttribute('href');
        const banner = await this.loader.load('home/hero_banners/' + filename);
        if (banner && banner.status === 'published') {
          banners.push(banner);
        }
      }
      
      if (banners.length === 0) return;
      
      banners.sort((a, b) => a.order - b.order);
      
      const track = document.getElementById('bannersTrack');
      const nav = document.querySelector('.banners-nav');
      
      if (track) {
        track.innerHTML = banners.map((banner, index) => `
          <div class="banner-slide ${index === 0 ? 'active' : ''}" data-index="${index}">
            <div class="banner-icon">${banner.icon}</div>
            <div class="banner-title">${banner.title}</div>
            <div class="banner-text">${banner.text}</div>
            <div class="banner-source">${banner.source}</div>
          </div>
        `).join('');
      }
      
      if (nav) {
        nav.innerHTML = banners.map((_, index) => `
          <button class="banner-dot ${index === 0 ? 'active' : ''}" data-index="${index}" data-el-id="banner-dot-${index}"></button>
        `).join('');
        
        nav.addEventListener('click', (e) => {
          if (e.target.classList.contains('banner-dot')) {
            const index = parseInt(e.target.dataset.index);
            this.showBanner(index, banners.length);
          }
        });
      }
      
      // Auto-rotate banners
      let currentIndex = 0;
      setInterval(() => {
        currentIndex = (currentIndex + 1) % banners.length;
        this.showBanner(currentIndex, banners.length);
      }, 5000);
      
    } catch (e) {
      console.log('Banners not loaded:', e.message);
    }
  }
  
  showBanner(index, total) {
    const slides = document.querySelectorAll('.banner-slide');
    const dots = document.querySelectorAll('.banner-dot');
    
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
    });
    
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }

  // Render About
  async renderAbout() {
    const data = await this.loader.load('home/about.json');
    if (!data) return;
    if (!this.checkSectionStatus(data, 'about')) return;

    const content = data.content;

    this.setText('[data-content="about-heading"]', content.heading);
    this.setText('[data-content="about-description"]', content.description);

    // Stats
    const statsContainer = document.getElementById('aboutStats');
    if (statsContainer && content.stats) {
      statsContainer.innerHTML = content.stats.map(stat => `
        <div class="stat">
          <div class="stat-value">${stat.value}</div>
          <div class="stat-label">${stat.label}</div>
        </div>
      `).join('');
    }

    // Values
    const valuesContainer = document.getElementById('aboutValues');
    if (valuesContainer && content.values) {
      valuesContainer.innerHTML = content.values.map(value => `
        <div class="card">
          <p class="text-accent">${value}</p>
        </div>
      `).join('');
    }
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
          ${sub.facts ? `
            <ul class="research-facts">
              ${sub.facts.map(fact => `<li>${fact}</li>`).join('')}
            </ul>
          ` : ''}
          ${sub.methods ? `
            <ul class="research-facts">
              ${sub.methods.map(method => `<li>${method}</li>`).join('')}
            </ul>
          ` : ''}
          ${sub.principles ? `
            <ul class="research-facts">
              ${sub.principles.map(principle => `<li>${principle}</li>`).join('')}
            </ul>
          ` : ''}
          ${sub.models ? `
            <ul class="research-facts">
              ${sub.models.map(model => `<li>${model}</li>`).join('')}
            </ul>
          ` : ''}
          ${sub.applications ? `
            <ul class="research-facts">
              ${sub.applications.map(app => `<li>${app}</li>`).join('')}
            </ul>
          ` : ''}
          ${sub.links ? `
            <div class="research-links">
              ${sub.links.map(link => `<a href="${link.url}" target="_blank" rel="noopener" class="btn btn-sm">${link.text}</a>`).join('')}
            </div>
          ` : ''}
        </article>
      `).join('');
    }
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

    const container = document.getElementById('productFeatures');
    if (container && content.features) {
      container.innerHTML = content.features.map(feature => `
        <div class="card text-center">
          <div class="card-icon" style="margin: 0 auto var(--space-sm);">${this.getIcon(feature.icon)}</div>
          <h3>${feature.title}</h3>
          <p>${feature.description}</p>
        </div>
      `).join('');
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
      container.innerHTML = content.items.map(partner => `
        <article class="card partner-card">
          <div class="partner-logo">${partner.shortName}</div>
          <span class="partner-type">${partner.type === 'grant' ? 'Фонд' : 'Учебное заведение'}</span>
          <h3>${partner.name}</h3>
          <p>${partner.description}</p>
          ${partner.programs ? `
            <ul class="partner-programs">
              ${partner.programs.map(p => `<li>${p}</li>`).join('')}
            </ul>
          ` : ''}
          ${partner.directions ? `
            <ul class="partner-programs">
              ${partner.directions.map(d => `<li>${d}</li>`).join('')}
            </ul>
          ` : ''}
          <a href="${partner.url}" target="_blank" rel="noopener" class="btn btn-sm mt-md">Перейти</a>
        </article>
      `).join('');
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
      code: '&#60;/&#62;',
      chart: '&#9632;',
      link: '&#8594;',
      brain: '&#9679;',
      target: '&#9673;',
      book: '&#128214;',
      users: '&#128101;',
      utensils: '&#127860;',
      calendar: '&#128197;',
      star: '&#9733;'
    };
    return icons[name] || '&#9679;';
  }

  // Render all
  async renderAll() {
    await Promise.all([
      this.renderNavigation(),
      this.renderHero(),
      this.renderBanners(),
      this.renderAbout(),
      this.renderResearch(),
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
