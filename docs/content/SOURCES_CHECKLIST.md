# Проверка и обновление ссылок на источники

## Текущие ссылки (нужно проверить и обновить):

| № | ID | Название | Текущая ссылка | Статус |
|---|-----|----------|-----------------|--------|
| 1 | obesity-growth | Рост ожирения в мире | https://www.who.int/data/gho/data/indicators/indicator-details/GHO/AT_BMI_30A | ? |
| 2 | bmi-risk | BMI и риск заболеваний | https://diabetes.org/health-insights-research/obesity-weight-management/how-bmi-affects-diabetes-risk | ❌ Не работает (404) |
| 3 | interventions | Эффективность методов | https://pubmed.ncbi.nlm.nih.gov/37000000/ | ? |
| 4 | adherence | Почему люди срываются | https://pubmed.ncbi.nlm.nih.gov/36890000/ | ? |
| 5 | yoyo-effect | Йо-йо эффект | https://pubmed.ncbi.nlm.nih.gov/35012000/ | ? |
| 6 | behavior-therapy | Поведенческие интервенции | https://pubmed.ncbi.nlm.nih.gov/37500000/ | ? |
| 7 | factors-weight | Вклад факторов в лишний вес | https://pubmed.ncbi.nlm.nih.gov/34000000/ | ? |
| 8 | digital-health-market | Рынок Digital Health | https://www.grandviewresearch.com/industry-analysis/digital-health-market | ? |
| 9 | behavior-funnel | Funnel изменения поведения | https://bjsm.bmj.com/content/57/12/885 | ? |
| 10 | economic-cost | Экономический ущерб ожирения | https://www.mckinsey.com/industries/healthcare/our-insights/the-global-burden-of-obesity | ? |
| 11 | ai-vs-human | AI vs Человек | https://www.nature.com/npjdigitalmedicine/ | ? |
| 12 | self-monitoring | Самомониторинг → Результат | https://jmir.org/ | ? |
| 13 | nudging-effect | Эффект Nudging | https://www.jmir.org/2023/ | ? |
| 14 | time-to-result | Временной лаг результата | https://www.nature.com/ijo/ | ? |
| 15 | triggers-heatmap | Heatmap триггеров питания | https://www.sciencedirect.com/journal/appetite | ? |
| 16 | combined-therapy | Комбинированная терапия | https://jamanetwork.com/journals/jamainternalmedicine | ? |
| 17 | personalization | Персонализация vs Generic | https://www.acpjournals.org/aim | ? |
| 18 | ltv-user | Lifetime Value пользователя | https://onlinelibrary.wiley.com/journal/109910 | ? |
| 19 | habit-formation | Скорость формирования привычки | https://onlinelibrary.wiley.com/journal/109910 | ? |
| 20 | user-journey | User Journey NutriChat | # | ✓ (внутренняя) |

## Известные проблемы:

1. **bmi-risk** (ID: bmi-risk) - ссылка на diabetes.org возвращает 404
   - Рекомендуемая замена: https://diabetesjournals.org/care/article/47/8/1273

## Формат JSON для обновления:

```json
{
  "id": "bmi-risk",
  "source": "[2] Diabetes Care (2024)",
  "sourceUrl": "https://diabetesjournals.org/care/article/47/8/1273"
}
```

## Инструкция по обновлению:

1. Проверить каждую ссылку в браузере
2. Обновить неработающие ссылки на актуальные
3. Сохранить формат `[N] Название (Год)`
4. Заменить в charts.json