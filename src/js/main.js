/**
 * NutriChat App - Main JS
 * Основной файл приложения
 */

import Chart from 'chart.js/auto';
import { SankeyController, Flow } from 'chartjs-chart-sankey';
import { TreemapController, TreemapElement } from 'chartjs-chart-treemap';

Chart.register(SankeyController, Flow, TreemapController, TreemapElement);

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
  </svg>`,

  // Disease icons
  obesity: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="svg-icon svg-icon-obesity">
    <circle cx="12" cy="8" r="4"/>
    <path d="M12 12v6"/>
    <ellipse cx="12" cy="19" rx="6" ry="3"/>
    <circle cx="12" cy="19" r="6" stroke-dasharray="3 2">
      <animate attributeName="r" values="6;6.5;6" dur="2s" repeatCount="indefinite"/>
    </circle>
  </svg>`,

  diabetes: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-diabetes">
    <circle cx="12" cy="6" r="3"/>
    <circle cx="12" cy="16" r="4"/>
    <line x1="12" y1="9" x2="12" y2="12"/>
    <circle cx="12" cy="16" r="2" fill="currentColor">
      <animate attributeName="r" values="2;2.5;2" dur="1.5s" repeatCount="indefinite"/>
    </circle>
  </svg>`,

  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-heart">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    <path d="M12 5.67L12 5.67" stroke-linecap="round">
      <animate attributeName="d" values="M12 5.67 L12 5.67;M10 5.67 L14 5.67;M12 5.67 L12 5.67" dur="0.8s" repeatCount="indefinite"/>
    </path>
  </svg>`,

  blood_pressure: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-blood_pressure">
    <rect x="6" y="4" width="12" height="16" rx="2"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <polyline points="8 14 10 16 12 12 14 18 16 14"/>
    <circle cx="12" cy="16" r="1" fill="currentColor">
      <animate attributeName="cy" values="16;14;18;16" dur="1s" repeatCount="indefinite"/>
    </circle>
  </svg>`,

  cancer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-cancer">
    <circle cx="12" cy="12" r="5"/>
    <circle cx="12" cy="12" r="2"/>
    <line x1="12" y1="2" x2="12" y2="7"/>
    <line x1="12" y1="17" x2="12" y2="22"/>
    <line x1="2" y1="12" x2="7" y2="12"/>
    <line x1="17" y1="12" x2="22" y2="12"/>
    <circle cx="12" cy="12" r="5" stroke-dasharray="2 2">
      <animateTransform attributeName="transform" type="rotate" values="0 12 12;360 12 12" dur="10s" repeatCount="indefinite"/>
    </circle>
  </svg>`,

  liver: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="svg-icon svg-icon-liver">
    <path d="M18 10c0-3-2-5-5-5s-5 2-5 5c0 4 2 8 5 9s5-5 5-9z"/>
    <circle cx="11" cy="10" r="1" fill="currentColor">
      <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite"/>
    </circle>
    <circle cx="14" cy="11" r="1.2" fill="currentColor">
      <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite"/>
    </circle>
  </svg>`,

  gallbladder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-gallbladder">
    <ellipse cx="12" cy="14" rx="5" ry="7"/>
    <line x1="12" y1="7" x2="12" y2="3"/>
    <circle cx="12" cy="14" r="2" fill="currentColor">
      <animate attributeName="r" values="2;2.5;2" dur="2s" repeatCount="indefinite"/>
    </circle>
  </svg>`,

  joint: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-joint">
    <circle cx="9" cy="9" r="3"/>
    <circle cx="15" cy="15" r="3"/>
    <line x1="11" y1="11" x2="13" y2="13"/>
    <path d="M9 12v3a3 3 0 0 0 3 3h0"/>
    <circle cx="9" cy="9" r="1" fill="currentColor">
      <animate attributeName="r" values="1;1.5;1" dur="1s" repeatCount="indefinite"/>
    </circle>
  </svg>`,

  lungs: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="svg-icon svg-icon-lungs">
    <path d="M12 4v8"/>
    <path d="M12 12c-3 0-5 2-5 5s2 4 5 4 5-1 5-4-2-5-5-5z"/>
    <path d="M12 12c3 0 5 2 5 5s-2 4-5 4"/>
    <ellipse cx="10" cy="15" rx="2" ry="3">
      <animate attributeName="rx" values="2;2.5;2" dur="2s" repeatCount="indefinite"/>
    </ellipse>
    <ellipse cx="14" cy="15" rx="2" ry="3">
      <animate attributeName="rx" values="2;2.5;2" dur="2s" repeatCount="indefinite"/>
    </ellipse>
  </svg>`,

  reproductive: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon svg-icon-reproductive">
    <circle cx="12" cy="10" r="4"/>
    <path d="M12 14v6"/>
    <path d="M9 18h6"/>
    <circle cx="12" cy="10" r="1.5" fill="currentColor">
      <animate attributeName="r" values="1.5;2;1.5" dur="1.5s" repeatCount="indefinite"/>
    </circle>
  </svg>`,

  dementia: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="svg-icon svg-icon-dementia">
    <path d="M12 4c-4 0-7 3-7 7 0 3 2 5 4 6v2h6v-2c2-1 4-3 4-6 0-4-3-7-7-7z"/>
    <path d="M9 10h6"/>
    <path d="M9 13h6"/>
    <circle cx="9" cy="16" r="0.5" fill="currentColor"/>
    <circle cx="15" cy="16" r="0.5" fill="currentColor"/>
    <path d="M10 7c0-1 1-2 2-2s2 1 2 2" stroke-dasharray="2 1"/>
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

    // Render promo banners (supports both single promoBanner and array promoBanners)
    const heroContent = document.getElementById('heroContent');
    if (heroContent && (content.promoBanners || content.promoBanner)) {
      // Remove existing banners container
      heroContent.querySelectorAll('.hero-promo-banners').forEach(el => el.remove());
      
      // Get banners array (support both formats)
      const banners = content.promoBanners || (content.promoBanner ? [content.promoBanner] : []);
      
      // Create container
      const container = document.createElement('div');
      container.className = 'hero-promo-banners';
      
      // Render each banner
      banners.forEach((promo) => {
        const banner = document.createElement('div');
        banner.className = 'hero-promo-banner';
        banner.innerHTML = `
          ${promo.logo ? `<img src="${promo.logo}" alt="${promo.title}" class="hero-promo-logo">` : ''}
          <div class="hero-promo-title">${promo.title}</div>
          <div class="hero-promo-subtitle">${promo.subtitle}</div>
          ${promo.badges ? `
          <div class="hero-promo-badges chart-badges">
            ${promo.badges.map(badge => `
              <span class="chart-badge badge-${badge.color}">
                <span class="badge-label">${badge.label}</span>
                <span class="badge-value">${badge.value}</span>
              </span>
            `).join('')}
          </div>
          ` : ''}
          ${promo.features ? `
            <ul class="hero-promo-features">
              ${promo.features.map(f => `<li>${f}</li>`).join('')}
            </ul>
          ` : ''}
          <a href="${promo.url}" target="${promo.target || '_blank'}" class="hero-promo-cta">
            Подробнее →
          </a>
        `;
        container.appendChild(banner);
      });
      
      heroContent.appendChild(container);
    }
    
    // Load diet-radar component
    const dietRadarEl = document.querySelector('[data-component="diet-radar"]');
    if (dietRadarEl) {
      console.log('[DietRadar] Found element, loading...');
      try {
        const response = await fetch('/components/diet-radar.html');
        console.log('[DietRadar] Fetch status:', response.status);
        if (response.ok) {
          const html = await response.text();
          console.log('[DietRadar] HTML length:', html.length);
          dietRadarEl.innerHTML = html;
          
          // Execute inline scripts
          dietRadarEl.querySelectorAll('script').forEach(oldScript => {
            const newScript = document.createElement('script');
            newScript.textContent = oldScript.textContent;
            newScript.type = oldScript.type;
            oldScript.replaceWith(newScript);
          });
          console.log('[DietRadar] Scripts executed');
        }
      } catch (e) {
        console.warn('Failed to load diet-radar component:', e);
      }
    } else {
      console.log('[DietRadar] Element not found');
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

  // Disease color map — shared across all charts and widgets
  diseaseColors = {
    diabetes:     { bg: 'rgba(88, 166, 255, 0.15)', border: '#58A6FF', text: '#58A6FF' },
    cvd:          { bg: 'rgba(239, 68, 68, 0.15)',  border: '#EF4444', text: '#EF4444' },
    hypertension: { bg: 'rgba(249, 115, 22, 0.15)', border: '#F97316', text: '#F97316' },
    cancer:       { bg: 'rgba(236, 72, 153, 0.15)', border: '#EC4899', text: '#EC4899' },
    nafld:        { bg: 'rgba(16, 185, 129, 0.15)', border: '#10B981', text: '#10B981' },
    gallbladder:  { bg: 'rgba(139, 92, 246, 0.15)', border: '#8B5CF6', text: '#8B5CF6' },
    gout:         { bg: 'rgba(245, 158, 11, 0.15)', border: '#F59E0B', text: '#F59E0B' },
    apnea:        { bg: 'rgba(6, 182, 212, 0.15)',  border: '#06B6D4', text: '#06B6D4' },
    depression:   { bg: 'rgba(168, 85, 247, 0.15)', border: '#A855F7', text: '#A855F7' },
    arthritis:    { bg: 'rgba(34, 197, 94, 0.15)',  border: '#22C55E', text: '#22C55E' },
    infertility:  { bg: 'rgba(244, 63, 94, 0.15)',  border: '#F43F5E', text: '#F43F5E' },
    dementia:     { bg: 'rgba(99, 102, 241, 0.15)', border: '#6366F1', text: '#6366F1' },
  };

  // Render Diseases Visualization
  async renderDiseases() {
    const data = await this.loader.load('home/diseases.json');
    if (!data) return;
    if (!this.checkSectionStatus(data, 'diseases')) return;

    const content = data.content;
    
    this.setText('[data-content="diseases-heading"]', content.heading);
    this.setText('[data-content="diseases-subtitle"]', content.subtitle);

    const items = content.items || [];
    
    this.renderDiseasesBubble(items);
    this.renderDiseaseWidgets(items, 'bubbleWidgetsLeft', 'bubbleWidgetsRight');
    this.renderDiseaseLegend(items);
    this.setupDiseasesViewSwitcher(items);
  }

  renderDiseaseLegend(items) {
    const el = document.getElementById('diseasesLegend');
    if (!el) return;
    el.innerHTML = items.map(item => {
      const c = this.diseaseColors[item.id] || this.diseaseColors.diabetes;
      return `<span class="legend-item" data-disease="${item.id}" style="--legend-color:${c.border}; --legend-bg:${c.bg};">
        <span class="legend-dot" style="background:${c.border}; border-color:${c.border};"></span>
        <span class="legend-name">${item.shortName}</span>
        <span class="legend-icd">${item.icd}</span>
      </span>`;
    }).join('');

    el.querySelectorAll('.legend-item').forEach(li => {
      li.addEventListener('click', () => {
        const item = items.find(i => i.id === li.dataset.disease);
        if (item) this.openDiseaseModal(item);
      });
    });
  }

  renderDiseaseWidgets(items, leftId, rightId) {
    const midPoint = Math.ceil(items.length / 2);
    const leftItems = items.slice(0, midPoint);
    const rightItems = items.slice(midPoint);

    const widgetHTML = (item) => {
      const c = this.diseaseColors[item.id] || this.diseaseColors.diabetes;
      return `
        <article class="disease-widget" data-disease="${item.id}" style="--widget-color:${c.border}; --widget-bg:${c.bg};">
          <div class="disease-widget-header">
            <span class="disease-widget-name" style="color:${c.text}">${item.shortName}</span>
            <span class="disease-widget-risk">${item.riskMultiplier}</span>
          </div>
          <div class="disease-widget-badges">
            <span class="widget-badge widget-badge-icd">МКБ: ${item.icd}</span>
            <a href="${item.whoLink}" target="_blank" rel="noopener" class="widget-badge widget-badge-who" title="WHO">WHO ↗</a>
          </div>
          <div class="disease-widget-stats">
            <span class="widget-stat" style="color:${c.text}">${item.percent}</span>
            <span class="widget-stat-label">пациентов</span>
          </div>
        </article>
      `;
    };

    const leftEl = document.getElementById(leftId);
    const rightEl = document.getElementById(rightId);
    if (leftEl) leftEl.innerHTML = leftItems.map(widgetHTML).join('');
    if (rightEl) rightEl.innerHTML = rightItems.map(widgetHTML).join('');

    const allWidgets = [...(leftEl?.querySelectorAll('.disease-widget') || []), ...(rightEl?.querySelectorAll('.disease-widget') || [])];
    allWidgets.forEach(widget => {
      widget.addEventListener('click', (e) => {
        if (e.target.closest('.widget-badge-who')) return;
        const item = items.find(i => i.id === widget.dataset.disease);
        if (item) this.openDiseaseModal(item);
      });
    });
  }

  renderDiseasesBubble(items) {
    const canvas = document.getElementById('diseasesBubbleChart');
    if (!canvas) return;

    if (this._bubbleChart) this._bubbleChart.destroy();

    const parsePercent = (str) => {
      const match = str.match(/(\d+)/);
      return match ? parseInt(match[1]) : 0;
    };

    const parseRisk = (str) => {
      const parts = str.match(/(\d+)/g);
      if (!parts) return 0;
      return parts.reduce((a, b) => a + parseInt(b), 0) / parts.length;
    };

    const parseAbsolute = (str) => {
      const num = str.match(/[\d.]+/);
      if (!num) return 0;
      let val = parseFloat(num[0]);
      if (str.includes('млрд')) val *= 1000;
      return val;
    };

    const data = items.map(item => {
      const c = this.diseaseColors[item.id] || this.diseaseColors.diabetes;
      return {
        x: parsePercent(item.percent),
        y: parseRisk(item.riskMultiplier),
        r: Math.max(10, Math.min(39, parseAbsolute(item.absolute) / 20 * 1.3)),
        id: item.id,
        name: item.shortName,
        icd: item.icd,
        absolute: item.absolute,
        risk: item.riskMultiplier,
        color: c.border
      };
    });

    const bgColors = data.map(d => d.color + '99');
    const borderColors = data.map(d => d.color);

    this._bubbleChart = new Chart(canvas, {
      type: 'bubble',
      data: {
        datasets: [{
          label: 'Заболевания',
          data: data,
          backgroundColor: bgColors,
          borderColor: 'transparent',
          borderWidth: 0,
          hoverRadius: 5,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 1.6,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(13, 17, 23, 0.95)',
            titleColor: '#F0F6FC',
            bodyColor: '#8B949E',
            borderColor: '#30363D',
            borderWidth: 1,
            cornerRadius: 6,
            padding: 12,
            callbacks: {
              title: (ctx) => {
                const d = ctx[0].raw;
                return d.name;
              },
              label: (ctx) => {
                const d = ctx.raw;
                return [
                  `МКБ-10: ${d.icd}`,
                  `Риск: ${d.risk}`,
                  `Пациентов с ожирением: ${d.x}%`,
                  `В мире: ${d.absolute}`
                ];
              }
            }
          }
        },
        scales: {
          x: {
            title: {
              display: true,
              text: 'Пациентов с ожирением (%)',
              color: '#6B7280',
              font: { size: 11, weight: 500 }
            },
            min: 0,
            max: 100,
            grid: { color: 'rgba(48, 54, 61, 0.3)' },
            ticks: { color: '#6B7280', font: { size: 10, family: "'IBM Plex Mono', monospace" } }
          },
          y: {
            title: {
              display: true,
              text: 'Мультипликатор риска',
              color: '#6B7280',
              font: { size: 11, weight: 500 }
            },
            min: 0,
            max: 8,
            grid: { color: 'rgba(48, 54, 61, 0.3)' },
            ticks: {
              color: '#6B7280',
              font: { size: 10, family: "'IBM Plex Mono', monospace" },
              callback: (v) => v + '×'
            }
          }
        },
        onClick: (evt, elements) => {
          if (elements.length > 0) {
            const idx = elements[0].index;
            const item = items.find(i => i.id === data[idx].id);
            if (item) this.openDiseaseModal(item);
          }
        }
      },
      plugins: [{
        id: 'bubbleLabels',
        afterDatasetsDraw(chart) {
          const { ctx } = chart;
          chart.data.datasets[0].data.forEach((d, i) => {
            const meta = chart.getDatasetMeta(0);
            const el = meta.data[i];
            if (!el) return;
            ctx.save();
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim() || '#F0F6FC';
            ctx.font = "600 9px 'IBM Plex Sans', sans-serif";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(d.name, el.x, el.y - 6);
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim() || '#6B7280';
            ctx.font = "7px 'IBM Plex Mono', monospace";
            ctx.fillText('МКБ: ' + d.icd, el.x, el.y + 6);
            ctx.restore();
          });
        }
      }]
    });
  }

  setupDiseasesInteractivity(items) {
    const container = document.getElementById('diseasesNetwork');
    const leftContainer = document.getElementById('diseasesWidgetsLeft');
    const rightContainer = document.getElementById('diseasesWidgetsRight');
    if (!container) return;

    const allWidgets = [...(leftContainer?.querySelectorAll('.disease-widget') || []), ...(rightContainer?.querySelectorAll('.disease-widget') || [])];
    const nodes = container.querySelectorAll('.disease-node');
    const lines = container.querySelectorAll('.network-line');

    const itemsMap = {};
    items.forEach(item => { itemsMap[item.id] = item; });

    nodes.forEach(node => {
      const diseaseId = node.dataset.disease;
      const item = itemsMap[diseaseId];
      
      const highlight = () => {
        node.classList.add('active');
        lines.forEach(line => {
          if (line.dataset.disease === diseaseId) {
            line.classList.add('active');
          }
        });
        allWidgets.forEach(w => {
          if (w.dataset.disease === diseaseId) {
            w.classList.add('highlight');
          }
        });
      };
      
      const unhighlight = () => {
        node.classList.remove('active');
        lines.forEach(line => line.classList.remove('active'));
        allWidgets.forEach(w => w.classList.remove('highlight'));
      };

      const openModal = () => {
        if (item) this.openDiseaseModal(item);
      };

      node.addEventListener('mouseenter', highlight);
      node.addEventListener('mouseleave', unhighlight);
      node.addEventListener('click', openModal);
    });

    allWidgets.forEach(widget => {
      const diseaseId = widget.dataset.disease;
      const item = itemsMap[diseaseId];
      
      const highlight = () => {
        widget.classList.add('highlight');
        const node = container.querySelector(`[data-disease="${diseaseId}"]`);
        if (node) node.classList.add('active');
        lines.forEach(line => {
          if (line.dataset.disease === diseaseId) {
            line.classList.add('active');
          }
        });
      };
      
      const unhighlight = () => {
        widget.classList.remove('highlight');
        nodes.forEach(n => n.classList.remove('active'));
        lines.forEach(line => line.classList.remove('active'));
      };

      widget.addEventListener('mouseenter', highlight);
      widget.addEventListener('mouseleave', unhighlight);
      widget.addEventListener('click', () => { if (item) this.openDiseaseModal(item); });
    });
  }

  openDiseaseModal(item) {
    const existing = document.querySelector('.disease-modal-overlay');
    if (existing) existing.remove();

    const formattedDetail = item.detail
      ? item.detail.split('\n').map(line => {
          if (line.startsWith('• ')) return `<li>${line.substring(2)}</li>`;
          if (line.trim() === '') return '';
          return `<p>${line}</p>`;
        }).filter(l => l).join('')
      : '';

    const modal = document.createElement('div');
    modal.className = 'disease-modal-overlay';
    modal.innerHTML = `
      <div class="disease-modal" role="dialog" aria-modal="true" aria-labelledby="modal-disease-title">
        <button class="disease-modal-close" aria-label="Закрыть">&times;</button>
        <div class="disease-modal-header">
          <h3 class="disease-modal-title" id="modal-disease-title">${item.name}</h3>
          <div class="disease-modal-badges">
            <span class="modal-badge modal-badge-icd">МКБ-10: ${item.icd}</span>
            <span class="modal-badge modal-badge-risk">Риск: ${item.riskMultiplier}</span>
          </div>
        </div>
        <div class="disease-modal-stats">
          <div class="modal-stat">
            <span class="modal-stat-value">${item.percent}</span>
            <span class="modal-stat-label">пациентов с ожирением</span>
          </div>
          <div class="modal-stat">
            <span class="modal-stat-value">${item.absolute}</span>
            <span class="modal-stat-label">в мире</span>
          </div>
          <div class="modal-stat">
            <span class="modal-stat-value">${item.riskMultiplier}</span>
            <span class="modal-stat-label">мультипликатор риска</span>
          </div>
        </div>
        <div class="disease-modal-body">
          <div class="modal-section">
            <h4>Описание</h4>
            <p>${item.description}</p>
          </div>
          <div class="modal-section">
            <h4>Механизм связи с ожирением</h4>
            <p class="modal-mechanism">${item.mechanism}</p>
          </div>
          ${formattedDetail ? `
          <div class="modal-section">
            <h4>Связь с питанием</h4>
            <div class="modal-detail">${formattedDetail}</div>
          </div>` : ''}
          <div class="modal-section">
            <h4>Источник</h4>
            <p class="modal-source">${item.source}</p>
          </div>
        </div>
        <div class="disease-modal-footer">
          <a href="${item.whoLink}" target="_blank" rel="noopener" class="modal-who-link">
            Подробнее на WHO.org ↗
          </a>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';

    modal.querySelector('.disease-modal-close').addEventListener('click', () => this.closeDiseaseModal());
    modal.addEventListener('click', (e) => { if (e.target === modal) this.closeDiseaseModal(); });
    document.addEventListener('keydown', (handler) => {
      if (handler.key === 'Escape') this.closeDiseaseModal();
    }, { once: true });
  }

  closeDiseaseModal() {
    const modal = document.querySelector('.disease-modal-overlay');
    if (modal) modal.remove();
    document.body.style.overflow = '';
  }

  renderDiseasesSankey(items) {
    const canvas = document.getElementById('diseasesSankeyChart');
    if (!canvas) return;

    if (this._sankeyChart) this._sankeyChart.destroy();

    const dc = (id) => (this.diseaseColors[id] || this.diseaseColors.diabetes).border;

    const groupColors = {
      'Генетика': '#8B5CF6',
      'Нарушения питания': '#F59E0B',
      'Жиры и мясо': '#EC4899',
      'Вредные привычки': '#6B7280',
      'Малоподвижность': '#10B981',
      'Стресс и воспаление': '#06B6D4',
      'Механические факторы': '#A855F7',
      'Дефициты': '#14B8A6',
    };

    const causeGroups = {
      'Генетика': ['Генетика'],
      'Нарушения питания': ['Низкокалорийные диеты', 'Быстрое похудение', 'Западный тип питания', 'Неправильное питание', 'Избыток сахара', 'Фруктоза'],
      'Жиры и мясо': ['Трансжиры', 'Насыщенные жиры', 'Красное мясо', 'Пурины'],
      'Вредные привычки': ['Курение', 'Алкоголь'],
      'Малоподвижность': ['Малоподвижность'],
      'Стресс и воспаление': ['Стресс', 'Воспаление', 'Дисбиоз'],
      'Механические факторы': ['Механическая нагрузка', 'Избыток натрия', 'Поздний приём пищи', 'Позднее обращение'],
      'Дефициты': ['Дефицит микроэлементов'],
    };

    const reverseMap = {};
    Object.entries(causeGroups).forEach(([group, causes]) => {
      causes.forEach(c => { reverseMap[c] = group; });
    });

    const nonDependable = ['Генетика'];

    const nodeColorMap = {};
    nodeColorMap['Не зависимые'] = '#6B7280';
    nodeColorMap['Зависимые'] = '#58A6FF';
    nodeColorMap['Ожирение'] = '#EF4444';
    Object.entries(groupColors).forEach(([group, color]) => {
      nodeColorMap[group] = color;
    });
    items.forEach(item => {
      nodeColorMap[item.shortName] = dc(item.id);
    });

    const flows = [];

    /* Layer 2→3: groups → Ожирение */
    const groupFlows = {};
    Object.keys(causeGroups).forEach(group => {
      const count = causeGroups[group].reduce((sum, origCause) => {
        return sum + items.filter(item => (item.sankeyCauses || []).includes(origCause)).length;
      }, 0);
      if (count > 0) {
        groupFlows[group] = count;
        flows.push({ from: group, to: 'Ожирение', flow: count });
      }
    });

    /* Layer 1→2: categories → groups */
    Object.keys(causeGroups).forEach(group => {
      const isNonDep = nonDependable.includes(group);
      const cat = isNonDep ? 'Не зависимые' : 'Зависимые';
      const count = groupFlows[group] || 0;
      if (count > 0) {
        flows.push({ from: cat, to: group, flow: count });
      }
    });

    /* Layer 3→4: Ожирение → diseases (normalized to match total inflow to Ожирение) */
    const parsePercent = (str) => {
      const match = str.match(/(\d+)/);
      return match ? parseInt(match[1]) : 10;
    };
    const totalInflow = Object.values(groupFlows).reduce((a, b) => a + b, 0);
    const totalPercent = items.reduce((sum, item) => sum + parsePercent(item.percent), 0);
    const scaleFactor = totalInflow / totalPercent;

    items.forEach(item => {
      flows.push({ from: 'Ожирение', to: item.shortName, flow: Math.round(parsePercent(item.percent) * scaleFactor) });
    });

    /* Build column assignments: col 0 = categories, col 1 = groups, col 2 = Ожирение, col 3 = diseases */
    const columnAssignments = {
      'Не зависимые': 0,
      'Зависимые': 0,
      'Ожирение': 2,
    };
    Object.keys(causeGroups).forEach(group => {
      columnAssignments[group] = 1;
    });
    items.forEach(item => {
      columnAssignments[item.shortName] = 3;
    });

    this._sankeyChart = new Chart(canvas, {
      type: 'sankey',
      data: {
        datasets: [{
          data: flows,
          colorMode: 'gradient',
          size: 'max',
          column: columnAssignments,
          colorFrom: (c) => {
            if (!c?.dataset?.data?.[c.dataIndex]) return '#58A6FF';
            const from = c.dataset.data[c.dataIndex].from;
            return nodeColorMap[from] || '#58A6FF';
          },
          colorTo: (c) => {
            if (!c?.dataset?.data?.[c.dataIndex]) return '#58A6FF';
            const to = c.dataset.data[c.dataIndex].to;
            return nodeColorMap[to] || '#58A6FF';
          },
          labels: {
            display: true,
            color: '#8B949E',
            font: { size: 10, weight: '500', family: "'IBM Plex Sans', sans-serif" },
            padding: 4
          }
        }]
      },
      options: {
        responsive: false,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: true,
            backgroundColor: 'rgba(13, 17, 23, 0.95)',
            titleColor: '#F0F6FC',
            bodyColor: '#8B949E',
            borderColor: '#30363D',
            borderWidth: 1,
            cornerRadius: 6,
            callbacks: {
              title: (ctx) => {
                const d = ctx[0].dataset.data[ctx[0].dataIndex];
                return `${d.from} → ${d.to}`;
              },
              label: () => 'Фактор риска'
            }
          }
        },
        onClick: (evt, elements) => {
          if (elements.length > 0) {
            const idx = elements[0].index;
            const d = elements[0].element.$context?.dataset?.data?.[idx];
            if (d) {
              const item = items.find(i => i.shortName === d.to);
              if (item) this.openDiseaseModal(item);
            }
          }
        }
      }
    });
  }

  renderDiseasesTile() {
    const canvas = document.getElementById('diseasesForecastChart');
    if (!canvas) return;

    if (this._forecastChart) this._forecastChart.destroy();

    const years = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030];
    const forecastStart = 2026;

    const obesityPrevalence = [10.8, 11.2, 11.7, 12.2, 12.8, 13.2, 13.5, 13.9, 14.2, 14.6, 15.1, 15.7, 16.3, 17.0, 17.7, 18.5];
    const healthTechMarket = [340, 385, 435, 492, 557, 630, 712, 806, 909, 1028, 1162, 1314, 1486, 1681, 1901, 2150];
    const wellnessTechMarket = [16, 18, 20, 23, 26, 30, 34, 39, 44, 50, 57, 65, 74, 84, 96, 109];
    const digitalHealthMarket = [84, 102, 124, 151, 185, 225, 274, 334, 408, 499, 607, 740, 902, 1100, 1341, 1635];

    const isForecast = years.map(y => y >= forecastStart);

    const makeSegments = (data) => {
      const segments = [];
      for (let i = 0; i < data.length - 1; i++) {
        segments.push({
          start: data[i],
          end: data[i + 1],
          isForecast: isForecast[i] || isForecast[i + 1]
        });
      }
      return segments;
    };

    this._forecastChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'HealthTech ($ млрд)',
            data: healthTechMarket,
            borderColor: 'rgba(88, 166, 255, 0.5)',
            backgroundColor: 'rgba(88, 166, 255, 0.06)',
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointBackgroundColor: '#58A6FF',
            borderWidth: 4,
            yAxisID: 'y',
            segment: {
              borderDash: ctx => isForecast[ctx.p0DataIndex] || isForecast[ctx.p1DataIndex] ? [6, 4] : undefined,
            }
          },
          {
            label: 'Wellness Tech ($ млрд)',
            data: wellnessTechMarket,
            borderColor: 'rgba(16, 185, 129, 0.5)',
            backgroundColor: 'rgba(16, 185, 129, 0.06)',
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointBackgroundColor: '#10B981',
            borderWidth: 4,
            yAxisID: 'y',
            segment: {
              borderDash: ctx => isForecast[ctx.p0DataIndex] || isForecast[ctx.p1DataIndex] ? [6, 4] : undefined,
            }
          },
          {
            label: 'Digital Health & Wellness ($ млрд)',
            data: digitalHealthMarket,
            borderColor: 'rgba(245, 158, 11, 0.5)',
            backgroundColor: 'rgba(245, 158, 11, 0.06)',
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointBackgroundColor: '#F59E0B',
            borderWidth: 4,
            yAxisID: 'y',
            segment: {
              borderDash: ctx => isForecast[ctx.p0DataIndex] || isForecast[ctx.p1DataIndex] ? [6, 4] : undefined,
            }
          },
          {
            label: 'Диагностированное ожирение (%)',
            data: obesityPrevalence,
            borderColor: 'rgba(239, 68, 68, 0.5)',
            backgroundColor: 'rgba(239, 68, 68, 0.06)',
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointBackgroundColor: '#EF4444',
            borderWidth: 4,
            yAxisID: 'y1',
            segment: {
              borderDash: ctx => isForecast[ctx.p0DataIndex] || isForecast[ctx.p1DataIndex] ? [6, 4] : undefined,
            }
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 1.72,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: '#8B949E',
              font: { size: 10, family: "'IBM Plex Sans', sans-serif" },
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 16,
            }
          },
          tooltip: {
            backgroundColor: 'rgba(13, 17, 23, 0.95)',
            titleColor: '#F0F6FC',
            bodyColor: '#8B949E',
            borderColor: '#30363D',
            borderWidth: 1,
            cornerRadius: 6,
            padding: 12,
            callbacks: {
              title: (ctx) => {
                const year = ctx[0].label;
                return year >= forecastStart ? `${year} (прогноз)` : year;
              },
              label: (ctx) => {
                const val = ctx.parsed.y;
                const label = ctx.dataset.label;
                if (label.includes('%')) return `${label}: ${val}%`;
                return `${label}: $${val} млрд`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(48, 54, 61, 0.2)' },
            ticks: {
              color: '#6B7280',
              font: { size: 9, family: "'IBM Plex Mono', monospace" },
              maxRotation: 0,
              callback: (v, i) => years[i],
            }
          },
          y: {
            type: 'linear',
            position: 'left',
            title: {
              display: true,
              text: 'Рынок ($ млрд)',
              color: '#8B949E',
              font: { size: 10 }
            },
            grid: { color: 'rgba(48, 54, 61, 0.2)' },
            ticks: { color: '#8B949E', font: { size: 9, family: "'IBM Plex Mono', monospace" } },
            min: 0,
          },
          y1: {
            type: 'linear',
            position: 'right',
            title: {
              display: true,
              text: 'Ожирение (%)',
              color: '#EF4444',
              font: { size: 10 }
            },
            grid: { drawOnChartArea: false },
            ticks: { color: '#EF4444', font: { size: 9, family: "'IBM Plex Mono', monospace" } },
            min: 0,
          }
        }
      },
      plugins: [{
        id: 'forecastDivider',
        afterDraw(chart) {
          const xScale = chart.scales.x;
          const idx = years.indexOf(forecastStart);
          if (idx < 0) return;
          const x = xScale.getPixelForValue(idx - 0.5);
          const ctx = chart.ctx;
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x, chart.chartArea.top);
          ctx.lineTo(x, chart.chartArea.bottom);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = 'rgba(139, 92, 246, 0.7)';
          ctx.font = "600 10px 'IBM Plex Sans', sans-serif";
          ctx.textAlign = 'center';
          ctx.fillText('← Факт | Прогноз →', x, chart.chartArea.top - 8);
          ctx.restore();
        }
      }]
    });
  }

  setupDiseasesViewSwitcher(items) {
    const switcher = document.querySelector('.diseases-view-switcher');
    if (!switcher) return;

    switcher.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        switcher.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const view = btn.dataset.view;
        document.getElementById('layoutBubble').style.display = view === 'bubble' ? '' : 'none';
        document.getElementById('layoutSankey').style.display = view === 'sankey' ? '' : 'none';
        document.getElementById('layoutTile').style.display = view === 'tile' ? '' : 'none';

        if (view === 'bubble') {
          this.renderDiseasesBubble(items);
          this.renderDiseaseWidgets(items, 'bubbleWidgetsLeft', 'bubbleWidgetsRight');
        }
        if (view === 'sankey') {
          this.renderDiseasesSankey(items);
          this.renderDiseaseWidgets(items, 'sankeyWidgetsLeft', 'sankeyWidgetsRight');
        }
        if (view === 'tile') {
          this.renderDiseasesTile();
          this.renderDiseaseWidgets(items, 'tileWidgetsLeft', 'tileWidgetsRight');
        }
      });
    });

    const slider = document.getElementById('tileSlider');
    if (slider) {
      slider.addEventListener('input', () => {
        this.renderDiseasesTile(items, slider.value === '1' ? 'economic' : 'diseases');
      });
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

    // Render promo banners
    const promoContainer = document.getElementById('productPromoBanners');
    if (promoContainer && content.promoBanners) {
      promoContainer.innerHTML = `
        <div class="hero-promo-banners">
          ${content.promoBanners.map(promo => `
            <div class="hero-promo-banner">
              ${promo.logo ? `<img src="${promo.logo}" alt="${promo.title}" class="hero-promo-logo">` : ''}
              <div class="hero-promo-title">${promo.title}</div>
              <div class="hero-promo-subtitle">${promo.subtitle}</div>
              ${promo.badges ? `
              <div class="hero-promo-badges chart-badges">
                ${promo.badges.map(badge => `
                  <span class="chart-badge badge-${badge.color}">
                    <span class="badge-label">${badge.label}</span>
                    <span class="badge-value">${badge.value}</span>
                  </span>
                `).join('')}
              </div>
              ` : ''}
              ${promo.features ? `
                <ul class="hero-promo-features">
                  ${promo.features.map(f => `<li>${f}</li>`).join('')}
                </ul>
              ` : ''}
              <a href="${promo.url}" target="${promo.target || '_blank'}" class="hero-promo-cta">
                Подробнее →
              </a>
            </div>
          `).join('')}
        </div>
      `;
    }
  }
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
      this.renderProduct(),
      this.renderAbout(),
      this.renderResearch(),
      this.renderDiseases(),
      this.renderMarketSankey(),
      this.renderCharts(),
      this.renderServices(),
      this.renderAdvantages(),
      this.renderPartners(),
      this.renderTariffs(),
      this.renderContact(),
      this.renderFooter()
    ]);
  }

  // ============================================
  // MARKET SANKEY
  // ============================================
  async renderMarketSankey() {
    const canvas = document.getElementById('marketSankeyChart');
    if (!canvas) return;

    const { SankeyController, Flow } = await import('chartjs-chart-sankey');
    if (!SankeyController) return;

    // Market data: Science → BigTech → SME → Target Markets
    const scienceItems = [
      { name: 'Academic Research', value: 2 },
      { name: 'PubMed/Clinical', value: 0.5 },
      { name: 'Biobanks', value: 1 },
      { name: 'Gov Grants', value: 5 },
      { name: 'Pharma R&D', value: 10 }
    ];
    const bigtechItems = [
      { name: 'Google/Calico', value: 1 },
      { name: 'Microsoft', value: 0.5 },
      { name: 'Amazon', value: 0.3 },
      { name: 'Apple', value: 0.2 },
      { name: 'NVIDIA', value: 0.5 }
    ];
    const smeItems = [
      { name: 'Human Longevity', value: 0.05 },
      { name: 'InsideTracker', value: 0.02 },
      { name: 'GliaTwin AI ⭐', value: 0.01, highlight: true },
      { name: 'TruDiagnostic', value: 0.01 },
      { name: 'BioAge Labs', value: 0.03 }
    ];
    const targetItems = [
      { name: 'Pharma R&D', value: 2 },
      { name: 'Longevity Clinics', value: 1 },
      { name: 'D2C Premium', value: 0.5 }
    ];

    // Build flows
    const flows = [];
    const nodeColors = {};

    // Science → BigTech flows
    scienceItems.forEach(s => {
      bigtechItems.forEach(b => {
        const flow = Math.min(s.value * 0.15, b.value);
        flows.push({ from: s.name, to: b.name, flow: flow * 10 });
      });
    });

    // BigTech → SME flows
    bigtechItems.forEach(b => {
      smeItems.forEach(s => {
        const flow = b.value * 0.1;
        flows.push({ from: b.name, to: s.name, flow: flow * 10 });
      });
    });

    // SME → Target Markets flows
    smeItems.forEach(s => {
      targetItems.forEach(t => {
        const flow = s.value * 0.3;
        flows.push({ from: s.name, to: t.name, flow: flow * 10 });
      });
    });

    // Node colors
    scienceItems.forEach(s => nodeColors[s.name] = '#3b82f6');
    bigtechItems.forEach(b => nodeColors[b.name] = '#8b5cf6');
    smeItems.forEach(s => nodeColors[s.name] = s.highlight ? '#22c55e' : '#10b981');
    targetItems.forEach(t => nodeColors[t.name] = '#f59e0b');

    // Column assignments
    const columnAssignments = {};
    scienceItems.forEach(s => columnAssignments[s.name] = 0);
    bigtechItems.forEach(b => columnAssignments[b.name] = 1);
    smeItems.forEach(s => columnAssignments[s.name] = 2);
    targetItems.forEach(t => columnAssignments[t.name] = 3);

    new Chart(canvas, {
      type: 'sankey',
      data: {
        datasets: [{
          data: flows,
          colorMode: 'gradient',
          size: 'max',
          column: columnAssignments,
          colorFrom: (c) => {
            if (!c?.dataset?.data?.[c.dataIndex]) return '#58A6FF';
            const from = c.dataset.data[c.dataIndex].from;
            return nodeColors[from] || '#58A6FF';
          },
          colorTo: (c) => {
            if (!c?.dataset?.data?.[c.dataIndex]) return '#58A6FF';
            const to = c.dataset.data[c.dataIndex].to;
            return nodeColors[to] || '#58A6FF';
          },
          labels: {
            display: true,
            color: '#8B949E',
            font: { size: 9, weight: '500', family: "'IBM Plex Sans', sans-serif" },
            padding: 4
          }
        }]
      },
      options: {
        responsive: false,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: true,
            backgroundColor: 'rgba(13, 17, 23, 0.95)',
            titleColor: '#F0F6FC',
            bodyColor: '#8B949E',
            borderColor: '#30363D',
            borderWidth: 1,
            cornerRadius: 6,
            callbacks: {
              title: (ctx) => {
                const d = ctx[0].dataset.data[ctx[0].dataIndex];
                return `${d.from} → ${d.to}`;
              },
              label: () => '$M инвестиций'
            }
          }
        }
      }
    });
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
          
          // Notify UrlHashOnScroll that user is scrolling manually
          if (window.urlHashOnScroll) {
            window.urlHashOnScroll.onManualScrollStart();
          }
          
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          
          // Update URL immediately on click
          history.pushState(null, '', href);
          
          // Re-enable hash tracking after scroll completes
          if (window.urlHashOnScroll) {
            setTimeout(() => {
              window.urlHashOnScroll.onManualScrollEnd();
              window.urlHashOnScroll.currentHash = href.slice(1);
              window.urlHashOnScroll.updateActiveNav();
            }, 800);
          }
        }
      });
    });
  }
}

// ============================================
// URL HASH ON SCROLL
// ============================================
class UrlHashOnScroll {
  constructor() {
    this.sections = [];
    this.currentHash = '';
    this.isScrolling = false;
    this.init();
  }

  init() {
    // Find all sections with IDs
    this.sections = Array.from(document.querySelectorAll('section[id], div[id]')).filter(el => {
      return !el.closest('.header') && !el.closest('.footer') && !el.closest('.modal');
    });

    if (this.sections.length === 0) return;

    // Set initial hash from URL if exists
    const hash = window.location.hash.slice(1);
    if (hash) {
      this.currentHash = hash;
    }

    // Track scroll position
    this.handleScroll = this.throttle(this.updateHash.bind(this), 100);
    window.addEventListener('scroll', this.handleScroll, { passive: true });

    // Handle browser back/forward
    window.addEventListener('popstate', () => {
      this.currentHash = window.location.hash.slice(1);
      this.updateActiveNav();
    });
  }

  updateHash() {
    // Skip if user is interacting with page manually
    if (this.isScrolling) return;

    const scrollPos = window.scrollY + window.innerHeight / 3;
    let foundSection = '';

    for (const section of this.sections) {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      
      if (scrollPos >= top && scrollPos < bottom) {
        foundSection = section.id;
        break;
      }
    }

    // Default to first section if at top of page
    if (window.scrollY < 100 && this.sections.length > 0) {
      foundSection = this.sections[0].id;
    }

    if (foundSection && foundSection !== this.currentHash) {
      this.currentHash = foundSection;
      
      // Update URL without page reload
      const newUrl = `#${foundSection}`;
      history.replaceState(null, '', newUrl);
      
      // Update navigation
      this.updateActiveNav();
    }
  }

  updateActiveNav() {
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
      const href = link.getAttribute('href');
      if (href && href === `#${this.currentHash}`) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  throttle(func, limit) {
    let lastCall = 0;
    return function(...args) {
      const now = Date.now();
      if (now - lastCall >= limit) {
        lastCall = now;
        return func.apply(this, args);
      }
    };
  }

  // Called when user manually clicks a nav link
  onManualScrollStart() {
    this.isScrolling = true;
    clearTimeout(this.scrollTimeout);
  }

  onManualScrollEnd() {
    clearTimeout(this.scrollTimeout);
    this.scrollTimeout = setTimeout(() => {
      this.isScrolling = false;
      this.updateHash();
    }, 300);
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
  window.urlHashOnScroll = new UrlHashOnScroll();
  new FormHandler();
});
