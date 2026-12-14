// ТБМ Онлайн — каталог: разделы → подразделы → «Ручки оконные» → карточка товара, шторка «Добавить в заявку».
// Макеты: Figma «ТБМ Концепт», секция «Каталог» (771:9516). Данные — catalog-data.js (20 реальных товаров с tbm.ru).
// Зависит от app.js и search.js (window.TBM).
(() => {
  const T = window.TBM, { device, toast, desktop, standalone } = T;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cat = $('#catalog'), main = $('#main');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OUT = 'cubic-bezier(.32,.72,0,1)';            // = --ease
  const T_SCREEN = 500, T_SLOW = 420, T_BASE = 260, T_FAST = 160; // = --t-* в style.css
  const kscale = () => desktop() ? (parseFloat(getComputedStyle(device).getPropertyValue('--fit')) || 1) : 1;

  // ---------- данные ----------
  const H = window.CATALOG_HANDLES || [];
  const byId = id => H.find(p => p.id === id);
  const pad2 = n => String(n).padStart(2, '0');
  const img = (p, k = 1) => `img/catalog/p/h${pad2(p.id)}-${k}.webp`;
  const rub = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = n => rub.format(n).replace(/\s/g, ' ') + ' ₽';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; };

  // 27 категорий (891:19960) и 24 подкатегории «Фурнитура для окон» (853:18737): [название, спрайт, [left, top, width, height], box?]
  const ROOT = [
    ['Распродажа', 0, ['-31.08%', '-3.38%', '291.89%', '518.92%']],
    ['Фурнитура для окон', 0, ['-168.12%', '-2.35%', '289.93%', '515.44%']],
    ['Мебельные комплектующие', 1, ['-158.67%', '-1.33%', '288%', '512%']],
    ['Алюминиевые системы ALUMARK', 1, ['-32.99%', '-103.74%', '293.88%', '522.45%'], 'c'],
    ['Фурнитура для дверей', 0, ['-18.39%', '-123.44%', '248.28%', '600%'], [4, 9.29, 40, 29.425]],
    ['Автоматика', 1, ['-34.14%', '-3.1%', '297.93%', '529.66%']],
    ['Водоотводные профили', 0, ['-138.51%', '-107.04%', '248.28%', '540.85%'], [4, 7.68, 40, 32.644]],
    ['Дерево-алюминиевая система', 0, ['-20.97%', '-188.71%', '278.71%', '495.48%']],
    ['Бытовая техника', 0, ['-160.39%', '-190.91%', '280.52%', '498.7%']],
    ['Комплектующие для\u00a0москитных\u00a0сеток', 0, ['-20.59%', '-290.52%', '282.35%', '501.96%']],
    ['Комплектующие для\u00a0раздвижных\u00a0конструкций', 0, ['-158.97%', '-282.05%', '276.92%', '492.31%']],
    ['Клей', 1, ['-164.38%', '-104.79%', '295.89%', '526.03%'], 'c'],
    ['Крепёж', 0, ['-15.87%', '-354.19%', '258.68%', '459.88%']],
    ['Лаки, краски', 1, ['-25.66%', '-193.42%', '284.21%', '505.26%'], 'c'],
    ['Монтажные материалы', 1, ['-162.26%', '-385.48%', '278.71%', '495.48%'], 'c'],
    ['Оборудование, инструмент', 0, ['-149.37%', '-370.63%', '270%', '480%']],
    ['Отделочные материалы', 2, ['-23.51%', '0.33%', '286.09%', '508.61%']],
    ['Откосы и\u00a0сэндвич-панели', 2, ['-135.06%', '-5.71%', '248.28%', '548.57%'], [4, 7.91, 40, 32.184]],
    ['Подоконники, наружные отливы', 2, ['-6.38%', '-121.87%', '229.79%', '600%'], [4, 10.38, 40, 27.234]],
    ['Приточные клапаны и\u00a0проветриватели', 2, ['-121.05%', '-128.57%', '227.37%', '609.52%'], [4, 10.74, 40, 26.526]],
    ['Комплектующие для\u00a0строительных алюминиевых систем', 2, ['-28.47%', '-199.31%', '300%', '533.33%']],
    ['Профили и\u00a0комплектующие для\u00a0балконного остекления', 2, ['-126.92%', '-178.39%', '237.36%', '495.48%'], [4, 6.97, 40, 34.066]],
    ['Система СТАРТ для\u00a0деревянных\u00a0окон', 2, ['-19.87%', '-272.44%', '276.92%', '492.31%']],
    ['Стеклопакетные комплектующие', 3, ['-21.9%', '-391.18%', '282.35%', '501.96%'], 'c'],
    ['Уплотнители для\u00a0окон и\u00a0дверей', 2, ['-139.94%', '-308.16%', '255.62%', '544.68%'], [4, 7.31, 40, 33.373]],
    ['ПВХ профили и\u00a0дополнительные\u00a0элементы', 2, ['-17.46%', '-340.53%', '255.62%', '454.44%']],
    ['Каталоги и\u00a0листовки', 2, ['-108.71%', '-327.71%', '214.93%', '438.86%'], [4, 6.59, 40, 34.826]],
  ];
  const SUB = [
    ['Все товары раздела', 1, ['-183.93%', '-270.83%', '285.71%', '380.95%']],
    ['Фурнитура оконная INTERNIKA', 0, ['-1.28%', '-1.28%', '307.69%', '410.26%']],
    ['Фурнитура оконная ELEMENTIS', 0, ['-108.39%', '-4.36%', '322.15%', '429.53%']],
    ['Гарнитуры для\u00a0балконной двери', 0, ['-206.41%', '-1.28%', '307.69%', '410.26%']],
    ['Замки детские для\u00a0окон', 0, ['-15.44%', '-122.79%', '352.94%', '470.59%']],
    ['Запоры (приводы) для\u00a0окон и\u00a0балконных дверей', 0, ['-102.87%', '-112.16%', '305.73%', '432.43%'], [4, 5.15, 40, 37.707]],
    ['Инструмент для\u00a0оконной\u00a0фурнитуры', 0, ['-216.89%', '-106.95%', '317.88%', '423.84%']],
    ['Комплекты фурнитуры для\u00a0окон', 0, ['-1.92%', '-208.94%', '307.69%', '423.84%'], [4, 4.64, 40, 38.718]],
    ['Накладки декоративные для\u00a0оконной фурнитуры', 0, ['-126.64%', '-238.32%', '350.36%', '467.15%']],
    ['Ножницы оконной фурнитуры', 0, ['-204.14%', '-199.04%', '305.73%', '407.64%']],
    ['Оборудование для\u00a0обработки алюминиевого профиля под\u00a0установку оконной фурнитуры', 0, ['1.2%', '-292.5%', '289.16%', '400%'], [4, 4.72, 40, 38.554]],
    ['Переключатели угловые фурнитуры для\u00a0окон', 0, ['-110.53%', '-313.82%', '315.79%', '421.05%']],
    ['Петли фурнитуры для\u00a0окон', 0, ['-225.17%', '-324.48%', '331.03%', '441.38%']],
    ['Планки ответные фурнитуры\u00a0для\u00a0окон', 1, ['-10.28%', '-8.16%', '340.43%', '453.9%']],
    ['Прижимы средние фурнитуры\u00a0для\u00a0окон', 1, ['-143.55%', '-12.1%', '387.1%', '516.13%']],
    ['Ручки оконные', 1, ['-204.49%', '-1.28%', '307.69%', '410.26%']],
    ['Соединители фурнитуры для\u00a0окон', 1, ['-4.17%', '-111.11%', '333.33%', '444.44%']],
    ['Средние запоры фурнитуры\u00a0для\u00a0окон', 1, ['-118.53%', '-122.52%', '335.66%', '488.55%'], [4, 5.68, 40, 36.643]],
    ['Тяги соединительные фурнитуры\u00a0для\u00a0окон', 1, ['-220.75%', '-140.91%', '326.53%', '528.93%'], [4, 7.54, 40, 32.925]],
    ['Шаблоны для\u00a0оконной\u00a0фурнитуры', 1, ['-3.25%', '-200.65%', '311.69%', '415.58%']],
    ['Шпингалеты фурнитуры для\u00a0окон', 1, ['-97.24%', '-181.29%', '294.48%', '392.64%']],
    ['Дополнительные элементы фурнитуры для\u00a0окон', 1, ['-238.41%', '-226.09%', '347.83%', '463.77%']],
    ['Элементы приемные / планки для\u00a0оконных ручек', 1, ['-6.74%', '-334.4%', '340.43%', '453.9%']],
    ['Блокираторы для\u00a0окон', 1, ['-111.33%', '-311.33%', '320%', '426.67%']],
  ];
  const FILTERS = [
    { k: 'roto', t: 'Ручки ROTO' }, { k: 'hoppe', t: 'Ручки HOPPE' }, { k: 'internika', t: 'Internika' },
    { k: 'key', t: 'С ключом' }, { k: 'button', t: 'С кнопкой' }, { k: 'sliding', t: 'Для раздвижных' }, { k: 'stock', t: 'В наличии' },
  ];
  // ---------- шаблоны ----------
  const CHECK = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 4.5"/></svg>';
  const OK16 = '<svg class="bp-ok" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 4.5"/></svg>';
  const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const inCart = new Set(), inReq = new Set();
  const stockHtml = (p, big) => p.stock
    ? `<img src="img/ic/check.svg" alt="" width="16" height="16"> ${big ? rub.format(p.stock).replace(/,00$/, '').replace(/\s/g, ' ') + ' шт. в наличии' : p.stock.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' шт'}`
    : `<img src="img/search/clock.svg" alt="" width="16" height="16"> ${big ? 'Под заказ — срок уточнит менеджер' : 'Под заказ'}`;
  const cartBtn = p => `<button type="button" class="btn-cart press${inCart.has(p.id) ? ' added' : ''}" data-cart data-pid="${p.id}" aria-label="В корзину"><span class="bc-a">В корзину</span><span class="bc-b">${CHECK}В корзине</span></button>`;
  const reqBtn = p => `<button type="button" class="btn-plus press${inReq.has(p.id) ? ' done' : ''}" data-req data-pid="${p.id}" aria-label="В заявку"><img class="bp-plus" src="img/ic/plus-white.svg" alt="" width="16" height="16">${OK16}</button>`;

  function card(p) {
    const n = p.imgs;
    const slides = Array.from({ length: n }, (_, i) => `<img src="${img(p, i + 1)}" alt="" draggable="false"${i ? ' loading="lazy"' : ''}>`).join('');
    const dots = n > 1 ? `<div class="sc-dots">${Array.from({ length: Math.min(n, 5) }, (_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : '';
    const specs = [...p.card, 'Арт. ' + p.art].map(s => `<li>${esc(s)}</li>`).join('');
    const e = el(`<div class="ri" data-id="${p.id}"><article class="scard cat-card">
      <div class="sc-photo" data-open="${p.id}"><div class="sc-slides">${slides}</div></div>${dots}
      <div class="sc-info" data-open="${p.id}">
        <p class="sc-name">${esc(p.name)}</p>
        <p class="stock${p.stock ? '' : ' no'}">${stockHtml(p)}</p>
        <ul class="specs">${specs}</ul>
      </div>
      <div class="sc-price"><span>за ${p.unit}</span><b>${money(p.price)}</b></div>
      <div class="sc-actions">${cartBtn(p)}${reqBtn(p)}</div>
    </article></div>`);
    bindCarousel($('.sc-slides', e), $$('.sc-dots i', e));
    return e;
  }

  // карусель фото: точки, свайп, перетаскивание мышью (общая для карточки и галереи товара)
  function bindCarousel(sl, dots) {
    if (!sl) return;
    const idx = () => Math.round(sl.scrollLeft / sl.clientWidth);
    if (dots.length) {
      sl.addEventListener('scroll', () => { const i = idx(); dots.forEach((d, n) => d.classList.toggle('on', n === i)); }, { passive: true });
      dots.forEach((d, n) => d.addEventListener('click', e => { e.stopPropagation(); sl.scrollTo({ left: n * sl.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); }));
    }
    let x0 = 0, s0 = 0, down = false, moved = false;
    sl.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = sl.scrollLeft; });
    addEventListener('pointermove', e => {
      if (!down) return; const dx = e.clientX - x0;
      if (Math.abs(dx) > 4) { moved = true; sl.classList.add('drag'); sl.scrollLeft = s0 - dx / kscale(); }
    });
    addEventListener('pointerup', () => {
      if (!down) return; down = false; sl.classList.remove('drag');
      if (moved) sl.scrollTo({ left: Math.max(0, Math.min(sl.children.length - 1, Math.round((sl.scrollLeft + (s0 > sl.scrollLeft ? -40 : 40)) / sl.clientWidth))) * sl.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
    });
    sl.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  }

  // появление со ступенькой (как в поиске)
  function stagger(nodes, base = 0) {
    nodes.forEach((n, i) => {
      n.style.setProperty('--i', i + base);
      n.classList.remove('enter'); void n.offsetWidth; n.classList.add('enter');
      n.addEventListener('animationend', () => n.classList.remove('enter'), { once: true });
    });
  }

  // ---------- стопка страниц ----------
  const stack = [$('#pg-root')];
  let pushed = 0, busy = false, popT;
  const top = () => stack[stack.length - 1];
  function layoutStack() {
    stack.forEach((p, i) => { p.dataset.pos = i === stack.length - 1 ? 'cur' : i === stack.length - 2 ? 'under' : 'buried'; });
    cat.dataset.top = top().dataset.page;
  }
  function push(pg) {
    if (busy) return;
    clearTimeout(popT); cat.classList.remove('popping');
    if (pg.parentNode !== cat) cat.insertBefore(pg, $('#ctabbar'));
    pg.dataset.pos = 'next'; void pg.offsetWidth;
    stack.push(pg); layoutStack();
    busy = true; setTimeout(() => { busy = false; }, reduce ? 0 : T_SCREEN - 120);
    if (!standalone) { history.pushState({ cat: stack.length }, ''); pushed++; }
  }
  function pop(n = 1) {
    if (stack.length < 2) return;
    n = Math.min(n, stack.length - 1);
    const gone = stack.splice(stack.length - n, n), leaving = gone[gone.length - 1];
    cat.classList.add('popping');
    // промежуточные страницы (при «назад» в корень) уходят без анимации
    gone.slice(0, -1).forEach(p => { p.style.transition = 'none'; p.dataset.pos = 'next'; void p.offsetWidth; p.style.transition = ''; });
    leaving.dataset.pos = 'next';
    layoutStack();
    sortMenuClose();
    clearTimeout(popT);
    popT = setTimeout(() => { cat.classList.remove('popping'); gone.forEach(p => { if (p.classList.contains('pp')) p.remove(); }); }, reduce ? 0 : T_SLOW + 40);
  }
  // «назад» из интерфейса: через историю браузера, чтобы системный жест «назад» вёл себя так же
  function back() {
    if (stack.length < 2) return;
    if (pushed > 0) history.back(); else pop();
  }
  function eatHistory(n) {
    n = Math.min(n, pushed); if (n <= 0) return;
    pushed -= n; T.eatPop = true; history.go(-n);
  }
  addEventListener('popstate', event => {
    // Выход из стопки не должен закрывать экран, на который перешли.
    if (T.eatPop) {
      event.stopImmediatePropagation();
      T.eatPop = false;
      document.dispatchEvent(new Event('tbm:history-ready'));
      return;
    }
    if (device.dataset.screen !== 'catalog') return;
    if (!$('#reqSheet').hidden) { closeSheet(); }
    if (stack.length > 1 && pushed > 0) { pushed--; pop(); }
  });

  // свайп от левого края — назад, страница идёт за пальцем
  (() => {
    let g = null;
    cat.addEventListener('pointerdown', e => {
      if (stack.length < 2 || busy || !$('#reqSheet').hidden) return;
      const d = device.getBoundingClientRect(), x = (e.clientX - d.left) / kscale();
      if (x > 24) return;
      g = { x0: e.clientX, y0: e.clientY, t0: performance.now(), on: false, dx: 0, id: e.pointerId };
    });
    addEventListener('pointermove', e => {
      if (!g || e.pointerId !== g.id) return;
      const dx = (e.clientX - g.x0) / kscale(), dy = (e.clientY - g.y0) / kscale();
      if (!g.on) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { g = null; return; }
        if (dx < 8) return;
        g.on = true; cat.classList.add('dragging');
      }
      g.dx = Math.max(0, dx);
      const W = cat.clientWidth, a = top(), b = stack[stack.length - 2];
      a.style.transform = `translateX(${g.dx}px)`;
      b.style.transform = `translateX(${-0.3 * W * (1 - g.dx / W)}px)`;
      e.preventDefault();
    }, { passive: false });
    const end = () => {
      if (!g) return;
      const was = g; g = null;
      if (!was.on) return;
      const W = cat.clientWidth, v = was.dx / Math.max(1, performance.now() - was.t0);
      const a = top(), b = stack[stack.length - 2];
      cat.classList.remove('dragging');
      a.style.transform = ''; b.style.transform = '';
      if (was.dx > W * 0.35 || v > 0.5) { pop(); if (pushed > 0) eatHistory(1); }
    };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
  })();

  // ---------- переключение вкладок ----------
  const tabs = { main, catalog: cat, orders: $('#orders'), invoices: $('#invoices'), goods: $('#goods') };
  function switchTo(name) {
    const searchPop = device.dataset.screen === 'search' && T.closeSearchNow();
    const from = device.dataset.screen;
    if (!tabs[from] || !tabs[name]) return;
    if (from === name) {
      if (searchPop) { T.eatPop = true; history.back(); return; }
      if (name === 'catalog' && stack.length > 1) { eatHistory(pushed); pop(stack.length - 1); }
      else $('.pg-scroll, .scroll', tabs[name]).scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    // Закрываем историю поиска и каталога одним переходом.
    if (searchPop) pushed++;
    if (pushed) eatHistory(name === 'catalog' ? Number(searchPop) : pushed);
    clearTimeout(switchTo.t);
    for (const [key, screen] of Object.entries(tabs)) {
      screen.classList.remove('tabin');
      screen.classList.toggle('on', key === name || key === from);
      screen.inert = key !== name;
    }
    device.dataset.screen = name;
    T.orders?.onTab(name);
    const incoming = tabs[name];
    void incoming.offsetWidth;
    incoming.classList.add('tabin');
    switchTo.t = setTimeout(() => {
      tabs[from].classList.remove('on');
      incoming.classList.remove('tabin');
    }, reduce ? 0 : T_BASE + 20);
  }
  T.switchTo = switchTo;
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tab]'); if (!t) return;
    switchTo(t.dataset.tab);
  });
  document.addEventListener('tbm:home', () => {
    clearTimeout(switchTo.t);
    Object.values(tabs).forEach(screen => { screen.classList.remove('on', 'tabin'); screen.inert = false; });
    pushed = 0; closeSheet(true);
    while (stack.length > 1) { const p = stack.pop(); p.dataset.pos = 'next'; if (p.classList.contains('pp')) p.remove(); }
    layoutStack();
  });

  // ---------- 5.1 / 5.1b / 5.2 списки разделов и калькуляторы ----------
  function row([t, s, [l, top, w, h], box], prefix) {
    const cls = box === 'c' ? 'crow-box c' : 'crow-box';
    const bStyle = Array.isArray(box) ? ` style="left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px"` : '';
    const iStyle = `left:${l};top:${top};width:${w};height:${h}`;
    return `<li><button type="button" class="crow" data-row="${esc(t)}"><span class="crow-ic"><span class="${cls}"${bStyle}><img src="img/catalog/${prefix}-${s}.png" alt="" style="${iStyle}"></span></span><span class="crow-t">${esc(t)}</span><img class="crow-chev" src="img/catalog/chev.svg" alt="" width="20" height="20"></button></li>`;
  }
  $('#rootRows').innerHTML = ROOT.map(r => row(r, 'cat-sprite')).join('');
  $('#subRows').innerHTML = SUB.map(r => row(r, 'sub-sprite')).join('');
  $('#openCalc').addEventListener('click', () => { $('.pg-scroll', $('#pg-calc')).scrollTop = 0; push($('#pg-calc')); });
  $('#rootRows').addEventListener('click', e => {
    if (!e.target.closest('.crow')) return;
    $('.pg-scroll', $('#pg-sub')).scrollTop = 0;
    push($('#pg-sub'));
  });
  $('#subRows').addEventListener('click', e => {
    if (!e.target.closest('.crow')) return;
    renderList(true);
    $('#listScroll').scrollTop = 0;
    push($('#pg-list'));
  });
  cat.addEventListener('click', e => {
    if (e.target.closest('[data-back]')) { back(); return; }
    const s = e.target.closest('[data-open-search]');
    if (s && T.openSearch) { T.openSearch(s); return; }
    const o = e.target.closest('[data-open]');
    if (o) { const p = byId(+o.dataset.open); if (p) push(makeProduct(p)); return; }
    const r = e.target.closest('[data-req]');
    if (r) { const p = byId(+r.dataset.pid); if (p) openSheet(p); }
  });
  // «В корзину»: app.js красит нажатую кнопку; здесь — все кнопки этого же товара на других страницах
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cart][data-pid]'); if (!b) return;
    const id = +b.dataset.pid; inCart.add(id);
    $$(`[data-cart][data-pid="${id}"]`).forEach(x => x.classList.add('added'));
  });

  // ---------- 5.3 категория ----------
  const L = { filter: null, sort: 'pop', built: false };
  const listBox = $('#cList'), listScroll = $('#listScroll'), cbar = $('#cbar'), chero = $('#chero'), ill = $('#cheroIll');
  const visible = () => {
    let a = H.filter(p => !L.filter || p.tags.includes(L.filter));
    if (L.sort === 'asc') a = [...a].sort((x, y) => x.price - y.price);
    if (L.sort === 'desc') a = [...a].sort((x, y) => y.price - x.price);
    return a;
  };
  $('#fchips').innerHTML = FILTERS.map(f => `<button type="button" class="fchip" data-f="${f.k}">${esc(f.t)}</button>`).join('');
  function renderList(first) {
    if (first) {
      if (L.built) return;
      L.built = true; listBox.innerHTML = '';
      visible().forEach(p => listBox.appendChild(card(p)));
      return;
    }
    // смена фильтра: лишние карточки гаснут, оставшиеся переезжают на новые места (FLIP), новые проявляются
    const want = visible(), ids = new Set(want.map(p => p.id));
    const cur = $$('.ri', listBox).filter(c => !c.classList.contains('out'));
    const leaving = cur.filter(c => !ids.has(+c.dataset.id));
    leaving.forEach(c => c.classList.add('out'));
    clearTimeout(renderList.t);
    renderList.t = setTimeout(() => {
      const k = kscale();
      const first = new Map($$('.ri', listBox).map(c => [c, c.getBoundingClientRect().top]));
      leaving.forEach(c => c.remove());
      const keep = new Map($$('.ri', listBox).map(c => [+c.dataset.id, c]));
      const fresh = [];
      want.forEach(p => { let c = keep.get(p.id); if (!c) { c = card(p); fresh.push(c); } listBox.appendChild(c); });
      $$('.cempty', listBox).forEach(x => x.remove());
      if (!want.length) listBox.appendChild(el('<p class="cempty">В этой подборке пока нет товаров</p>'));
      keep.forEach(c => {
        const dy = (first.get(c) - c.getBoundingClientRect().top) / k;
        if (dy && !reduce) c.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: T_SCREEN, easing: OUT });
      });
      stagger(fresh);
    }, leaving.length && !reduce ? T_FAST : 0);
  }
  $('#fchips').addEventListener('click', e => {
    const b = e.target.closest('.fchip'); if (!b) return;
    L.filter = L.filter === b.dataset.f ? null : b.dataset.f;
    $$('.fchip').forEach(c => c.classList.toggle('active', c.dataset.f === L.filter));
    const box = $('#fchips'), l = b.offsetLeft - 24, r = b.offsetLeft + b.offsetWidth + 24 - box.clientWidth;
    if (l < box.scrollLeft) box.scrollTo({ left: l, behavior: 'smooth' }); else if (r > box.scrollLeft) box.scrollTo({ left: r, behavior: 'smooth' });
    renderList(false);
  });

  // сортировка — то же меню, что в поиске
  const sortMenu = $('#cSortMenu'), sortBtn = $('#cSortBtn');
  const SORT_NAMES = { pop: 'По популярности', asc: 'Сначала дешевле', desc: 'Сначала дороже' };
  function sortMenuClose() { toggleMenu(false); }
  function toggleMenu(open) {
    const isOpen = !sortMenu.hidden && !sortMenu.classList.contains('closing');
    if (open === undefined) open = !isOpen;
    if (open === isOpen) return;
    sortBtn.setAttribute('aria-expanded', open);
    clearTimeout(toggleMenu.t);
    if (open) { sortMenu.classList.remove('closing'); sortMenu.hidden = false; }
    else { sortMenu.classList.add('closing'); toggleMenu.t = setTimeout(() => { sortMenu.hidden = true; sortMenu.classList.remove('closing'); }, 170); }
  }
  sortBtn.addEventListener('click', () => toggleMenu());
  sortMenu.addEventListener('click', e => {
    const b = e.target.closest('[data-sort]'); if (!b) return;
    L.sort = b.dataset.sort; toggleMenu(false);
    $$('[data-sort]', sortMenu).forEach(x => x.setAttribute('aria-checked', x.dataset.sort === L.sort));
    const lab = $('#cSortLabel'); lab.textContent = SORT_NAMES[L.sort]; lab.classList.remove('swap'); void lab.offsetWidth; lab.classList.add('swap');
    const cards = $$('.ri', listBox), k = kscale();
    const first = new Map(cards.map(c => [c, c.getBoundingClientRect().top]));
    visible().forEach(p => { const c = cards.find(x => +x.dataset.id === p.id); if (c) listBox.appendChild(c); });
    cards.forEach(c => {
      const dy = (first.get(c) - c.getBoundingClientRect().top) / k;
      if (dy && !reduce) c.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 480, easing: OUT });
    });
  });
  document.addEventListener('pointerdown', e => { if (!sortMenu.hidden && !e.target.closest('#pg-list .sortwrap')) toggleMenu(false); });
  // иконка сортировки в свёрнутой шапке: доводим список до панели и раскрываем меню
  $('[data-scroll-sort]').addEventListener('click', () => {
    const y = $('.clist', listScroll).offsetTop - cbar.offsetHeight + 8;
    listScroll.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(() => toggleMenu(true), reduce ? 0 : 380);
  });

  // свёрнутая шапка и лёгкий параллакс иллюстрации
  let raf = 0;
  listScroll.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const y = listScroll.scrollTop, lim = chero.offsetHeight - cbar.offsetHeight;
      cbar.classList.toggle('on', y > lim);
      if (!reduce && y < chero.offsetHeight) ill.style.transform = `translateY(${y * 0.22}px)`;
      if (y > 40) toggleMenu(false);
    });
  }, { passive: true });

  // ---------- 5.4 карточка товара ----------
  function analogs(p, mode) {
    let a = H.filter(x => x.id !== p.id);
    if (mode === 'brand') a = a.filter(x => x.brand === p.brand);
    if (mode === 'cheap') a = a.filter(x => x.price < p.price).sort((x, y) => y.price - x.price);
    if (mode === 'lock') a = a.filter(x => x.lock && x.lock === p.lock);
    if (mode === 'stock') a = a.filter(x => x.stock);
    return a.slice(0, 8);
  }
  function makeProduct(p) {
    const n = p.imgs;
    const slides = Array.from({ length: n }, (_, i) => `<img src="${img(p, i + 1)}" alt=""${i ? ' loading="lazy"' : ''} draggable="false">`).join('');
    const dots = n > 1 ? `<div class="pp-dots">${Array.from({ length: n }, (_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : '';
    const specs = p.specs.map(([k, v]) => `<div><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('');
    const long = p.desc.length > 220;
    const desc = p.desc ? `<section class="pp-sec"><h2 class="h1">Описание</h2>
        <div class="pp-desc${long ? ' clamp' : ''}"><p>${esc(p.desc)}</p></div>
        ${long ? '<button type="button" class="more-btn"><span>Читать все</span><img src="img/catalog/chevdown.svg" alt="" width="20" height="20"></button>' : ''}</section>` : '';
    const docs = p.docs.length ? `<section class="pp-sec"><h2 class="h1">Документы</h2><div class="docs">${p.docs.map(d => `<button type="button" class="doc" data-todo="Документ откроем в следующей итерации"><span>${esc(d)}</span><span class="doc-f"><img src="img/catalog/pdf.svg" alt="" width="24" height="24"><b>PDF</b></span></button>`).join('')}</div></section>` : '';
    const modes = [['all', 'Все'], ['brand', 'Ещё ' + p.brand], ['cheap', 'Дешевле'], ['lock', p.lock || ''], ['stock', 'В наличии']]
      .filter(([m, t]) => t && (m === 'all' || analogs(p, m).length));
    const pg = el(`<div class="pg pp" data-page="product">
      <header class="pp-top">
        <button class="back" data-back aria-label="Назад"><img src="img/catalog/back.svg" alt="" width="24" height="24"></button>
        <p class="pp-art"><span>Арт. ${esc(p.art)}&nbsp;•&nbsp;</span><button type="button" data-todo="Свой артикул укажем в следующей итерации">Указать ваш</button></p>
        <button class="back" data-todo="«Поделиться» соберём в следующей итерации" aria-label="Поделиться"><img src="img/catalog/share.svg" alt="" width="24" height="24"></button>
      </header>
      <div class="pg-scroll">
        <div class="pp-gal"><div class="pp-slides">${slides}</div>${dots}</div>
        <div class="pp-info">
          <h1 class="pp-title">${esc(p.name)}</h1>
          <p class="pp-stock">${stockHtml(p, true)}</p>
          <div class="pp-color"><p>Цвет</p><div class="swatches"><span class="swatch on"><i style="background:${p.hex}"></i>${esc(p.color)}</span></div></div>
          <div class="pp-specs">${specs}</div>
          ${desc}${docs}
          <section class="pp-sec"><h2 class="h1">Аналоги</h2>
            <div class="achips bleed">${modes.map(([m, t], i) => `<button type="button" class="chip${i ? '' : ' active'}" data-am="${m}">${esc(t)}</button>`).join('')}</div>
            <div class="alist bleed"></div>
          </section>
        </div>
      </div>
      <div class="pp-cta">
        <button type="button" class="cta-cart${inCart.has(p.id) ? ' added' : ''}" data-cart data-pid="${p.id}"><span class="cc-l"><span class="bc-a">В корзину</span><span>${CHECK}В корзине</span></span><span>${money(p.price)}</span></button>
        <button type="button" class="cta-plus${inReq.has(p.id) ? ' done' : ''}" data-req data-pid="${p.id}" aria-label="В заявку"><img class="bp-plus" src="img/catalog/plus24.svg" alt="" width="24" height="24">${OK16.replace('width="16" height="16"', 'width="22" height="22"')}</button>
      </div>
    </div>`);
    bindCarousel($('.pp-slides', pg), $$('.pp-dots i', pg));
    const sc = $('.pg-scroll', pg), topbar = $('.pp-top', pg);
    sc.addEventListener('scroll', () => topbar.classList.toggle('scrolled', sc.scrollTop > 4), { passive: true });

    // «Читать все»: плавно раскрываем высоту
    const more = $('.more-btn', pg);
    if (more) {
      const box = $('.pp-desc', pg), CL = 96;
      box.style.height = CL + 'px';
      more.addEventListener('click', () => {
        const open = !more.classList.contains('open');
        const full = box.scrollHeight;
        box.style.height = (open ? full : CL) + 'px';
        box.classList.toggle('clamp', !open);
        more.classList.toggle('open', open);
        const s = $('span', more); s.textContent = open ? 'Свернуть' : 'Читать все'; s.classList.remove('swap'); void s.offsetWidth; s.classList.add('swap');
      });
    }

    // аналоги с чипсами-подборками
    const alist = $('.alist', pg);
    const fill = mode => {
      alist.innerHTML = '';
      const cards = analogs(p, mode).map(card);
      cards.forEach(c => alist.appendChild(c));
      alist.scrollLeft = 0;
      return cards;
    };
    fill('all');
    $('.achips', pg).addEventListener('click', e => {
      const b = e.target.closest('[data-am]'); if (!b || b.classList.contains('active')) return;
      $$('[data-am]', pg).forEach(c => c.classList.toggle('active', c === b));
      alist.classList.add('fade');
      setTimeout(() => { alist.classList.remove('fade'); stagger(fill(b.dataset.am)); }, reduce ? 0 : T_FAST);
    });
    return pg;
  }

  // ---------- 5.5 шторка «Добавить в заявку» ----------
  const wrap = $('#reqSheet'), sheet = $('.sheet', wrap), reqList = $('#reqList');
  const R = { p: null, qty: 1, sel: '441' };
  function renderOrders() {
    reqList.innerHTML = T.orders.drafts().map(o => `<button type="button" class="req${o.id === 'new' ? ' new' : ''}" role="radio" aria-checked="${o.id === R.sel}" data-o="${o.id}">
      <span class="req-tt"><span>${esc(o.title)}</span><small>${esc(o.subtitle)}</small></span><i class="radio"></i></button>`).join('');
  }
  function setQty(q, dir) {
    R.qty = Math.max(1, Math.min(999, q));
    const v = $('#qtyVal'); v.textContent = R.qty;
    if (dir) { v.classList.remove('up', 'down'); void v.offsetWidth; v.classList.add(dir); }
    $('#qtyMinus').disabled = R.qty <= 1;
    const pr = $('#reqPrice'), t = money(R.p.price * R.qty);
    if (pr.textContent !== t) { pr.textContent = t; if (dir) { pr.classList.remove('swap'); void pr.offsetWidth; pr.classList.add('swap'); } }
  }
  T.requestProduct = openSheet;
  function openSheet(p, qty = 1) {
    device.append(wrap);
    R.p = p;
    $('#reqImg').src = p.photo || img(p); $('#reqName').textContent = p.name;
    $('#reqPrice').textContent = '';
    setQty(qty);
    // по умолчанию — последняя заявка в работе
    R.sel = T.orders.drafts()[1]?.id || 'new';
    renderOrders(); reqList.scrollTop = 0;
    clearTimeout(closeSheet.t);
    wrap.classList.remove('closing'); wrap.hidden = false; sheet.style.removeProperty('--drag'); void wrap.offsetWidth;
    wrap.classList.add('on');
  }
  function closeSheet(now) {
    if (wrap.hidden) return;
    wrap.classList.remove('on', 'dragging');
    if (now || reduce) { wrap.hidden = true; wrap.classList.remove('closing'); return; }
    wrap.classList.add('closing');
    closeSheet.t = setTimeout(() => { wrap.hidden = true; wrap.classList.remove('closing'); sheet.style.removeProperty('--drag'); }, T_SLOW);
  }
  wrap.addEventListener('click', e => { if (e.target.closest('[data-sheet-close]')) closeSheet(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (!wrap.hidden) closeSheet(); else if (device.dataset.screen === 'catalog') back(); } });
  $('#qtyMinus').addEventListener('click', () => setQty(R.qty - 1, 'down'));
  $('#qtyPlus').addEventListener('click', () => setQty(R.qty + 1, 'up'));
  let dragEnded = false;
  reqList.addEventListener('click', e => {
    const b = e.target.closest('[data-o]'); if (!b || dragEnded) return;
    R.sel = b.dataset.o;
    $$('[data-o]', reqList).forEach(x => x.setAttribute('aria-checked', x === b));
  });
  $('#reqGo').addEventListener('click', () => {
    const p = R.p;
    const o = T.orders.addProduct(R.sel, p, R.qty);
    inReq.add(p.id);
    $$(`[data-req][data-pid="${p.id}"]`).forEach(x => x.classList.add('done'));
    closeSheet();
    setTimeout(() => toast('Добавлено в заявку ' + o.title, { label: 'Открыть', fn: () => T.orders.open(o.id) }), reduce ? 0 : 180);
  });

  // шторку можно смахнуть вниз
  (() => {
    let g = null;
    sheet.addEventListener('pointerdown', e => {
      if (e.target.closest('button') && !e.target.closest('.req')) return;
      if (e.target.closest('.req-list') && reqList.scrollTop > 0) return;
      g = { y0: e.clientY, t0: performance.now(), dy: 0, on: false, id: e.pointerId, list: !!e.target.closest('.req-list') };
    });
    addEventListener('pointermove', e => {
      if (!g || e.pointerId !== g.id) return;
      const dy = (e.clientY - g.y0) / kscale();
      if (!g.on) { if (dy < 6) { if (dy < -6) g = null; return; } g.on = true; wrap.classList.add('dragging'); }
      // сопротивление при попытке тянуть вверх
      g.dy = dy > 0 ? dy : dy / 4;
      sheet.style.setProperty('--drag', g.dy + 'px');
      $('.sheet-dim', wrap).style.opacity = Math.max(0, 1 - g.dy / sheet.offsetHeight);
    });
    const end = () => {
      if (!g) return; const was = g; g = null;
      if (!was.on) return;
      wrap.classList.remove('dragging');
      $('.sheet-dim', wrap).style.opacity = '';
      const v = was.dy / Math.max(1, performance.now() - was.t0);
      if (was.dy > 120 || v > 0.6) closeSheet(); else sheet.style.setProperty('--drag', '0px');
      // клик после перетаскивания не должен выбирать заявку
      dragEnded = true; setTimeout(() => { dragEnded = false; }, 0);
    };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
  })();

  // ---------- старт ----------
  layoutStack();
})();
