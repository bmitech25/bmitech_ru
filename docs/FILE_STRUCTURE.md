# BMITECH — Структура Файлов Контента

**Версия:** 0.2.0  

---

## Файловое Дерево

```
bmitech/
├── src/
│   ├── index.html
│   ├── privacy.html
│   ├── terms.html
│   └── cookies.html
│   │
│   ├── styles/
│   │   └── main.css
│   │
│   ├── js/
│   │   ├── main.js
│   │   ├── content-loader.js
│   │   └── utils.js
│   │
│   └── assets/
│       ├── images/
│       │   ├── logo.svg
│       │   └── favicon.svg
│       └── icons/
│
├── content/                    # Контент сайта (JSON)
│   ├── _meta/
│   │   ├── site.json           # Метаданные сайта
│   │   └── navigation.json     # Навигация
│   │
│   ├── home/
│   │   ├── hero.json
│   │   ├── about.json
│   │   ├── research.json
│   │   ├── services.json
│   │   ├── product.json
│   │   ├── advantages.json
│   │   ├── partners.json
│   │   ├── tariffs.json
│   │   └── contact.json
│   │
│   ├── pages/
│   │   ├── about.json          # О компании (отдельная страница)
│   │   └── team.json           # Команда
│   │
│   ├── footer/
│   │   ├── contacts.json
│   │   ├── requisites.json
│   │   └── legal.json
│   │
│   └── seo/
│       └── metadata.json
│
├── docs/
│   └── FILE_STRUCTURE.md       # Этот документ
│
└── README.md
```

---

## Нейминг Файлов

### Правила

| Правило | Пример |
|---------|--------|
| Нижний регистр | `hero.json`, не `Hero.json` |
| Дефис вместо пробелов | `about-company.json` |
| Осмысленные имена | `tariffs.json`, не `data-1.json` |
| JSON расширение | Все файлы контента в `.json` |

### Префиксы

| Префикс | Назначение | Пример |
|---------|------------|--------|
| `_` | Системные/метаданные | `_meta/site.json` |
| `hero` | Главный экран | `hero.json` |
| `about` | О компании | `about.json` |
| `research` | Исследования | `research.json` |
| `services` | Услуги | `services.json` |
| `product` | Продукт | `product.json` |
| `advantages` | Преимущества | `advantages.json` |
| `partners` | Партнёры | `partners.json` |
| `tariffs` | Тарифы | `tariffs.json` |
| `contact` | Контакты | `contact.json` |
| `team` | Команда | `team.json` |
| `footer` | Подвал | `footer/contacts.json` |
| `seo` | SEO | `seo/metadata.json` |

---

## Схема Метаданных

### `_meta/site.json`

```json
{
  "site": {
    "name": "BMITECH",
    "title": "BMITECH — Инновационные решения для здорового образа жизни",
    "description": "Разработка программного обеспечения, система Нутричат — контроль питания и ЗОЖ",
    "url": "https://bmitech.ru",
    "lang": "ru",
    "timezone": "Europe/Moscow"
  },
  "company": {
    "name": "ООО «БМИТЕХ»",
    "shortName": "БМИТЕХ",
    "inn": "1234567890",
    "ogrn": "123456789012345",
    "kpp": "123456789",
    "legalAddress": "123001, г. Москва, ул. Примерная, д. 1",
    "actualAddress": "123001, г. Москва, ул. Примерная, д. 1",
    "email": "info@bmitech.ru",
    "phone": "+7 (999) 123-45-67",
    "phoneFormatted": "+79991234567",
    "workHours": "Пн-Пт: 10:00-19:00"
  },
  "okved": ["62.01", "62.02", "63.11"],
  "createdAt": "2024-01-15",
  "version": "1.0.0"
}
```

### `_meta/navigation.json`

```json
{
  "header": {
    "logo": {
      "text": "BMITECH",
      "link": "/",
      "alt": "BMITECH — логотип"
    },
    "menu": [
      {
        "id": "about",
        "text": "О нас",
        "link": "#about"
      },
      {
        "id": "research",
        "text": "Исследования",
        "link": "#research"
      },
      {
        "id": "services",
        "text": "Услуги",
        "link": "#services"
      },
      {
        "id": "product",
        "text": "Продукт",
        "link": "#product"
      },
      {
        "id": "partners",
        "text": "Партнёры",
        "link": "#partners"
      },
      {
        "id": "contact",
        "text": "Контакты",
        "link": "#contact"
      }
    ],
    "cta": {
      "text": "Связаться",
      "link": "#contact"
    }
  },
  "footer": {
    "columns": [
      {
        "id": "company",
        "title": "Компания",
        "links": [
          { "text": "О нас", "link": "#about" },
          { "text": "Услуги", "link": "#services" },
          { "text": "Продукт", "link": "#product" },
          { "text": "Контакты", "link": "#contact" }
        ]
      },
      {
        "id": "legal",
        "title": "Правовая информация",
        "links": [
          { "text": "Политика конфиденциальности", "link": "/privacy.html" },
          { "text": "Условия использования", "link": "/terms.html" },
          { "text": "Политика Cookie", "link": "/cookies.html" }
        ]
      }
    ]
  }
}
```

### `home/hero.json`

```json
{
  "section": {
    "id": "hero",
    "title": "Главный экран",
    "order": 1
  },
  "content": {
    "title": "Инновационный продукт для здорового образа жизни",
    "subtitle": "Система Нутричат — комплексный контроль питания и ЗОЖ с научным подходом",
    "ctaPrimary": {
      "text": "Получить консультацию",
      "link": "#contact",
      "style": "primary"
    },
    "ctaSecondary": {
      "text": "Узнать больше",
      "link": "#about",
      "style": "secondary"
    }
  },
  "background": {
    "type": "gradient",
    "from": "#0D1117",
    "to": "#161B22"
  },
  "seo": {
    "visible": false
  }
}
```

### `home/about.json`

```json
{
  "section": {
    "id": "about",
    "title": "О компании",
    "order": 2
  },
  "content": {
    "heading": "О компании BMITECH",
    "description": "Мы разрабатываем инновационные цифровые решения для здорового образа жизни. Наша миссия — сделать здоровое питание доступным каждому.",
    "mission": "Помогать людям вести здоровый образ жизни через технологии",
    "values": [
      "Инновационность",
      "Научный подход",
      "Ответственность"
    ],
    "stats": [
      {
        "value": "5+",
        "label": "Лет на рынке",
        "icon": "calendar"
      },
      {
        "value": "10000+",
        "label": "Пользователей",
        "icon": "users"
      },
      {
        "value": "99%",
        "label": "Удовлетворённость",
        "icon": "star"
      }
    ]
  },
  "seo": {
    "visible": true,
    "title": "О компании — BMITECH",
    "description": "Узнайте больше о компании BMITECH и нашей миссии"
  }
}
```

### `home/services.json`

```json
{
  "section": {
    "id": "services",
    "title": "Услуги",
    "order": 3
  },
  "content": {
    "heading": "Наши услуги",
    "items": [
      {
        "id": "dev",
        "title": "Разработка ПО",
        "description": "Полный цикл разработки программного обеспечения: от идеи до запуска",
        "icon": "code",
        "features": [
          "Веб-приложения",
          "Мобильные приложения",
          "API интеграции"
        ],
        "cta": {
          "text": "Подробнее",
          "link": "#contact"
        }
      },
      {
        "id": "consulting",
        "title": "IT-консалтинг",
        "description": "Экспертные консультации по цифровой трансформации и оптимизации процессов",
        "icon": "chart",
        "features": [
          "Аудит IT-систем",
          "Архитектура решений",
          "Техническая экспертиза"
        ],
        "cta": {
          "text": "Подробнее",
          "link": "#contact"
        }
      },
      {
        "id": "integration",
        "title": "Интеграции",
        "description": "Связь ваших систем с внешними сервисами и платформами",
        "icon": "link",
        "features": [
          "REST API",
          "Webhook",
          "CRM интеграции"
        ],
        "cta": {
          "text": "Подробнее",
          "link": "#contact"
        }
      }
    ]
  },
  "seo": {
    "visible": true,
    "title": "Услуги — BMITECH",
    "description": "Разработка ПО, IT-консалтинг и интеграции от компании BMITECH"
  }
}
```

### `home/research.json`

```json
{
  "section": {
    "id": "research",
    "title": "Исследования",
    "order": 4
  },
  "content": {
    "heading": "Научная база",
    "subtitle": "Наши решения основаны на исследованиях и рекомендациях ведущих организаций",
    "subsections": [
      {
        "id": "problem",
        "title": "Проблема лишнего веса",
        "content": "Ожирение — глобальная эпидемия XXI века. По данным ВОЗ, более 1,9 млрд взрослых имеют избыточный вес, из них более 650 млн страдают ожирением. В России ситуация не менее тревожна: свыше 50% взрослого населения имеют избыточную массу тела.",
        "facts": [
          "63% смертей в России связаны с неинфекционными заболеваниями",
          "Ожирение увеличивает риск диабета 2 типа в 3-5 раз",
          "Экономические потери от ожирения составляют 3-5% ВВП развитых стран"
        ]
      },
      {
        "id": "recommendations",
        "title": "Рекомендации WHO и Минздрава",
        "content": "Всемирная организация здравоохранения и Министерство здравоохранения РФ рекомендуют комплексный подход к снижению веса, включающий изменение образа жизни, питания и физической активности.",
        "links": [
          {
            "text": "Рекомендации ВОЗ по питанию",
            "url": "https://www.who.int/news-room/fact-sheets/detail/healthy-diet"
          },
          {
            "text": "Клинические рекомендации Минздрава РФ",
            "url": "https://cr.minzdrav.gov.ru/"
          }
        ]
      },
      {
        "id": "correction",
        "title": "Варианты коррекции веса",
        "content": "Существует множество подходов к снижению веса: диетотерапия, физическая активность, поведенческая терапия, фармакотерапия и хирургическое лечение. Мы фокусируемся на немедикаментозных методах, доказавших эффективность и безопасность.",
        "methods": [
          "Нормирование калорий и макронутриентов",
          "Интервальное голодание",
          "Когнитивно-поведенческая терапия",
          "Мотивационное интервьюирование",
          "Самомониторинг и пищевой дневник"
        ]
      },
      {
        "id": "behavioral",
        "title": "Научный подход: поведенческие интервенции",
        "content": "Поведенческие интервенции — это доказано эффективные методы изменения пищевого поведения. Они включают постановку целей, самоотслеживание, управление стрессом и формирование здоровых привычек.",
        "principles": [
          "SMART-цели (конкретные, измеримые, достижимые, релевантные, ограниченные по времени)",
          "Ежедневный самомониторинг питания и активности",
          "Постепенное внедрение изменений",
          "Работа с триггерами и пищевым окружением",
          "Поддержка и обратная связь"
        ]
      },
      {
        "id": "modeling",
        "title": "Моделирование процессов",
        "content": "Мы используем математическое моделирование для прогнозирования динамики веса и оптимизации рекомендаций. Модели учитывают индивидуальные факторы: метаболизм, уровень активности, пищевое поведение.",
        "models": [
          "Модель энергетического баланса",
          "Прогнозная модель динамики веса",
          "Рекомендательная система питания",
          "Алгоритм адаптации плана"
        ]
      },
      {
        "id": "ai",
        "title": "Искусственный интеллект",
        "content": "AI помогает персонализировать рекомендации, анализировать большие объёмы данных и выявлять скрытые паттерны пищевого поведения. При этом мы применяем ИИ разумно — как инструмент поддержки, а не замены специалистов.",
        "applications": [
          "Анализ пищевого дневника и распознавание продуктов",
          "Персонализация рекомендаций на основе истории",
          "Прогнозирование срывов и профилактика",
          "Чат-боты для поддержки и мотивации"
        ]
      }
    ]
  },
  "seo": {
    "visible": true,
    "title": "Исследования — BMITECH",
    "description": "Научная база и исследования в области контроля веса и здорового образа жизни"
  }
}
```

### `home/product.json`

```json
{
  "section": {
    "id": "product",
    "title": "Продукт Нутричат",
    "order": 4
  },
  "content": {
    "heading": "Система Нутричат",
    "description": "Инновационная платформа для контроля питания и здорового образа жизни с элементами искусственного интеллекта",
    "features": [
      {
        "id": "food-log",
        "title": "Дневник питания",
        "description": "Отслеживайте калорийность и БЖУ",
        "icon": "utensils"
      },
      {
        "id": "ai-analysis",
        "title": "AI-анализ",
        "description": "Персональные рекомендации на основе ИИ",
        "icon": "brain"
      },
      {
        "id": "goals",
        "title": "Цели и прогресс",
        "description": "Ставьте цели и отслеживайте достижения",
        "icon": "target"
      },
      {
        "id": "recipes",
        "title": "База рецептов",
        "description": "Более 10 000 здоровых рецептов",
        "icon": "book"
      },
      {
        "id": "community",
        "title": "Сообщество",
        "description": "Общение с единомышленниками",
        "icon": "users"
      }
    ],
    "cta": {
      "text": "Попробовать бесплатно",
      "link": "#contact"
    },
    "badge": {
      "text": "Скоро",
      "visible": false
    }
  },
  "seo": {
    "visible": true,
    "title": "Нутричат — контроль питания и ЗОЖ",
    "description": "Инновационная система контроля питания с AI-рекомендациями"
  }
}
```

### `home/advantages.json`

```json
{
  "section": {
    "id": "advantages",
    "title": "Преимущества",
    "order": 5
  },
  "content": {
    "heading": "Почему выбирают нас",
    "items": [
      {
        "id": "innovation",
        "number": "01",
        "title": "Инновационность",
        "description": "Используем передовые технологии и научные разработки"
      },
      {
        "id": "science",
        "number": "02",
        "title": "Научная база",
        "description": "Решения основаны на исследованиях и подтверждены экспертами"
      },
      {
        "id": "personalization",
        "number": "03",
        "title": "Персонализация",
        "description": "Индивидуальный подход к каждому пользователю"
      },
      {
        "id": "support",
        "number": "04",
        "title": "Поддержка 24/7",
        "description": "Круглосуточная техническая поддержка пользователей"
      },
      {
        "id": "security",
        "number": "05",
        "title": "Безопасность",
        "description": "Защита данных на уровне банковских стандартов"
      },
      {
        "id": "price",
        "number": "06",
        "title": "Доступность",
        "description": "Оптимальное соотношение цены и качества услуг"
      }
    ]
  },
  "seo": {
    "visible": false
  }
}
```

### `home/partners.json`

```json
{
  "section": {
    "id": "partners",
    "title": "Партнёры",
    "order": 8
  },
  "content": {
    "heading": "Наши партнёры",
    "subtitle": "Мы сотрудничаем с ведущими организациями для развития инноваций в области здорового образа жизни",
    "items": [
      {
        "id": "fsi",
        "name": "Фонд содействия инновациям",
        "shortName": "ФСИ",
        "description": "Государственный фонд, поддерживающий инновационные проекты на всех стадиях развития. Программы «Старт», «Развитие», «Интернационализация».",
        "url": "https://fasie.ru",
        "logo": "/assets/images/partners/fsi.svg",
        "type": "grant",
        "programs": [
          "СТАРТ-1 (до 3 млн ₽)",
          "СТАРТ-ИИ-1 (до 4 млн ₽)",
          "Старт-ЦТ-1 (до 5 млн ₽)"
        ]
      },
      {
        "id": "mipt",
        "name": "Москский физико-технический институт",
        "shortName": "МФТИ",
        "description": "Ведущий технический университет России. Партнёрство в области научных исследований, разработки алгоритмов и привлечения экспертов.",
        "url": "https://mipt.ru",
        "logo": "/assets/images/partners/mipt.svg",
        "type": "academic",
        "directions": [
          "Научные исследования",
          "Разработка ИИ-алгоритмов",
          "Студентские стажировки"
        ]
      }
    ],
    "cta": {
      "title": "Стать партнёром",
      "text": "Связаться",
      "link": "#contact"
    }
  },
  "seo": {
    "visible": true,
    "title": "Партнёры — BMITECH",
    "description": "Партнёры BMITECH: Фонд содействия инновациям, МФТИ"
  }
}
```

### `home/tariffs.json`

```json
{
  "section": {
    "id": "tariffs",
    "title": "Тарифы",
    "order": 6
  },
  "content": {
    "heading": "Тарифные планы",
    "subtitle": "Выберите оптимальный план для ваших задач",
    "items": [
      {
        "id": "basic",
        "name": "Базовый",
        "price": 2990,
        "period": "месяц",
        "description": "Для личного использования",
        "features": [
          { "text": "До 100 пользователей", "included": true },
          { "text": "Базовая аналитика", "included": true },
          { "text": "Email поддержка", "included": true },
          { "text": "API доступ", "included": false },
          { "text": "Приоритетная поддержка", "included": false }
        ],
        "cta": {
          "text": "Начать",
          "link": "#contact"
        },
        "popular": false,
        "priceNote": "Оплата помесячно"
      },
      {
        "id": "pro",
        "name": "Профессиональный",
        "price": 7990,
        "period": "месяц",
        "description": "Для малого бизнеса",
        "features": [
          { "text": "До 1000 пользователей", "included": true },
          { "text": "Расширенная аналитика", "included": true },
          { "text": "Приоритетная поддержка", "included": true },
          { "text": "API доступ", "included": true },
          { "text": "Кастомные интеграции", "included": false }
        ],
        "cta": {
          "text": "Начать",
          "link": "#contact"
        },
        "popular": true,
        "priceNote": "Оплата помесячно"
      },
      {
        "id": "enterprise",
        "name": "Корпоративный",
        "price": null,
        "period": "по запросу",
        "description": "Для крупных компаний",
        "features": [
          { "text": "Безлимит пользователей", "included": true },
          { "text": "Полная аналитика", "included": true },
          { "text": "Персональный менеджер", "included": true },
          { "text": "Полный API доступ", "included": true },
          { "text": "Кастомные интеграции", "included": true }
        ],
        "cta": {
          "text": "Связаться",
          "link": "#contact"
        },
        "popular": false,
        "priceNote": "Индивидуальный расчёт"
      }
    ]
  },
  "seo": {
    "visible": true,
    "title": "Тарифы — BMITECH",
    "description": "Выберите подходящий тарифный план Нутричат"
  }
}
```

### `home/contact.json`

```json
{
  "section": {
    "id": "contact",
    "title": "Контакты",
    "order": 7
  },
  "content": {
    "heading": "Свяжитесь с нами",
    "subtitle": "Готовы ответить на ваши вопросы",
    "info": {
      "email": "info@bmitech.ru",
      "phone": "+7 (999) 123-45-67",
      "address": "г. Москва, ул. Примерная, д. 1",
      "workHours": "Пн-Пт: 10:00-19:00"
    },
    "form": {
      "title": "Отправить сообщение",
      "fields": [
        {
          "name": "name",
          "type": "text",
          "label": "Имя",
          "required": true,
          "placeholder": "Ваше имя"
        },
        {
          "name": "email",
          "type": "email",
          "label": "Email",
          "required": true,
          "placeholder": "example@mail.ru"
        },
        {
          "name": "phone",
          "type": "tel",
          "label": "Телефон",
          "required": false,
          "placeholder": "+7 (999) 123-45-67"
        },
        {
          "name": "message",
          "type": "textarea",
          "label": "Сообщение",
          "required": true,
          "placeholder": "Ваше сообщение...",
          "rows": 5
        }
      ],
      "submit": {
        "text": "Отправить",
        "sending": "Отправка...",
        "success": "Сообщение отправлено!",
        "error": "Ошибка отправки"
      },
      "privacy": {
        "text": "Нажимая кнопку, вы соглашаетесь с",
        "link": "/privacy.html",
        "linkText": "политикой конфиденциальности"
      }
    }
  },
  "seo": {
    "visible": true,
    "title": "Контакты — BMITECH",
    "description": "Свяжитесь с компанией BMITECH: email, телефон, адрес"
  }
}
```

### `footer/contacts.json`

```json
{
  "email": "info@bmitech.ru",
  "phone": "+7 (999) 123-45-67",
  "phoneFormatted": "+79991234567",
  "address": "123001, г. Москва, ул. Примерная, д. 1",
  "workHours": "Пн-Пт: 10:00-19:00",
  "social": [
    {
      "name": "Telegram",
      "link": "https://t.me/bmitech",
      "icon": "telegram"
    },
    {
      "name": "VK",
      "link": "https://vk.com/bmitech",
      "icon": "vk"
    }
  ]
}
```

### `footer/requisites.json`

```json
{
  "company": {
    "name": "ООО «БМИТЕХ»",
    "shortName": "БМИТЕХ"
  },
  "legal": {
    "inn": "1234567890",
    "kpp": "123456789",
    "ogrn": "123456789012345",
    "okpo": "12345678"
  },
  "address": {
    "legal": "123001, г. Москва, ул. Примерная, д. 1",
    "actual": "123001, г. Москва, ул. Примерная, д. 1"
  },
  "bank": {
    "name": "ПАО «Сбербанк»",
    "bik": "044525225",
    "account": "12345678901234567890",
    "correspondent": "12345678901234567890"
  },
  "director": {
    "name": "Иванов Иван Иванович",
    "position": "Генеральный директор",
    "basis": "Устав"
  }
}
```

### `footer/legal.json`

```json
{
  "links": [
    {
      "text": "Политика конфиденциальности",
      "url": "/privacy.html"
    },
    {
      "text": "Условия использования",
      "url": "/terms.html"
    },
    {
      "text": "Политика Cookie",
      "url": "/cookies.html"
    }
  ],
  "copyright": {
    "startYear": 2024,
    "company": "BMITECH",
    "text": "© {year} {company}. Все права защищены."
  }
}
```

### `seo/metadata.json`

```json
{
  "global": {
    "siteName": "BMITECH",
    "siteDescription": "Инновационные решения для здорового образа жизни",
    "locale": "ru_RU",
    "type": "website"
  },
  "og": {
    "image": "/assets/images/og-image.png",
    "imageWidth": 1200,
    "imageHeight": 630,
    "imageAlt": "BMITECH — Инновации для ЗОЖ"
  },
  "analytics": {
    "yandexMetrika": null,
    "googleAnalytics": null
  },
  "verification": {
    "yandex": null,
    "google": null
  },
  "indexed": true
}
```

---

## Общая Схема Блока

Каждый файл контента следует схеме:

```json
{
  "section": {
    "id": "unique-id",
    "title": "Заголовок раздела",
    "order": 1,
    "enabled": true
  },
  "content": {
    "heading": "Заголовок",
    "subtitle": "Подзаголовок",
    "description": "Описание...",
    "items": []
  },
  "settings": {
    "background": {},
    "padding": {}
  },
  "seo": {
    "visible": true,
    "title": "SEO заголовок",
    "description": "SEO описание",
    "keywords": []
  }
}
```

---

## Пример Загрузки (content-loader.js)

```javascript
async function loadContent(path) {
  const response = await fetch(`/content/${path}.json`);
  return response.json();
}

async function loadAllHomeContent() {
  const [hero, about, services, product, advantages, tariffs, contact] = 
    await Promise.all([
      loadContent('home/hero'),
      loadContent('home/about'),
      loadContent('home/services'),
      loadContent('home/product'),
      loadContent('home/advantages'),
      loadContent('home/tariffs'),
      loadContent('home/contact')
    ]);
  
  return { hero, about, services, product, advantages, tariffs, contact };
}
```
