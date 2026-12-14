"""Собирает catalog-data.js из tools/catalog_source.json (20 оконных ручек с tbm.ru, раздел «Ручки оконные»,
собрано 14.12.2026). Фото уже лежат в img/catalog/p/hNN-K.webp (до 5 на товар, gif отброшены).
Запуск: python3 tools/make_catalog.py (из корня прототипа)."""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = json.load(open(os.path.join(ROOT, 'tools', 'catalog_source.json'), encoding='utf-8'))

# порядок «по популярности»: номера из исходного файла (с 1)
ORDER = [9, 15, 1, 12, 10, 2, 8, 5, 11, 14, 19, 4, 6, 7, 17, 16, 20, 18, 13, 3]
HEX = {'Белый': '#FFFFFF', 'Антрацит': '#3B4044', 'Бронза': '#8C6A43', 'RAL8017': '#45322E', 'Неокрашенный': '#C9C9C4',
       'Серебристый': '#C4C8CC', 'Коричневый': '#5A3A29', 'Бронза неполированная': '#9A7A4F', 'Бронза средняя': '#7D5B3A',
       'Титан-серебро': '#A9ACAE', 'Латунь полированная': '#C9A34E', 'Коричневый темный': '#3E2A20', 'Бронза темная': '#4E3A28',
       'Черный': '#151515'}
COLOR_NAME = {'RAL8017': 'Коричневый RAL 8017', 'Коричневый темный': 'Тёмно-коричневый', 'Бронза темная': 'Тёмная бронза',
              'Черный': 'Чёрный'}
SKIP = {'Артикул', 'Норма отпуска', 'Цвет', 'Наименование товара', 'Изготовитель', 'Тип фурнитуры', 'Торговая марка',
        'Страна производства', 'Страна происхождения', 'Норма упаковки', 'Вес, кг'}
UNIT = {'шт': 'шт', 'компл': 'компл', 'пар': 'пару'}

def deg(v): return v + '°' if re.fullmatch(r'\d+', v) else v

out = []
for n in ORDER:
    p = src[n - 1]
    sp = {s['name']: s['value'] for s in p['specs']}
    name = p['name'].replace(',белая', ', белая')
    low = name.lower()
    lock = sp.get('Функция запирания') or ('С ключом' if 'ключ' in low else 'С кнопкой' if 'кнопк' in low else '')
    if 'блок' in low and not lock: lock = 'С блокиратором'
    tags = [p['brand'].lower()]
    if 'с ключ' in (lock + ' ' + low).lower(): tags.append('key')
    if 'кнопк' in (lock + low).lower() or 'блок' in low: tags.append('button')
    if re.search(r'psk|patio|сдвижн|параллельн', low): tags.append('sliding')
    if p['stock']['available']: tags.append('stock')
    card = []
    if 'Угол фиксации' in sp: card.append('Угол фиксации ' + deg(sp['Угол фиксации']))
    if lock: card.append('Запирание: ' + lock.lower())
    if 'Длина штифта, мм' in sp: card.append('Штифт ' + sp['Длина штифта, мм'].lower() + ' мм')
    if 'Форма розетки' in sp: card.append('Розетка: ' + sp['Форма розетки'].lower())
    if 'Материал окна' in sp: card.append('Окно: ' + sp['Материал окна'].lower())
    card.append('Цвет: ' + COLOR_NAME.get(p['color'], p['color']).lower())
    rows = [['Торговая марка', p['brand']]]
    if p.get('country'): rows.append(['Страна', p['country']])
    rows.append(['Норма упаковки', str(p['pack'])])
    if 'Вес, кг' in sp: rows.append(['Вес, кг', sp['Вес, кг']])
    rows += [[k, deg(v) if k == 'Угол фиксации' else v] for k, v in sp.items() if k not in SKIP]
    imgs = [u for u in p['images'] if not u.lower().endswith('.gif')][:5]
    desc = re.sub(r'\s+', ' ', (p.get('description') or '')).strip()
    out.append({
        'id': n, 'art': p['article']['tbm'], 'brand': p['brand'], 'name': name, 'price': p['price'],
        'unit': UNIT.get(p['unit'], p['unit']), 'pack': p['pack'],
        'stock': p['stock']['quantity'] if p['stock']['available'] else 0,
        'color': COLOR_NAME.get(p['color'], p['color']), 'hex': HEX.get(p['color'], '#C9C9C4'),
        'lock': lock, 'tags': tags, 'card': card[:3], 'specs': rows, 'desc': desc,
        'docs': [d.strip().replace('  ', ' ') for d in p['docs'] if re.search(r'сертиф|гарант|инструкц|листовк', d, re.I) and not d.lower().endswith('.pdf')][:4],
        'imgs': len(imgs), 'url': p['url'],
    })

js = ('// Сгенерировано tools/make_catalog.py из данных tbm.ru (раздел «Ручки оконные», 14.12.2026). Руками не править.\n'
      'window.CATALOG_HANDLES = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
open(os.path.join(ROOT, 'catalog-data.js'), 'w', encoding='utf-8').write(js)
print(len(out), 'товаров')
