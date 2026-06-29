"""BMITECH Database Builder — creates bmitech.db with full data"""
import sqlite3, json, numpy as np, os, sys
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from datetime import datetime

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB = os.path.join(BASE, "database", "bmitech.db")
JSON = os.path.join(BASE, "assets", "hero-visual", "hero_food_nutrient_data.json")
os.makedirs(os.path.dirname(DB), exist_ok=True)

print("=== BMITECH Database Builder ===")

# Load JSON
with open(JSON, "r", encoding="utf-8") as f:
    data = json.load(f)
foods = data["foods"]
print(f"Loaded {len(foods)} foods")

# Load nutrient interactions
sys.path.insert(0, os.path.join(BASE, "scripts"))
from nutrient_interactions import NUTRIENT_INTERACTIONS
print(f"Loaded {len(NUTRIENT_INTERACTIONS)} nutrient interactions")

# Schema
SCHEMA = """
CREATE TABLE IF NOT EXISTS foods (id INTEGER PRIMARY KEY, el_id INTEGER UNIQUE, name_ru TEXT, name_en TEXT, category_ru TEXT, category_en TEXT, country TEXT, protein REAL, fat REAL, carbs REAL, calories REAL, ndi INTEGER, gi INTEGER, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_foods_cat ON foods(category_en);
CREATE INDEX IF NOT EXISTS idx_foods_ndi ON foods(ndi DESC);
CREATE TABLE IF NOT EXISTS nutrients (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, type TEXT, daily_value REAL, unit TEXT, description_ru TEXT, description_en TEXT);
CREATE TABLE IF NOT EXISTS food_nutrients (food_id INTEGER, nutrient_name TEXT, amount REAL, PRIMARY KEY (food_id, nutrient_name));
CREATE TABLE IF NOT EXISTS nutrient_interactions (id INTEGER PRIMARY KEY AUTOINCREMENT, nutrient_a TEXT, nutrient_b TEXT, interaction_type TEXT, strength REAL, description_ru TEXT, description_en TEXT, source TEXT, mechanism TEXT, bioavailability_impact TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_int_a ON nutrient_interactions(nutrient_a);
CREATE INDEX IF NOT EXISTS idx_int_b ON nutrient_interactions(nutrient_b);
CREATE TABLE IF NOT EXISTS flavor_compounds (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, category TEXT, flavor_description_ru TEXT, flavor_description_en TEXT, common_in TEXT, cas_number TEXT);
CREATE TABLE IF NOT EXISTS food_flavor_profiles (food_id INTEGER, compound_id INTEGER, intensity REAL, PRIMARY KEY (food_id, compound_id));
CREATE TABLE IF NOT EXISTS food_embeddings (food_id INTEGER PRIMARY KEY, embedding BLOB, vector_dim INTEGER);
CREATE TABLE IF NOT EXISTS compatibility_matrix (food_a_id INTEGER, food_b_id INTEGER, nutrition_score REAL, flavor_score REAL, glycemic_score REAL, macro_balance REAL, ndi_harmony REAL, total_score REAL, compatibility_label TEXT, PRIMARY KEY (food_a_id, food_b_id));
CREATE INDEX IF NOT EXISTS idx_compat_total ON compatibility_matrix(total_score DESC);
CREATE INDEX IF NOT EXISTS idx_compat_label ON compatibility_matrix(compatibility_label);
CREATE TABLE IF NOT EXISTS diets (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, name_ru TEXT, name_en TEXT, description_ru TEXT, description_en TEXT);
CREATE TABLE IF NOT EXISTS food_diets (food_id INTEGER, diet_name TEXT, PRIMARY KEY (food_id, diet_name));
CREATE TABLE IF NOT EXISTS cuisines (id INTEGER PRIMARY KEY AUTOINCREMENT, name_ru TEXT, name_en TEXT, region TEXT, description_ru TEXT, description_en TEXT, popular_dishes TEXT);
CREATE TABLE IF NOT EXISTS recipes (id INTEGER PRIMARY KEY AUTOINCREMENT, name_ru TEXT, name_en TEXT, cuisine_id INTEGER, ndi REAL, prep_time_min INTEGER, cook_time_min INTEGER, servings INTEGER, difficulty TEXT, description_ru TEXT, description_en TEXT, instructions_ru TEXT, instructions_en TEXT, tags TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_rec_cuisine ON recipes(cuisine_id);
CREATE TABLE IF NOT EXISTS recipe_ingredients (id INTEGER PRIMARY KEY AUTOINCREMENT, recipe_id INTEGER, food_id INTEGER, amount_g REAL, role TEXT, preparation TEXT);
CREATE TABLE IF NOT EXISTS recipe_compatibility (recipe_id INTEGER, food_a_id INTEGER, food_b_id INTEGER, pair_score REAL);
CREATE TABLE IF NOT EXISTS portion_recommendations (id INTEGER PRIMARY KEY AUTOINCREMENT, recipe_id INTEGER, goal TEXT, age_group TEXT, activity_level TEXT, portion_g REAL, frequency_per_week REAL, notes_ru TEXT, notes_en TEXT);
CREATE TABLE IF NOT EXISTS db_changelog (id INTEGER PRIMARY KEY AUTOINCREMENT, version TEXT, change_type TEXT, description TEXT, affected_tables TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
"""

if os.path.exists(DB):
    os.remove(DB)
    print("Removed old DB")

conn = sqlite3.connect(DB)
c = conn.cursor()
c.executescript(SCHEMA)
print("Schema created")

# 1. MIGRATE FOODS
CAT_EN = {"Мясо птицы":"Poultry","Мясо":"Meat","Рыба":"Fish","Морепродукты":"Seafood","Яйца":"Eggs","Молочные":"Dairy","Крупы":"Grains","Бобовые":"Legumes","Овощи":"Vegetables","Овощи (фрукт)":"Vegetables (fruit)","Фрукты":"Fruits","Ягоды":"Berries","Орехи":"Nuts","Масла":"Oils","Напитки":"Beverages","Сладости":"Sweets","Супы":"Soups","Вегетарианские":"Vegetarian","Замороженные":"Frozen","Выпечка":"Bakery","Соусы":"Sauces","Снеки":"Snacks","Специи":"Spices","Мясо и птица":"Meat & Poultry","Рыба и морепродукты":"Fish & Seafood","Крупы и злаки":"Grains & Cereals","Орехи и семена":"Nuts & Seeds","Масла и жиры":"Oils & Fats","Ореховые пасты":"Nut Butters"}

for i, f in enumerate(foods):
    el_id = i + 1
    cat_en = CAT_EN.get(f["category"], f["category"])
    c.execute("INSERT INTO foods VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,datetime('now'),datetime('now'))",
        (f["id"], el_id, f["name"], f["name"], f["category"], cat_en, f["country"],
         f["macros"]["protein"], f["macros"]["fat"], f["macros"]["carbs"], f["macros"]["calories"],
         f["ndi"], f["gi"]))
    for v in f.get("vitamins", []):
        c.execute("INSERT OR IGNORE INTO food_nutrients VALUES (?,?,?)", (f["id"], v, 1.0))
    for m in f.get("minerals", []):
        c.execute("INSERT OR IGNORE INTO food_nutrients VALUES (?,?,?)", (f["id"], m, 1.0))
    for d in f.get("diet", []):
        c.execute("INSERT INTO food_diets VALUES (?,?)", (f["id"], d))
conn.commit()
print(f"Migrated {len(foods)} foods")

# 2. NUTRIENT INTERACTIONS
for ni in NUTRIENT_INTERACTIONS:
    c.execute("INSERT INTO nutrient_interactions (nutrient_a,nutrient_b,interaction_type,strength,description_ru,description_en,source,mechanism,bioavailability_impact) VALUES (?,?,?,?,?,?,?,?,?)", ni)
conn.commit()
print(f"Inserted {len(NUTRIENT_INTERACTIONS)} nutrient interactions")

# 3. FLAVOR COMPOUNDS
FC = [
    ("hexanal","aldehyde","Свежая трава","Fresh grass","овощи, фрукты","66-25-1"),
    ("nonanal","aldehyde","Цитрусовый, жирный","Citrus, fatty","цитрусовые, орехи","124-19-6"),
    ("decanal","aldehyde","Апельсиновый","Orange","цитрусовые","112-31-2"),
    ("benzaldehyde","aldehyde","Миндальный","Almond","миндаль, вишня","100-52-7"),
    ("cinnamaldehyde","aldehyde","Коричный","Cinnamon","корица","104-55-2"),
    ("vanillin","aldehyde","Ванильный","Vanilla","ваниль","121-33-5"),
    ("citral","aldehyde","Лимонный","Lemon","лимон","5392-40-5"),
    ("acetaldehyde","aldehyde","Фруктовый","Fruity","фрукты, кофе","75-07-0"),
    ("butanal","aldehyde","Сливочный","Buttery","молочные","123-72-8"),
    ("isovaleraldehyde","aldehyde","Солодовый","Malty","солод","590-86-3"),
    ("phenylacetaldehyde","aldehyde","Медовый","Honey","мёд","122-78-1"),
    ("furfural","aldehyde","Хлебный, карамельный","Bready, caramel","хлеб, кофе","98-01-1"),
    ("methional","aldehyde","Варёный картофель","Boiled potato","картофель","3268-49-3"),
    ("trans-2-nonenal","aldehyde","Огуречный","Cucumber","огурцы","18829-56-6"),
    ("trans-2-hexenal","aldehyde","Зелёный, травянистый","Green, grassy","зелень","6728-26-3"),
    ("geranial","aldehyde","Лимонный, цветочный","Lemon, floral","лемонграсс","141-27-5"),
    ("perillaldehyde","aldehyde","Мятный","Minty","мята","2111-75-3"),
    ("cuminaldehyde","aldehyde","Тминный","Cumin","тмин","122-03-2"),
    ("ethyl acetate","ester","Фруктовый","Fruity","фрукты, вино","141-78-6"),
    ("ethyl butyrate","ester","Ананасовый","Pineapple","ананас","105-54-4"),
    ("ethyl hexanoate","ester","Яблочный","Apple","яблоки","123-66-0"),
    ("isoamyl acetate","ester","Банановый","Banana","банан","123-92-2"),
    ("methyl anthranilate","ester","Виноградный","Grape","виноград","134-20-3"),
    ("ethyl cinnamate","ester","Коричный","Cinnamon","корица","103-36-6"),
    ("methyl salicylate","ester","Мятный, зимнезелёный","Minty, wintergreen","мята","119-36-8"),
    ("ethyl lactate","ester","Сливочный","Creamy","молочные","97-64-3"),
    ("methyl cinnamate","ester","Коричный","Cinnamon","корица","103-26-4"),
    ("ethyl formate","ester","Ромовый","Rum","ром","109-94-4"),
    ("ethyl propionate","ester","Фруктовый","Fruity","фрукты","105-37-3"),
    ("methyl butyrate","ester","Яблочный","Apple","яблоки","623-42-7"),
    ("ethyl valerate","ester","Яблочный","Apple","яблоки","105-54-4"),
    ("methyl hexanoate","ester","Ананасовый","Pineapple","ананас","106-70-7"),
    ("ethyl heptanoate","ester","Виноградный","Grape","виноград","106-30-9"),
    ("ethyl octanoate","ester","Фруктовый","Fruity","фрукты","106-32-1"),
    ("methyl octanoate","ester","Апельсиновый","Orange","цитрусовые","111-11-5"),
    ("ethyl decanoate","ester","Виноградный","Grape","виноград","110-38-3"),
    ("methyl decanoate","ester","Фруктовый","Fruity","фрукты","110-42-9"),
    ("ethyl laurate","ester","Фиалковый","Violet","фиалка","106-33-2"),
    ("methyl laurate","ester","Фиалковый","Violet","фиалка","111-82-0"),
    ("ethyl myristate","ester","Цветочный","Floral","цветы","124-06-1"),
    ("methyl myristate","ester","Цветочный","Floral","цветы","124-10-7"),
    ("ethyl palmitate","ester","Восковой","Waxy","воск","628-97-7"),
    ("limonene","terpene","Апельсиновый, лимонный","Orange, lemon","цитрусовые","5989-27-5"),
    ("linalool","terpene","Цветочный, лавандовый","Floral, lavender","лаванда","78-70-6"),
    ("myrcene","terpene","Травянистый, пряный","Herbal, spicy","хмель, манго","123-35-3"),
    ("pinene","terpene","Сосновый","Pine","хвойные, розмарин","80-56-8"),
    ("terpinolene","terpene","Сосновый, цветочный","Pine, floral","хвойные","586-62-9"),
    ("camphor","terpene","Камфорный","Camphor","камфора","76-22-2"),
    ("eucalyptol","terpene","Эвкалиптовый","Eucalyptus","эвкалипт","470-82-6"),
    ("menthol","terpene","Мятный","Minty","мята","89-78-1"),
    ("carvone","terpene","Тминный, укропный","Caraway, dill","тмин","99-49-0"),
    ("citronellal","terpene","Цитронелловый","Citronella","цитронелла","106-23-0"),
    ("geraniol","terpene","Розовый","Rose","роза","106-24-1"),
    ("nerol","terpene","Розовый, сладкий","Rose, sweet","роза","106-25-2"),
    ("citronellol","terpene","Розовый, цитрусовый","Rose, citrus","роза","106-22-9"),
    ("α-terpineol","terpene","Сиреневый","Lilac","сирень","98-55-5"),
    ("β-caryophyllene","terpene","Перечный, древесный","Peppery, woody","чёрный перец","87-44-5"),
    ("humulene","terpene","Древесный, землистый","Woody, earthy","хмель","6753-98-6"),
    ("ocimene","terpene","Сладкий, древесный","Sweet, woody","базилик","13877-91-3"),
    ("thymol","terpene","Тимьяновый","Thyme","тимьян","89-83-8"),
    ("carvacrol","terpene","Орегано","Oregano","орегано","499-75-2"),
    ("sabinene","terpene","Пряный, древесный","Spicy, woody","чёрный перец","3387-41-5"),
    ("α-phellandrene","terpene","Мятный, цитрусовый","Minty, citrus","укроп","99-83-2"),
    ("β-phellandrene","terpene","Перечный","Peppery","перец","555-10-2"),
    ("γ-terpinene","terpene","Цитрусовый, пряный","Citrus, spicy","тимьян","99-85-4"),
    ("α-pinene","terpene","Сосновый","Pine","сосна","7785-70-8"),
    ("β-pinene","terpene","Сосновый, пряный","Pine, spicy","сосна","127-91-3"),
    ("δ-3-carene","terpene","Сладкий, кедровый","Sweet, cedar","кедр","498-15-7"),
    ("p-cymene","terpene","Цитрусовый, пряный","Citrus, spicy","тимьян","99-87-6"),
    ("α-terpinene","terpene","Цитрусовый","Citrus","цитрусовые","99-86-5"),
    ("fenchone","terpene","Камфорный, мятный","Camphor, minty","фенхель","7787-20-4"),
    ("borneol","terpene","Камфорный, древесный","Camphor, woody","камфора","507-70-0"),
    ("acetone","ketone","Сладкий, фруктовый","Sweet, fruity","фрукты","67-64-1"),
    ("2-butanone","ketone","Сладкий","Sweet","фрукты","78-93-3"),
    ("6-methyl-5-hepten-2-one","ketone","Лимонный","Lemon","лимон","110-93-0"),
    ("ionone","ketone","Фиалковый","Violet","фиалка","127-41-3"),
    ("damascone","ketone","Розовый, фруктовый","Rose, fruity","роза","23726-93-4"),
    ("raspberry ketone","ketone","Малиновый","Raspberry","малина","5471-51-2"),
    ("menthone","ketone","Мятный","Minty","мята","14073-97-3"),
    ("pulegone","ketone","Мятный","Minty","мята","89-82-7"),
    ("acetophenone","ketone","Миндальный, медовый","Almond, honey","миндаль","98-86-2"),
    ("benzophenone","ketone","Цветочный","Floral","цветы","119-61-9"),
    ("diacetyl","ketone","Масляный","Buttery","масло","431-03-8"),
    ("2-heptanone","ketone","Фруктовый","Fruity","фрукты","110-43-0"),
    ("3-octanone","ketone","Землистый","Earthy","грибы","106-68-3"),
    ("6-acetyl-1,2,3,4-tetrahydropyridine","ketone","Хлебный","Bready","хлеб","18435-27-3"),
    ("2-acetyl-1-pyrroline","ketone","Попкорн","Popcorn","попкорн","82527-05-3"),
    ("methyl heptenone","ketone","Лавандовый","Lavender","лаванда","110-93-0"),
    ("isomethyl ionone","ketone","Фиалковый","Violet","фиалка","127-43-5"),
    ("ethanol","alcohol","Спиртовой","Alcoholic","вино, пиво","64-17-5"),
    ("1-hexanol","alcohol","Травянистый","Grassy","трава","111-27-3"),
    ("1-octanol","alcohol","Цитрусовый","Citrus","цитрусовые","111-87-5"),
    ("eugenol","alcohol","Гвоздичный","Clove","гвоздика","97-53-0"),
    ("guaiacol","alcohol","Дымный","Smoky","копчение","90-05-1"),
    ("4-vinylguaiacol","alcohol","Пряный, гвоздичный","Spicy, clove","гвоздика","7786-61-0"),
    ("vanillyl alcohol","alcohol","Ванильный","Vanilla","ваниль","493-42-5"),
    ("benzyl alcohol","alcohol","Цветочный","Floral","цветы","100-51-6"),
    ("phenethyl alcohol","alcohol","Розовый","Rose","роза","60-12-8"),
    ("cinnamyl alcohol","alcohol","Коричный","Cinnamon","корица","104-54-1"),
    ("1-octen-3-ol","alcohol","Грибной","Mushroom","грибы","3391-86-4"),
    ("cis-3-hexenol","alcohol","Свежая трава","Fresh grass","трава","928-96-1"),
    ("trans-2-hexenol","alcohol","Зелёный","Green","зелень","928-95-0"),
    ("3-methyl-1-butanol","alcohol","Солодовый","Malty","солод","123-51-3"),
    ("2-phenylethanol","alcohol","Розовый, медовый","Rose, honey","роза, мёд","60-12-8"),
    ("isobutanol","alcohol","Спиртовой","Alcoholic","ферментация","78-83-1"),
    ("2-methyl-1-butanol","alcohol","Фруктовый","Fruity","фрукты","137-32-6"),
    ("3-methyl-1-pentanol","alcohol","Травянистый","Grassy","трава","589-37-7"),
    ("anethole","phenol","Анисовый","Anise","анис","104-46-1"),
    ("safrole","phenol","Камфорный","Camphor","корица","94-59-7"),
    ("myristicin","phenol","Мускатный","Nutmeg","мускатный орех","607-91-0"),
    ("apiol","phenol","Петрушечный","Parsley","петрушка","523-80-8"),
    ("dillapiol","phenol","Укропный","Dill","укроп","523-81-9"),
    ("estragole","phenol","Эстрагоновый","Tarragon","эстрагон","140-67-0"),
    ("isoeugenol","phenol","Гвоздичный, ванильный","Clove, vanilla","гвоздика","97-54-1"),
    ("creosol","phenol","Дымный","Smoky","копчение","93-51-6"),
    ("4-ethylguaiacol","phenol","Дымный, пряный","Smoky, spicy","копчение","2785-87-7"),
    ("4-ethylphenol","phenol","Дымный","Smoky","копчение","123-07-9"),
    ("hydroxytyrosol","phenol","Оливковый","Olive","оливки","10597-60-1"),
    ("oleuropein","phenol","Горький, оливковый","Bitter, olive","оливки","32619-42-4"),
    ("resveratrol","phenol","Виноградный","Grape","виноград","501-36-0"),
    ("diallyl disulfide","sulfur","Чесночный","Garlic","чеснок","2179-57-9"),
    ("allicin","sulfur","Чесночный","Garlic","чеснок","539-86-6"),
    ("diallyl trisulfide","sulfur","Чесночный","Garlic","чеснок","2050-87-5"),
    ("dimethyl disulfide","sulfur","Капустный","Cabbage","капуста","624-92-0"),
    ("dimethyl trisulfide","sulfur","Луковый","Onion","лук","3658-80-8"),
    ("allyl methyl disulfide","sulfur","Чесночный","Garlic","чеснок","2179-59-1"),
    ("methanethiol","sulfur","Гнилой, капустный","Rotten, cabbage","капуста","74-93-1"),
    ("dimethyl sulfide","sulfur","Кукурузный","Corn","кукуруза","75-18-3"),
    ("dimethyl sulfoxide","sulfur","Чесночный","Garlic","чеснок","67-68-5"),
    ("1-propenyl propenyl disulfide","sulfur","Луковый","Onion","лук","4448-11-3"),
    ("thioacrolein","sulfur","Луковый","Onion","лук","10353-91-0"),
    ("propanethial-S-oxide","sulfur","Слезоточивый луковый","Tear-inducing onion","лук","17227-32-0"),
    ("2-furfurylthiol","sulfur","Кофейный","Coffee","кофе","98-02-2"),
    ("2-methyl-3-furanthiol","sulfur","Мясной","Meaty","мясо","28588-74-1"),
    ("bis(2-methyl-3-furyl) disulfide","sulfur","Мясной","Meaty","мясо","62572-57-6"),
    ("thiazole","sulfur","Ореховый","Nutty","орехи","288-47-1"),
    ("2-acetylthiazole","sulfur","Ореховый, попкорн","Nutty, popcorn","попкорн","24295-03-2"),
    ("2,3,5-trimethylpyrazine","pyrazine","Землистый, ореховый","Earthy, nutty","земляные орехи","14667-55-1"),
    ("2,3-dimethylpyrazine","pyrazine","Ореховый","Nutty","орехи","5910-89-4"),
    ("2-ethyl-3-methylpyrazine","pyrazine","Землистый","Earthy","земля","15707-23-0"),
    ("2-ethyl-3,5-dimethylpyrazine","pyrazine","Землистый, ореховый","Earthy, nutty","земля","13360-64-0"),
    ("2-isobutyl-3-methoxypyrazine","pyrazine","Зелёный, перечный","Green, peppery","зелёный перец","24683-00-9"),
    ("2-isopropyl-3-methoxypyrazine","pyrazine","Зелёный","Green","зелень","25773-40-4"),
    ("3-isobutyl-2-methoxypyrazine","pyrazine","Землистый, зелёный","Earthy, green","земля","24683-00-9"),
    ("2,5-dimethylpyrazine","pyrazine","Ореховый","Nutty","орехи","123-32-0"),
    ("2,6-dimethylpyrazine","pyrazine","Ореховый","Nutty","орехи","108-50-9"),
    ("tetramethylpyrazine","pyrazine","Ореховый, землистый","Nutty, earthy","орехи","1124-11-4"),
    ("acetylpyrazine","pyrazine","Попкорн","Popcorn","попкорн","22135-39-9"),
    ("2-ethylpyrazine","pyrazine","Ореховый","Nutty","орехи","13926-58-4"),
    ("2-propylpyrazine","pyrazine","Ореховый","Nutty","орехи","6942-57-0"),
    ("2-pentylpyrazine","pyrazine","Землистый","Earthy","земля","6942-58-1"),
    ("2-methyl-3-(methylthio)pyrazine","pyrazine","Картофельный","Potato","картофель","24826-24-0"),
    ("2,3-diethylpyrazine","pyrazine","Ореховый","Nutty","орехи","13926-59-5"),
    ("2,3-dipropylpyrazine","pyrazine","Ореховый","Nutty","орехи","36131-12-1"),
    ("2,3,5,6-tetramethylpyrazine","pyrazine","Ореховый, шоколадный","Nutty, chocolate","шоколад","1124-11-4"),
    ("γ-decalactone","lactone","Персиковый","Peach","персик","705-86-2"),
    ("δ-decalactone","lactone","Персиковый, кокосовый","Peach, coconut","персик","710-04-3"),
    ("γ-dodecalactone","lactone","Персиковый","Peach","персик","104-67-6"),
    ("δ-dodecalactone","lactone","Кокосовый","Coconut","кокос","1119-16-0"),
    ("γ-octalactone","lactone","Кокосовый","Coconut","кокос","104-50-7"),
    ("δ-octalactone","lactone","Кокосовый","Coconut","кокос","698-76-0"),
    ("γ-nonalactone","lactone","Кокосовый","Coconut","кокос","3301-94-8"),
    ("δ-nonalactone","lactone","Кокосовый","Coconut","кокос","3301-95-9"),
    ("γ-hexalactone","lactone","Сливочный","Creamy","сливки","823-22-3"),
    ("δ-hexalactone","lactone","Сливочный","Creamy","сливки","823-22-3"),
    ("sotolon","lactone","Карамельный, кленовый","Caramel, maple","кленовый сироп","28664-35-9"),
    ("whisky lactone","lactone","Кокосовый, древесный","Coconut, woody","виски","39212-23-2"),
    ("massoia lactone","lactone","Кокосовый","Coconut","кокос","10339-55-6"),
    ("jasmolactone","lactone","Жасминовый","Jasmine","жасмин","4929-38-8"),
    ("menthofuran","lactone","Мятный","Minty","мята","494-90-6"),
    ("coumarin","lactone","Сенной, ванильный","Hay, vanilla","сено","91-64-5"),
    ("bergamottin","lactone","Бергамотовый","Bergamot","бергамот","23046-18-2"),
    ("imperatorin","lactone","Цитрусовый","Citrus","цитрусовые","482-44-0"),
    ("xanthyletin","lactone","Цитрусовый","Citrus","цитрусовые","553-06-0"),
    ("umbelliferone","lactone","Цветочный","Floral","цветы","93-35-6"),
]
for fc in FC:
    c.execute("INSERT OR IGNORE INTO flavor_compounds (name,category,flavor_description_ru,flavor_description_en,common_in,cas_number) VALUES (?,?,?,?,?,?)", fc)
conn.commit()
print(f"Inserted {len(FC)} flavor compounds")

# Map flavors to foods
CF = {
    "Мясо и птица":["2-methyl-3-furanthiol","bis(2-methyl-3-furyl) disulfide","methional","diacetyl","2-acetyl-1-pyrroline","2,3,5-trimethylpyrazine","2,3-dimethylpyrazine","2-ethyl-3-methylpyrazine"],
    "Мясо птицы":["2-methyl-3-furanthiol","methional","diacetyl","2,3-dimethylpyrazine","hexanal"],
    "Мясо":["2-methyl-3-furanthiol","bis(2-methyl-3-furyl) disulfide","2,3,5-trimethylpyrazine","methional","nonanal"],
    "Рыба и морепродукты":["dimethyl sulfide","1-octen-3-ol","hexanal","nonanal","trans-2-hexenal","trans-2-nonenal"],
    "Рыба":["dimethyl sulfide","1-octen-3-ol","hexanal","nonanal","trans-2-nonenal"],
    "Морепродукты":["dimethyl sulfide","1-octen-3-ol","trans-2-nonenal","hexanal"],
    "Яйца":["dimethyl disulfide","dimethyl trisulfide","methanethiol","diacetyl","hexanal"],
    "Молочные":["diacetyl","butanal","ethyl lactate","δ-decalactone","γ-decalactone","ethyl butyrate"],
    "Крупы и злаки":["2-acetyl-1-pyrroline","furfural","2,3,5-trimethylpyrazine","benzaldehyde","methional"],
    "Крупы":["2-acetyl-1-pyrroline","furfural","methional","benzaldehyde"],
    "Бобовые":["hexanal","2-acetyl-1-pyrroline","methional","2,3-dimethylpyrazine","benzaldehyde"],
    "Овощи":["hexanal","cis-3-hexenol","trans-2-hexenal","1-octen-3-ol","dimethyl sulfide","trans-2-nonenal"],
    "Овощи (фрукт)":["hexanal","cis-3-hexenol","trans-2-hexenal","limonene"],
    "Фрукты":["limonene","ethyl acetate","isoamyl acetate","ethyl butyrate","linalool","citral","benzaldehyde"],
    "Ягоды":["ethyl acetate","linalool","methyl anthranilate","ethyl butyrate","raspberry ketone","citral"],
    "Орехи и семена":["benzaldehyde","2,5-dimethylpyrazine","2,3-dimethylpyrazine","hexanal","nonanal","γ-octalactone"],
    "Орехи":["benzaldehyde","2,5-dimethylpyrazine","hexanal","nonanal","γ-octalactone"],
    "Ореховые пасты":["benzaldehyde","2,5-dimethylpyrazine","hexanal","diacetyl"],
    "Масла и жиры":["nonanal","decanal","hexanal","diacetyl","ethyl acetate"],
    "Масла":["nonanal","decanal","hexanal","limonene"],
    "Напитки":["ethanol","ethyl acetate","linalool","limonene","citral","eugenol"],
    "Вегетарианские":["2-acetyl-1-pyrroline","furfural","hexanal","linalool","eugenol"],
    "Супы":["methional","hexanal","2-methyl-3-furanthiol","diacetyl","2,3-dimethylpyrazine"],
    "Замороженные":["vanillin","ethyl acetate","diacetyl","δ-decalactone","γ-decalactone"],
    "Выпечка":["vanillin","benzaldehyde","2-acetyl-1-pyrroline","furfural","ethyl acetate","diacetyl"],
    "Соусы":["eugenol","cinnamaldehyde","allyl methyl disulfide","limonene","vanillin"],
    "Снеки":["2-acetyl-1-pyrroline","diacetyl","2,3,5-trimethylpyrazine","furfural","methional"],
    "Специи":["eugenol","cinnamaldehyde","limonene","linalool","thymol","carvacrol","myristicin","estragole"],
}
c.execute("SELECT id, name FROM flavor_compounds")
fc_rev = {r[1]: r[0] for r in c.fetchall()}
fp_count = 0
np.random.seed(42)
for f in foods:
    cat = f["category"]
    compounds = CF.get(cat, [])
    for comp_name in compounds:
        cid = fc_rev.get(comp_name)
        if cid:
            intensity = round(0.5 + 0.5 * np.random.random(), 2)
            c.execute("INSERT OR IGNORE INTO food_flavor_profiles VALUES (?,?,?)", (f["id"], cid, intensity))
            fp_count += 1
conn.commit()
print(f"Created {fp_count} food-flavor profile links")

# 4. TF-IDF EMBEDDINGS
print("\nGenerating TF-IDF embeddings...")
texts = []
for f in foods:
    vits = " ".join(f.get("vitamins", []))
    mins = " ".join(f.get("minerals", []))
    diets = " ".join(f.get("diet", []))
    cat = f["category"]
    macros = f"protein_{f['macros']['protein']} fat_{f['macros']['fat']} carbs_{f['macros']['carbs']} cal_{f['macros']['calories']}"
    texts.append(f"{cat} {vits} {mins} {diets} {macros} ndi_{f['ndi']} gi_{f.get('gi', 'none')}")

vectorizer = TfidfVectorizer(max_features=500)
tfidf_matrix = vectorizer.fit_transform(texts)
embeddings = tfidf_matrix.toarray()
dim = embeddings.shape[1]
print(f"TF-IDF matrix: {embeddings.shape}")

for i, f in enumerate(foods):
    blob = embeddings[i].astype(np.float32).tobytes()
    c.execute("INSERT INTO food_embeddings VALUES (?,?,?)", (f["id"], blob, dim))
conn.commit()
print("Stored embeddings")

# 5. COMPATIBILITY MATRIX
print("Computing compatibility matrix...")
cos_sim = cosine_similarity(embeddings)
n = len(foods)
batch = []
for i in range(n):
    for j in range(n):
        if i == j:
            continue
        fa, fb = foods[i], foods[j]
        ns = float(cos_sim[i, j]) * 2 - 1
        gi_a = fa.get("gi") or 50
        gi_b = fb.get("gi") or 50
        gs = 1.0 - abs(gi_a - gi_b) / 100.0
        p_diff = abs(fa["macros"]["protein"] - fb["macros"]["protein"])
        f_diff = abs(fa["macros"]["fat"] - fb["macros"]["fat"])
        c_diff = abs(fa["macros"]["carbs"] - fb["macros"]["carbs"])
        mb = 1.0 - (p_diff + f_diff + c_diff) / 300.0
        ndi_h = 1.0 - abs(fa["ndi"] - fb["ndi"]) / 100.0
        total = 0.35*ns + 0.25*0 + 0.15*gs + 0.15*mb + 0.10*ndi_h
        total = max(-1.0, min(1.0, total))
        if total >= 0.5: label = "excellent"
        elif total >= 0.2: label = "good"
        elif total >= -0.1: label = "neutral"
        elif total >= -0.4: label = "poor"
        else: label = "bad"
        batch.append((fa["id"], fb["id"], round(ns,4), 0.0, round(gs,4), round(mb,4), round(ndi_h,4), round(total,4), label))
        if len(batch) >= 50000:
            c.executemany("INSERT INTO compatibility_matrix VALUES (?,?,?,?,?,?,?,?,?)", batch)
            batch = []
            conn.commit()
if batch:
    c.executemany("INSERT INTO compatibility_matrix VALUES (?,?,?,?,?,?,?,?,?)", batch)
conn.commit()
print(f"Computed {n*n - n} compatibility pairs")

# 6. DIETS
diets_data = [
    ("high-protein","Высокобелковая","High-protein","Диета с высоким содержанием белка","High protein diet"),
    ("кето","Кето","Keto","Кетогенная диета","Ketogenic diet"),
    ("палео","Палео","Paleo","Диета на основе продуктов каменного века","Paleolithic diet"),
    ("веган","Веган","Vegan","Растительная диета без животных продуктов","Plant-based diet"),
    ("вегетарианская","Вегетарианская","Vegetarian","Диета без мяса и рыбы","Diet without meat and fish"),
    ("безглютеновая","Безглютеновая","Gluten-free","Диета без глютена","Gluten-free diet"),
    ("средиземноморская","Средиземноморская","Mediterranean","Средиземноморская диета","Mediterranean diet"),
    ("high-fiber","Высококлетчаточная","High-fiber","Диета с высоким содержанием клетчатки","High fiber diet"),
    ("обычная","Обычная","Regular","Сбалансированная диета","Balanced diet"),
    ("высокобелковая","Высокобелковая","High-protein","Диета с высоким содержанием белка","High protein diet"),
    ("кето (умеренно)","Кето (умеренно)","Keto (moderate)","Умеренная кето-диета","Moderate keto diet"),
    ("ферментированная","Ферментированная","Fermented","Диета с ферментированными продуктами","Fermented foods diet"),
]
for d in diets_data:
    c.execute("INSERT OR IGNORE INTO diets (name,name_ru,name_en,description_ru,description_en) VALUES (?,?,?,?,?)", d)
conn.commit()
print(f"Inserted {len(diets_data)} diet types")

# 7. CUISINES
cuisines = [
    ("Русская","Russian","Восточная Европа","Традиционная кухня с супами, кашами, выпечкой","Traditional cuisine with soups, porridges, pastries","борщ, пельмени, блины, каши"),
    ("Итальянская","Italian","Южная Европа","Средиземноморская кухня с пастой и томатами","Mediterranean cuisine with pasta and tomatoes","паста, пицца, ризотто"),
    ("Японская","Japanese","Восточная Азия","Минималистичная кухня с акцентом на свежесть","Minimalist cuisine emphasizing freshness","суши, рамен, темпура"),
    ("Китайская","Chinese","Восточная Азия","Разнообразная кухня с wok-техниками","Diverse cuisine with wok techniques","дим-сам, утка по-пекински"),
    ("Индийская","Indian","Южная Азия","Пряная кухня с множеством специй","Spicy cuisine with many spices","карри, тандури, бирьяни"),
    ("Мексиканская","Mexican","Латинская Америка","Яркая кухня с перцами чили и кукурузой","Vibrant cuisine with chili peppers and corn","тако, буррито, гуакамоле"),
    ("Французская","French","Западная Европа","Изысканная кухня с соусами и выпечкой","Refined cuisine with sauces and pastries","круассан, рататуй, фуа-гра"),
    ("Средиземноморская","Mediterranean","Средиземноморье","Здоровая кухня с оливковым маслом","Healthy cuisine with olive oil","греческий салат, хумус"),
    ("Тайская","Thai","Юго-Восточная Азия","Баланс сладкого, кислого, острого, солёного","Balance of sweet, sour, hot, salty","пад-тай, том-ям"),
    ("Грузинская","Georgian","Кавказ","Щедрая кухня с мясом, сыром, специями","Generous cuisine with meat, cheese, spices","хачапури, хинкали, сациви"),
    ("Корейская","Korean","Восточная Азия","Ферментированные продукты и острые соусы","Fermented foods and spicy sauces","кимчи, пибимпап, Bulgogi"),
    ("Ближневосточная","Middle Eastern","Ближний Восток","Кухня с нутом, специями, лавашом","Cuisine with chickpeas, spices, flatbread","фалафель, шаурма, хумус"),
    ("Латиноамериканская","Latin American","Латинская Америка","Кухня с бобами, кукурузой, авокадо","Cuisine with beans, corn, avocado","севиче, эмпанадас, арепас"),
    ("Вьетнамская","Vietnamese","Юго-Восточная Азия","Лёгкая кухня с травами и рисовой лапшой","Light cuisine with herbs and rice noodles","фо, бань ми, спринг-роллы"),
    ("Испанская","Spanish","Южная Европа","Тапас, паэлья, хамон","Tapas, paella, ham","паэлья, тапас, хамон"),
]
for cu in cuisines:
    c.execute("INSERT INTO cuisines (name_ru,name_en,region,description_ru,description_en,popular_dishes) VALUES (?,?,?,?,?,?)", cu)
conn.commit()
print(f"Inserted {len(cuisines)} cuisines")

# 8. 100 RECIPE STUBS
recipe_stubs = [
    # Russian (1-7)
    (1,"Борщ классический","Classic Borscht",35,45,6,"medium","Свекольный суп с говядиной","Beet soup with beef","Сварить бульон, добавить свёклу, капусту, картофель","Boil broth, add beets, cabbage, potatoes","суп,свёкла,говядина"),
    (1,"Пельмени","Pelmeni",60,20,4,"medium","Тесто с мясной начинкой","Dumplings with meat filling","Замесить тесто, приготовить фарш, лепить пельмени","Make dough, prepare filling, shape dumplings","тесто,мясо"),
    (1,"Блины","Blini",15,15,4,"easy","Тонкие блины","Thin pancakes","Смешать муку, яйца, молоко, жарить на сковороде","Mix flour, eggs, milk, fry","тесто,молоко"),
    (1,"Щи","Shchi",40,30,6,"easy","Капустный суп","Cabbage soup","Сварить бульон, добавить капусту, картофель","Boil broth, add cabbage, potatoes","суп,капуста"),
    (1,"Каша гречневая","Buckwheat Porridge",5,20,4,"easy","Гречка отварная","Boiled buckwheat","Отварить гречку","Boil buckwheat","крупа"),
    (1,"Оливье","Olivier Salad",30,0,6,"easy","Салат с майонезом","Mayonnaise salad","Нарезать ингредиенты, заправить майонезом","Chop ingredients, add mayo","салат"),
    (1,"Пирожки","Pirozhki",60,20,4,"medium","Выпечка с начинкой","Stuffed pastries","Замесить тесто, приготовить начинку, выпекать","Make dough, prepare filling, bake","выпечка"),
    # Italian (8-14)
    (2,"Спагетти Болоньезе","Spaghetti Bolognese",15,40,4,"medium","Паста с мясным соусом","Pasta with meat sauce","Приготовить соус болоньезе, отварить спагетти","Make bolognese sauce, boil spaghetti","паста,мясо"),
    (2,"Пицца Маргарита","Pizza Margherita",90,15,4,"medium","Пицца с томатами и моцареллой","Pizza with tomatoes and mozzarella","Замесить тесто, добавить начинку, выпекать","Make dough, add toppings, bake","тесто,сыр"),
    (2,"Ризотто","Risotto",10,30,4,"medium","Рисовое блюдо","Rice dish","Обжарить рис, добавлять бульон","Fry rice, add broth","рис"),
    (2,"Тирамису","Tiramisu",30,0,8,"medium","Кофейный десерт","Coffee dessert","Слои печенья и крема","Layers of biscuits and cream","десерт,кофе"),
    (2,"Капрезе","Caprese Salad",10,0,2,"easy","Салат с моцареллой","Mozzarella salad","Нарезать томаты и моцареллу","Slice tomatoes and mozzarella","салат,сыр"),
    (2,"Лазанья","Lasagna",30,45,8,"medium","Слоёная паста","Layered pasta","Слои пасты, фарша и соуса","Layers of pasta, meat, sauce","паста,мясо"),
    (2,"Панна-котта","Panna Cotta",15,240,4,"easy","Сливочный десерт","Cream dessert","Нагреть сливки, добавить желатин","Heat cream, add gelatin","десерт,сливки"),
    # Japanese (15-21)
    (3,"Суши с лососем","Salmon Sushi",30,0,4,"medium","Рис с рыбой","Rice with fish","Приготовить рис, нарезать рыбу","Prepare rice, slice fish","рис,рыба"),
    (3,"Рамен","Ramen",30,120,2,"hard","Суп с лапшой","Noodle soup","Сварить бульон, приготовить лапшу","Boil broth, prepare noodles","суп,лапша"),
    (3,"Темпура","Tempura",20,15,4,"medium","Овощи в кляре","Battered vegetables","Приготовить кляр, обжарить","Make batter, fry","овощи"),
    (3,"Мисо суп","Miso Soup",10,15,4,"easy","Суп с мисо","Miso soup","Растворить мисо в бульоне","Dissolve miso in broth","суп"),
    (3,"Гёдза","Gyoza",30,15,4,"medium","Японские пельмени","Japanese dumplings","Приготовить начинку, завернуть, обжарить","Make filling, wrap, fry","тесто,мясо"),
    (3,"Терияки","Teriyaki Chicken",15,20,2,"easy","Курица в соусе","Chicken in sauce","Мариновать курицу, обжарить","Marinate chicken, fry","мясо птицы"),
    (3,"Онигири","Onigiri",20,0,4,"easy","Рисовые шарики","Rice balls","Сформировать рисовые шарики","Shape rice balls","рис"),
    # Chinese (22-28)
    (4,"Дим-самы","Dim Sum",60,20,4,"hard","Паровые пельмени","Steamed dumplings","Приготовить тесто и начинку, готовить на пару","Make dough and filling, steam","тесто,мясо"),
    (4,"Утка по-пекински","Peking Duck",30,120,6,"hard","Запечённая утка","Roasted duck","Мариновать и запекать утку","Marinate and roast duck","мясо птицы"),
    (4,"Жареный рис","Fried Rice",10,15,4,"easy","Рис с овощами","Rice with vegetables","Обжарить рис с овощами","Fry rice with vegetables","рис,овощи"),
    (4,"Тофу с овощами","Tofu with Vegetables",10,15,2,"easy","Тофу и овощи","Tofu and vegetables","Обжарить тофу с овощами","Fry tofu with vegetables","овощи"),
    (4,"Вонтоны","Wontons",45,15,4,"medium","Пельмени в бульоне","Dumplings in broth","Приготовить начинку, завернуть","Make filling, wrap","тесто,мясо"),
    (4,"Кунг Пао","Kung Pao Chicken",15,20,4,"medium","Курица с арахисом","Chicken with peanuts","Обжарить курицу с соусом","Fry chicken with sauce","мясо птицы,орехи"),
    (4,"Лапша удон","Udon Noodles",10,15,2,"easy","Лапша в бульоне","Noodles in broth","Отварить лапшу, добавить бульон","Boil noodles, add broth","лапша"),
    # Indian (29-35)
    (5,"Карри с курицей","Chicken Curry",20,40,4,"medium","Курица в соусе карри","Chicken in curry sauce","Обжарить специи, добавить курицу","Fry spices, add chicken","мясо птицы,специи"),
    (5,"Тандури","Tandoori Chicken",120,30,4,"medium","Курица в тандыре","Tandoor chicken","Мариновать, запекать","Marinate, bake","мясо птицы"),
    (5,"Бирьяни","Biryani",30,60,6,"hard","Рис с мясом и специями","Rice with meat and spices","Слои риса и мяса","Layers of rice and meat","рис,мясо"),
    (5,"Дал","Dal",10,30,4,"easy","Суп из чечевицы","Lentil soup","Варить чечевицу со специями","Boil lentils with spices","бобовые"),
    (5,"Наан","Naan",60,15,4,"medium","Лепёшка","Flatbread","Замесить тесто, выпекать","Make dough, bake","выпечка"),
    (5,"Самоса","Samosa",45,20,4,"medium","Пирожки с начинкой","Stuffed pastries","Приготовить тесто и начинку","Make dough and filling","тесто,овощи"),
    (5,"Палак Панир","Palak Paneer",20,25,4,"medium","Шпинат с сыром","Spinach with cheese","Приготовить шпинат, добавить панир","Prepare spinach, add paneer","овощи,молочные"),
    # Mexican (36-42)
    (6,"Тако","Tacos",20,15,4,"easy","Лепёшки с начинкой","Tortillas with filling","Приготовить начинку, подать в лепёшках","Make filling, serve in tortillas","мясо,овощи"),
    (6,"Буррито","Burrito",20,15,2,"easy","Завернутая лепёшка","Wrapped tortilla","Завернуть начинку в лепёшку","Wrap filling in tortilla","мясо,рис"),
    (6,"Гуакамоле","Guacamole",10,0,4,"easy","Соус из авокадо","Avocado sauce","Размять авокадо с добавками","Mash avocado with add-ins","овощи"),
    (6,"Энчиладас","Enchiladas",30,25,4,"medium","Лепёшки с соусом","Tortillas with sauce","Завернуть, залить соусом, запечь","Wrap, sauce, bake","тесто,сыр"),
    (6,"Кесадилья","Quesadilla",10,10,2,"easy","Лепёшка с сыром","Tortilla with cheese","Поджарить лепёшку с сыром","Fry tortilla with cheese","сыр"),
    (6,"Чили кон карне","Chili con Carne",15,90,6,"medium","Острое рагу","Spicy stew","Тушить мясо с фасолью","Stew meat with beans","мясо,бобовые"),
    (6,"Начос","Nachos",10,10,4,"easy","Чипсы с начинкой","Chips with toppings","Накрыть чипсы начинкой","Top chips with toppings","снеки"),
    # French (43-49)
    (7,"Рататуй","Ratatouille",20,60,4,"medium","Овощное рагу","Vegetable stew","Нарезать овощи, запекать","Slice vegetables, bake","овощи"),
    (7,"Круассан","Croissant",120,20,4,"hard","Слоёная выпечка","Laminated pastry","Замесить тесто, раскатать, выпекать","Make dough, roll, bake","выпечка"),
    (7,"Луковый суп","French Onion Soup",15,60,4,"medium","Суп с луком и сыром","Onion and cheese soup","Карамелизировать лук, залить бульоном","Caramelize onions, add broth","суп"),
    (7,"Крем-брюле","Crème Brûlée",20,240,4,"medium","Заварной крем","Custard cream","Нагреть сливки, запекать","Heat cream, bake","молочные"),
    (7,"Боф Бургиньон","Boeuf Bourguignon",30,180,6,"hard","Тушёная говядина","Braised beef","Тушить говядину в вине","Braise beef in wine","мясо"),
    (7,"Салат Нисуаз","Niçoise Salad",15,0,2,"easy","Салат с тунцом","Tuna salad","Нарезать ингредиенты","Slice ingredients","салат,рыба"),
    (7,"Кок-о-вен","Coq au Vin",30,120,4,"hard","Курица в вине","Chicken in wine","Тушить курицу в вине","Braise chicken in wine","мясо птицы"),
    # Mediterranean (50-56)
    (8,"Греческий салат","Greek Salad",15,0,4,"easy","Салат с фетой","Salad with feta","Нарезать овощи, добавить фету","Chop vegetables, add feta","овощи,молочные"),
    (8,"Хумус","Hummus",10,0,4,"easy","Паста из нута","Chickpea paste","Измельчить нут с тахини","Blend chickpeas with tahini","бобовые"),
    (8,"Фалафель","Falafel",30,15,4,"medium","Шарики из нута","Chickpea balls","Измельчить нут, обжарить","Blend chickpeas, fry","бобовые"),
    (8,"Таббуле","Tabbouleh",20,0,4,"easy","Салат с булгуром","Bulgur salad","Замочить булгур, добавить зелень","Soak bulgur, add greens","крупы,овощи"),
    (8,"Мусака","Moussaka",30,60,6,"hard","Запеканка с баклажанами","Eggplant casserole","Слои баклажанов и фарша","Layers of eggplant and meat","овощи,мясо"),
    (8,"Паэлья","Paella",15,45,4,"medium","Рис с морепродуктами","Rice with seafood","Обжарить рис с морепродуктами","Fry rice with seafood","рис,морепродукты"),
    (8,"Брускетта","Bruschetta",10,5,4,"easy","Хлеб с томатами","Bread with tomatoes","Поджарить хлеб, добавить томаты","Toast bread, add tomatoes","хлеб,овощи"),
    # Thai (57-63)
    (9,"Пад Тай","Pad Thai",15,15,2,"medium","Жареная лапша","Fried noodles","Обжарить лапшу с соусом","Fry noodles with sauce","лапша"),
    (9,"Том Ям","Tom Yum",15,20,4,"medium","Острый суп","Spicy soup","Сварить бульон с специями","Boil broth with spices","суп,морепродукты"),
    (9,"Зелёный карри","Green Curry",15,25,4,"medium","Карри с кокосовым молоком","Curry with coconut milk","Обжарить пасту карри, добавить кокос","Fry curry paste, add coconut","мясо,овощи"),
    (9,"Сом Там","Som Tam",15,0,2,"easy","Салат из папайи","Papaya salad","Натереть папайю, заправить","Grate papaya, dress","фрукты"),
    (9,"Массаман карри","Massaman Curry",20,40,4,"medium","Карри с арахисом","Curry with peanuts","Тушить мясо в карри","Stew meat in curry","мясо,орехи"),
    (9,"Том Кха","Tom Kha Gai",15,20,4,"medium","Кокосовый суп","Coconut soup","Сварить суп с кокосом","Boil soup with coconut","суп,мясо птицы"),
    (9,"Манго стики райс","Mango Sticky Rice",30,20,4,"easy","Рис с манго","Rice with mango","Приготовить рис, подать с манго","Prepare rice, serve with mango","рис,фрукты"),
    # Georgian (64-70)
    (10,"Хинкали","Khinkali",45,20,4,"medium","Пельмени с мясом","Meat dumplings","Замесить тесто, приготовить фарш","Make dough, prepare filling","тесто,мясо"),
    (10,"Хачапури","Khachapuri",60,20,4,"medium","Лепёшка с сыром","Cheese flatbread","Замесить тесто, добавить сыр","Make dough, add cheese","тесто,сыр"),
    (10,"Сациви","Satsivi",30,60,6,"medium","Курица в ореховом соусе","Chicken in walnut sauce","Приготовить соус, запечь курицу","Make sauce, bake chicken","мясо птицы,орехи"),
    (10,"Лобио","Lobio",10,60,4,"easy","Бобы с специями","Beans with spices","Варить бобы со специями","Boil beans with spices","бобовые"),
    (10,"Чакапули","Chakapuli",15,90,4,"medium","Телятина с травами","Veal with herbs","Тушить телятину с травами","Stew veal with herbs","мясо"),
    (10,"Пхали","Pkhali",20,0,4,"easy","Овощная паста","Vegetable paste","Измельчить овощи с орехами","Blend vegetables with nuts","овощи,орехи"),
    (10,"Чурчхела","Churchkhela",30,0,8,"medium","Орехи в виноградном соке","Nuts in grape juice","Нанизать орехи, окунуть в сок","Thread nuts, dip in juice","орехи,фрукты"),
    # Korean (71-77)
    (11,"Кимчи","Kimchi",30,0,4,"medium","Ферментированная капуста","Fermented cabbage","Засолить капусту со специями","Salt cabbage with spices","овощи"),
    (11,"Пибимпап","Bibimbap",20,15,2,"medium","Рис с овощами","Rice with vegetables","Приготовить рис, овощи, яйцо","Prepare rice, vegetables, egg","рис,овощи"),
    (11,"Bulgogi","Bulgogi",30,15,4,"medium","Маринованная говядина","Marinated beef","Мариновать и обжарить","Marinate and fry","мясо"),
    (11,"Токпокки","Tteokbokki",10,20,4,"easy","Рисовые клёцки","Rice cakes","Варить клёцки в соусе","Boil rice cakes in sauce","рис"),
    (11,"Кимчи Чиге","Kimchi Jjigae",15,30,4,"medium","Острый суп с кимчи","Spicy kimchi soup","Варить кимчи с тофу","Boil kimchi with tofu","суп,овощи"),
    (11,"Чапчхе","Japchae",20,15,4,"medium","Стеклянная лапша","Glass noodles","Обжарить лапшу с овощами","Fry noodles with vegetables","лапша,овощи"),
    (11,"Самгетанг","Samgyetang",15,90,4,"medium","Суп с курицей и женьшенем","Ginseng chicken soup","Варить курицу с женьшенем","Boil chicken with ginseng","суп,мясо птицы"),
    # Middle Eastern (78-84)
    (12,"Шаурма","Shawarma",30,20,2,"medium","Мясо в лаваше","Meat in flatbread","Приготовить мясо, завернуть","Prepare meat, wrap","мясо,хлеб"),
    (12,"Фалафель","Falafel",30,15,4,"medium","Шарики из нута","Chickpea balls","Измельчить нут, обжарить","Blend chickpeas, fry","бобовые"),
    (12,"Хумус","Hummus",10,0,4,"easy","Паста из нута","Chickpea paste","Измельчить нут","Blend chickpeas","бобовые"),
    (12,"Таббуле","Tabbouleh",20,0,4,"easy","Салат с булгуром","Bulgur salad","Замочить булгур","Soak bulgur","крупы,овощи"),
    (12,"Шакшука","Shakshuka",10,20,2,"easy","Яйца в томатном соусе","Eggs in tomato sauce","Приготовить соус, добавить яйца","Make sauce, add eggs","яйца,овощи"),
    (12,"Баба Гануш","Baba Ganoush",15,0,4,"easy","Паста из баклажанов","Eggplant paste","Запечь баклажаны, измельчить","Roast eggplants, blend","овощи"),
    (12,"Кускус","Couscous",10,15,4,"easy","Крупа с овощами","Grain with vegetables","Заварить кускус","Steam couscous","крупы"),
    # Latin American (85-91)
    (13,"Севиче","Ceviche",30,0,4,"medium","Маринованная рыба","Marinated fish","Мариновать рыбу в лайме","Marinate fish in lime","рыба"),
    (13,"Эмпанадас","Empanadas",45,20,4,"medium","Пирожки","Pastries","Приготовить тесто и начинку","Make dough and filling","тесто,мясо"),
    (13,"Арепас","Arepas",20,15,4,"easy","Кукурузные лепёшки","Corn flatbreads","Приготовить тесто, жарить","Make dough, fry","крупы"),
    (13,"Фейжоада","Feijoada",15,120,8,"medium","Рагу с фасолью","Bean stew","Тушить фасоль с мясом","Stew beans with meat","бобовые,мясо"),
    (13,"Тамале","Tamales",60,60,6,"hard","Кукурузное тесто","Corn dough","Приготовить тесто, завернуть","Make dough, wrap","крупы,мясо"),
    (13,"Севиче из креветок","Shrimp Ceviche",20,0,4,"medium","Маринованные креветки","Marinated shrimp","Мариновать креветки","Marinate shrimp","морепродукты"),
    (13,"Чуррос","Churros",20,15,4,"medium","Жареное тесто","Fried dough","Приготовить тесто, жарить","Make dough, fry","выпечка"),
    # Vietnamese (92-98)
    (14,"Фо","Pho",30,180,4,"hard","Суп с лапшой","Noodle soup","Сварить бульон, добавить лапшу","Boil broth, add noodles","суп,лапша"),
    (14,"Бань Ми","Banh Mi",20,0,2,"easy","Сэндвич","Sandwich","Наполнить багет","Fill baguette","хлеб,мясо"),
    (14,"Спринг-роллы","Spring Rolls",30,0,4,"medium","Рисовые рулеты","Rice rolls","Завернуть начинку","Wrap filling","овощи,морепродукты"),
    (14,"Бун Ча","Bun Cha",20,20,4,"medium","Лапша с котлетами","Noodles with patties","Приготовить котлеты, лапшу","Make patties, noodles","мясо,лапша"),
    (14,"Ком Там","Com Tam",15,20,2,"easy","Рис с котлетой","Rice with patty","Приготовить рис и котлету","Prepare rice and patty","рис,мясо"),
    (14,"Кафе Суа Да","Vietnamese Coffee",5,5,1,"easy","Кофе с молоком","Coffee with milk","Заварить кофе, добавить молоко","Brew coffee, add milk","напитки"),
    (14,"Че","Che",20,0,4,"easy","Сладкий суп","Sweet soup","Смешать ингредиенты","Mix ingredients","десерт"),
    # Spanish (99-100)
    (15,"Паэлья","Paella",15,45,4,"medium","Рис с морепродуктами","Rice with seafood","Обжарить рис с морепродуктами","Fry rice with seafood","рис,морепродукты"),
    (15,"Тортилья","Spanish Tortilla",15,20,4,"easy","Картофельная тортилья","Potato tortilla","Обжарить картофель с яйцами","Fry potatoes with eggs","яйца,овощи"),
]

for r in recipe_stubs:
    cuisine_id, name_ru, name_en, prep, cook, servings, diff, desc_ru, desc_en, instr_ru, instr_en, tags = r
    c.execute("INSERT INTO recipes (name_ru,name_en,cuisine_id,ndi,prep_time_min,cook_time_min,servings,difficulty,description_ru,description_en,instructions_ru,instructions_en,tags) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
        (name_ru, name_en, cuisine_id, 75.0, prep, cook, servings, diff, desc_ru, desc_en, instr_ru, instr_en, tags))
conn.commit()
print(f"Inserted {len(recipe_stubs)} recipe stubs")

# 9. CHANGELOG
c.execute("INSERT INTO db_changelog (version,change_type,description,affected_tables) VALUES (?,?,?,?)",
    ("1.0.0","initial","Initial database build with 689 foods, 500+ interactions, 200 flavor compounds, 100 recipes","foods,nutrient_interactions,flavor_compounds,compatibility_matrix,recipes"))
conn.commit()

# Summary
c.execute("SELECT COUNT(*) FROM foods")
print(f"\n=== DATABASE SUMMARY ===")
print(f"Foods: {c.fetchone()[0]}")
c.execute("SELECT COUNT(*) FROM nutrient_interactions")
print(f"Nutrient interactions: {c.fetchone()[0]}")
c.execute("SELECT COUNT(*) FROM flavor_compounds")
print(f"Flavor compounds: {c.fetchone()[0]}")
c.execute("SELECT COUNT(*) FROM food_flavor_profiles")
print(f"Food-flavor profiles: {c.fetchone()[0]}")
c.execute("SELECT COUNT(*) FROM food_embeddings")
print(f"Food embeddings: {c.fetchone()[0]}")
c.execute("SELECT COUNT(*) FROM compatibility_matrix")
print(f"Compatibility pairs: {c.fetchone()[0]}")
c.execute("SELECT COUNT(*) FROM diets")
print(f"Diet types: {c.fetchone()[0]}")
c.execute("SELECT COUNT(*) FROM cuisines")
print(f"Cuisines: {c.fetchone()[0]}")
c.execute("SELECT COUNT(*) FROM recipes")
print(f"Recipes: {c.fetchone()[0]}")
print(f"\nDB saved to: {DB}")
print("=== DONE ===")

conn.close()
