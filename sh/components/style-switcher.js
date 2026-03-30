/**
 * Style Switcher Component
 * Позволяет переключаться между вариантами оформления
 */

const StyleSwitcher = {
  currentStyle: 'tempus',
  
  styles: {
    tempus: {
      '--color-bg-primary': '#0D1117',
      '--color-bg-secondary': '#161B22',
      '--color-bg-tertiary': '#21262D',
      '--color-text-primary': '#F0F6FC',
      '--color-text-secondary': '#8B949E',
      '--color-accent': '#58A6FF',
      '--color-accent-hover': '#79B8FF',
      '--color-border': '#30363D',
      '--color-success': '#238636',
      '--color-error': '#F85149'
    },
    paige: {
      '--color-bg-primary': '#FFFFFF',
      '--color-bg-secondary': '#F8F9FA',
      '--color-bg-tertiary': '#F3F4F6',
      '--color-text-primary': '#1A1A2E',
      '--color-text-secondary': '#6B7280',
      '--color-accent': '#6366F1',
      '--color-accent-hover': '#818CF8',
      '--color-border': '#E5E7EB',
      '--color-success': '#10B981',
      '--color-error': '#EF4444'
    },
    heartforce: {
      '--color-bg-primary': '#FFFFFF',
      '--color-bg-secondary': '#F0FDF4',
      '--color-bg-tertiary': '#ECFDF5',
      '--color-text-primary': '#111827',
      '--color-text-secondary': '#4B5563',
      '--color-accent': '#059669',
      '--color-accent-hover': '#10B981',
      '--color-border': '#D1D5DB',
      '--color-success': '#059669',
      '--color-error': '#DC2626'
    }
  },

  init() {
    const saved = localStorage.getItem('bmi-style');
    if (saved && this.styles[saved]) {
      this.currentStyle = saved;
    }
    this.applyStyle(this.currentStyle);
    this.createUI();
  },

  applyStyle(styleName) {
    const root = document.documentElement;
    const style = this.styles[styleName];
    
    if (!style) return;
    
    Object.entries(style).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
    
    this.currentStyle = styleName;
    
    if (typeof window.onStyleChange === 'function') {
      window.onStyleChange(styleName);
    }
  },

  createUI() {
    if (document.getElementById('style-switcher')) return;
    
    const container = document.createElement('div');
    container.id = 'style-switcher';
    container.innerHTML = `
      <style>
        #style-switcher {
          position: fixed;
          top: 24px;
          right: 24px;
          z-index: 9999;
          display: flex;
          gap: 8px;
          padding: 8px;
          background: var(--color-bg-secondary, #161B22);
          border: 1px solid var(--color-border, #30363D);
          border-radius: 8px;
          font-family: 'IBM Plex Sans', sans-serif;
        }
        
        #style-switcher button {
          padding: 8px 16px;
          border: 1px solid var(--color-border, #30363D);
          background: transparent;
          color: var(--color-text-secondary, #8B949E);
          font-size: 12px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          cursor: pointer;
          border-radius: 4px;
          transition: all 0.2s ease;
        }
        
        #style-switcher button:hover {
          border-color: var(--color-accent, #58A6FF);
          color: var(--color-accent, #58A6FF);
        }
        
        #style-switcher button.active {
          background: var(--color-accent, #58A6FF);
          color: var(--color-bg-primary, #0D1117);
          border-color: var(--color-accent, #58A6FF);
        }
        
        @media (max-width: 480px) {
          #style-switcher {
            top: auto;
            bottom: 16px;
            right: 16px;
            left: 16px;
            justify-content: center;
          }
        }
      </style>
      <button data-style="tempus" class="${this.currentStyle === 'tempus' ? 'active' : ''}">Tempus</button>
      <button data-style="paige" class="${this.currentStyle === 'paige' ? 'active' : ''}">Paige</button>
      <button data-style="heartforce" class="${this.currentStyle === 'heartforce' ? 'active' : ''}">HeartForce</button>
    `;
    
    document.body.appendChild(container);
    
    container.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const style = e.target.dataset.style;
        this.setStyle(style);
      });
    });
  },

  setStyle(styleName) {
    if (!this.styles[styleName]) return;
    
    this.applyStyle(styleName);
    localStorage.setItem('bmi-style', styleName);
    
    document.querySelectorAll('#style-switcher button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.style === styleName);
    });
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => StyleSwitcher.init());
} else {
  StyleSwitcher.init();
}

window.StyleSwitcher = StyleSwitcher;
