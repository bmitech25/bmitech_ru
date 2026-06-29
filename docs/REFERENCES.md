# Методы и инструменты — Ссылки и литература

## 📊 Фаза 1: Сбор данных

### MARS (Medical Adherence Rating Scale)
- **Описание:** Шкала приверженности лечению для взрослых
- **Оригинальная статья:** Thompson K, et al. "The Medication Adherence Rating Scale (MARS)." *Psychopharmacology* (1999)
- **Ссылка:** https://pubmed.ncbi.nlm.nih.gov/10644117/
- **Онлайн-калькулятор:** https://www.mdcalc.com/medication-adherence-rating-scale-mars

### GSES (General Self-Efficacy Scale)
- **Описание:** Шкала общей самоэффективности
- **Оригинальная статья:** Schwarzer R, Jerusalem M. "Generalized Self-Efficacy Scale" (1995)
- **Ссылка:** https://psycnet.apa.org/doi/10.1037/t05193-000
- **Валидация на русском:** http://psyfactor.org/online/schwatzerm.htm

### OCR / Speech Recognition
- **Google Speech-to-Text:** https://cloud.google.com/speech-to-text
- **Yandex SpeechKit:** https://cloud.yandex.ru/services/speechkit
- **Whisper (OpenAI):** https://github.com/openai/whisper

---

## 🔬 Фаза 2: Извлечение

### LIWC (Linguistic Inquiry and Word Count)
- **Официальный сайт:** https://www.liwc.net/
- **Оригинальная статье:** Pennebaker JW, et al. "The Psychological Functions of Function Words" (2001)
- **Ссылка:** https://journals.sagepub.com/doi/10.1111/j.1083-6101.2001.tb00126.x
- **Категория LIWC:**
  -emo (эмоции), auth (личные местоимения), cause (причинность), risk (риск), insight (инсайт), tentative (неопределённость), certain (уверенность)

### TF-IDF
- **Описание:** Term Frequency — Inverse Document Frequency
- **Статья:** Salton G, Buckley C. "Term-weighting approaches in automatic text retrieval" (1988)
- **Ссылка:** https://www.sciencedirect.com/science/article/pii/0306457388900210
- **Учебник:** Manning CD, Raghavan P, Schütze H. "Introduction to Information Retrieval"
- **Ссылка:** https://nlp.stanford.edu/IR-book/

### LLM для NER (Named Entity Recognition)
- **Описание:** Извлечение именованных сущностей с помощью больших языковых моделей
- **Survey статья:** Li J, et al. "A Survey on Named Entity Recognition" (2022)
- **Ссылка:** https://arxiv.org/abs/2208.14521
- **CRF для NER:** https://repository.upenn.edu/cis_papers/202/
- **BERT NER:** https://github.com/dslim/bert-base-NER

---

## 🎯 Фаза 3: Digital Twin

### Z-score нормализация
- **Описание:** Стандартизация данных
- **Формула:** z = (x - μ) / σ
- **Учебник:** https://www.statisticshowto.com/probability-and-statistics/z-score/
- **Scikit-learn:** https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html

### K-means кластеризация
- **Описание:** Алгоритм кластеризации
- **Оригинальная статья:** MacQueen J. "Some Methods for Classification and Analysis of Multivariate Observations" (1967)
- **Ссылка:** https://projecteuclid.org/euclid/bsmsp/1200512992
- **Учебник:** Bishop CM. "Pattern Recognition and Machine Learning" (2006)
- **Scikit-learn:** https://scikit-learn.org/stable/modules/clustering.html#k-means

### MoE, WoE, Bo (модели)
- **MoE (Margin of Error):** Статистическая неопределённость
- **WoE (Weight of Evidence):** Информационная ценность признака
  - **Ссылка:** https://www.listendata.com/2015/03/weight-of-evidence-woe-and-iv.html
- **Bo (Balance):** Баланс классов в классификации

### ML классификатор
- **Random Forest:** https://scikit-learn.org/stable/modules/ensemble.html#random-forest
- **XGBoost:** https://xgboost.readthedocs.io/
- **Кросс-валидация:** https://scikit-learn.org/stable/modules/cross_validation.html

---

## 📚 Дополнительные источники

### Цифровой двойник в здравоохранении
- **Обзор:** "Digital Twin for Healthcare" - IEEE (2020)
- **Ссылка:** https://ieeexplore.ieee.org/document/9209323

### Психолингвистика
- **Pennebaker JW. "The Secret Life of Pronouns"** (2011)
- **Учебник по NLP:** Jurafsky D, Martin J. "Speech and Language Processing"
- **Ссылка:** https://web.stanford.edu/~jurafsky/slp3/

### Приверженность лечению
- **Review:** Osterberg L, Blaschke T. "Adherence to Medication" (2005)
- **Ссылка:** https://www.nejm.org/doi/full/10.1056/NEJMra050100
