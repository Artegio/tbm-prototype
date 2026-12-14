// ТБМ Онлайн · Счета B2B. Figma «ТБМ Концепт», секция «Счета» (775:10341).
// Список с чипсами по статусам → карточка счёта → товары в счёте; фильтры, выбор и скачивание, шторка документов.
// Требования: documentation_obsidian «SC Счета (B2B, B2C)», «SC Счёт (B2B)»; статусы — БФТ «ЛК B2C. Мои счета».
// Номера и суммы счетов 205545, 205612, 205613, 204112, 204587 совпадают с демо-данными заявок (orders.js).
(() => {
  const T = window.TBM, { device, toast, desktop, standalone } = T;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = $('#invoices'), list = $('#invoiceList'), tabbar = $('.tabbar', root);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T_SCREEN = 500, T_SLOW = 420, T_FAST = 160; // = --t-* в style.css
  const kscale = () => desktop() ? (parseFloat(getComputedStyle(device).getPropertyValue('--fit')) || 1) : 1;

  // ---------- утилиты ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const rub = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = n => rub.format(n).replace(/\s/g, ' ') + ' ₽';
  const num = n => n.toLocaleString('ru-RU').replace(/\s/g, ' ');
  const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; };
  const pos = n => `${n} ${plural(n, 'позиция', 'позиции', 'позиций')}`;
  const invN = n => `${n} ${plural(n, 'счёт', 'счёта', 'счетов')}`;
  const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const MON = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const D = s => new Date(s + 'T12:00:00');
  const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x, i) => i ? String(x).padStart(2, '0') : x).join('-');
  const add = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
  const day = s => `${D(s).getDate()} ${MONTHS[D(s).getMonth()]}`;
  const dshort = s => `${D(s).getDate()} ${MON[D(s).getMonth()]}`;
  const dnum = s => s.split('-').reverse().join('.');
  const TODAY = '2026-12-14'; // «сегодня» в прототипе — как во всех макетах

  // ---------- справочники ----------
  const FIRMS = ['ИП Прохоров А. В.', 'ООО «Мастер окон»'];
  const ADDR = ['Москва, ул. Суворова, 46', 'Москва, ул. Ленина, 12'];
  const PICKUP = 'Самовывоз со склада ТБМ';
  const PAY = { bank: 'По счёту, безналичный расчёт', card: 'Картой онлайн' };
  // статус в ЛК (БФТ «Мои счета»). «Ждёт оплаты» — это «Обработка в офисе» без оплаты, его выделяем отдельно
  const ST = {
    pay: { t: 'Ждёт оплаты', c: 'orange' },
    office: { t: 'В обработке', c: 'teal' },
    wait: { t: 'Ждёт комплектации', c: 'teal' },
    picking: { t: 'На комплектации', c: 'teal' },
    packed: { t: 'Закомплектован', c: 'teal' },
    shipped: { t: 'Отгружен', c: 'teal' },
    done: { t: 'Передан клиенту', c: 'ink' },
    cancel: { t: 'Снят с резерва', c: 'grey' },
  };
  const STEPS = ['office', 'wait', 'picking', 'packed', 'shipped', 'done'];

  // ---------- товары ----------
  const P = {};
  const fit = (art, name, ph, price) => { P[art] = { art, name, img: `img/inv/${ph}.webp`, price, unit: 'шт' }; };
  fit('250791', 'Запор средний ECO MV300 600–750 мм', 's1', 256.35);
  fit('250792', 'Запор средний ECO 750–1050 мм, 1 VZ', 's1', 325.19);
  fit('250932', 'Запор основной поворотно-откидной ECO 901–1300 мм', 's1', 326.40);
  fit('V02020202', 'Запор осн. пов-отк. средний 700–1200 (1 цапфа)', 's1', 247.64);
  fit('V48010202', 'Блокиратор ошибочного действия с микролифтом', 's2', 49.78);
  fit('V31020001', 'Петля оконная нижняя', 's3', 192.00);
  fit('260114', 'Угловой переключатель ECO, 1 цапфа', 't1', 138.60);
  fit('260230', 'Ножницы ECO 400–600 мм', 't2', 418.90);
  fit('270015', 'Накладка декоративная на петлю, белая', 't3', 18.40);
  fit('270042', 'Накладка декоративная на ножницы, слоновая кость', 't4', 21.70);
  fit('260301', 'Средний запор ECO 400–600 мм', 't5', 211.35);
  const FITS = Object.keys(P);
  const HANDLES = (window.CATALOG_HANDLES || []).map(h => {
    P[h.art] = { art: h.art, name: h.name, img: `img/catalog/p/h${String(h.id).padStart(2, '0')}-1.webp`, price: h.price, unit: h.unit };
    return h.art;
  });
  P.DLV = { art: 'УСЛ-0012', name: 'Доставка до объекта, Москва в пределах МКАД', img: '', price: 850, unit: 'усл', service: true };

  // детерминированный набор позиций: одни и те же счета при каждой загрузке
  function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gen(seed, n, handles = .45) {
    const r = rng(seed), used = new Set(), out = [];
    while (out.length < n && used.size < FITS.length + HANDLES.length) {
      const h = r() < handles && HANDLES.length, keys = h ? HANDLES : FITS;
      const k = keys[Math.floor(r() * keys.length)];
      if (used.has(k)) continue;
      used.add(k);
      const q = h ? [2, 4, 5, 6, 8, 10, 12, 20][Math.floor(r() * 8)] : [10, 12, 20, 24, 30, 40, 50, 60, 100][Math.floor(r() * 9)];
      out.push([k, q]);
    }
    return out;
  }

  // ---------- счета ----------
  // lines: [артикул, кол-во, цена?, заказано?]
  const INV = [];
  function inv(id, firm, date, st, o) {
    const lines = (o.lines || []).map(([art, qty, price, ordered]) => ({ ...P[art], qty, price: price ?? P[art].price, ordered: ordered ?? qty }));
    const total = Math.round(lines.reduce((a, l) => a + l.price * 100 * l.qty, 0)) / 100;
    INV.push({ id: String(id), firm, date, st, pay: 'bank', get: 'dlv', addr: 0, mine: true, ...o, lines, total });
  }
  inv(205651, 0, '2026-12-14', 'pay', { order: '443', orderDate: '2026-12-13', pay: 'card', reserve: '2026-12-19', lines: gen(11, 3) });
  inv(205545, 0, '2026-12-09', 'pay', { order: '440', orderDate: '2026-12-08', reserve: '2026-12-16', lines: [['V02020202', 7, 780], ['V48010202', 7, 780]] });
  inv(205560, 1, '2026-12-10', 'pay', { order: '435', orderDate: '2026-12-04', addr: 1, mine: false, reserve: '2026-12-17', lines: gen(12, 16, .6) });
  inv(205613, 0, '2026-12-09', 'office', { order: '440', orderDate: '2026-12-08', lines: [['DLV', 1]] });
  inv(205640, 1, '2026-12-12', 'office', { order: '436', orderDate: '2026-12-11', addr: 1, lines: gen(13, 4) });
  inv(205598, 0, '2026-12-08', 'wait', { order: '433', orderDate: '2026-12-05', paid: '2026-12-10', lines: gen(14, 8) });
  inv(205612, 0, '2026-12-09', 'picking', { order: '440', orderDate: '2026-12-08', paid: '2026-12-10', deliver: '2026-12-16', lines: [['V31020001', 1, 1920]] });
  inv(205590, 1, '2026-12-07', 'picking', { order: '430', orderDate: '2026-12-03', addr: 1, mine: false, paid: '2026-12-08', deliver: '2026-12-17', lines: gen(15, 24) });
  inv(205571, 0, '2026-12-06', 'packed', { order: '428', orderDate: '2026-12-02', get: 'pick', paid: '2026-12-08', lines: gen(16, 5) });
  inv(205530, 1, '2026-12-05', 'shipped', {
    order: '427', orderDate: '2026-12-01', addr: 1, paid: '2026-12-06', deliver: '2026-12-14', partOf: 24,
    lines: (() => { const l = gen(17, 22); l[1] = ['250792', 6, undefined, 10]; return l; })(),
  });
  inv(205522, 0, '2026-12-04', 'shipped', { order: '425', orderDate: '2026-12-01', paid: '2026-12-05', deliver: '2026-12-15', lines: gen(18, 6) });
  inv(205401, 1, '2026-12-03', 'done', { order: '418', orderDate: '2026-12-03', addr: 1, paid: '2026-12-04', deliver: '2026-12-10', lines: gen(19, 12) });
  inv(204587, 0, '2026-11-26', 'done', { order: '405', orderDate: '2026-11-26', paid: '2026-11-26', deliver: '2026-11-28', lines: [['V48010202', 10, 10400], ['V48010202', 4, 10632.5]] });
  inv(204112, 0, '2026-11-26', 'done', { order: '405', orderDate: '2026-11-26', paid: '2026-11-26', deliver: '2026-11-28', lines: [['V02020202', 90, 11200], ['V02020202', 8, 11800]] });
  inv(205352, 0, '2026-11-25', 'cancel', { order: '412', orderDate: '2026-11-24', reserve: '2026-12-02', lines: gen(20, 3) });
  inv(205318, 1, '2026-11-20', 'cancel', { order: '409', orderDate: '2026-11-19', addr: 1, mine: false, reason: 'refuse', lines: gen(21, 2) });
  const byId = id => INV.find(i => i.id === id);

  // этапы: даты прошедших шагов считаем от даты счёта и оплаты
  function stepDate(v, i) {
    if (i === 0) return v.date;
    const p = v.paid || add(v.date, 1);
    if (i === 5) return v.deliver;
    return add(p, i - 1);
  }
  const thumbsOf = v => [...new Set(v.lines.filter(l => l.img).map(l => l.img))];

  // ---------- состояние списка ----------
  const SORTS = { new: 'Сначала новые', old: 'Сначала старые', exp: 'Сначала дороже', cheap: 'Сначала дешевле' };
  const DATES = { d7: ['За 7 дней', 7], d30: ['За 30 дней', 30], dec: ['С 1 декабря 2026', '2026-12-01'], nov: ['С 1 ноября 2026', '2026-11-01'] };
  const DLV = { today: 'Сегодня', week: 'На этой неделе', next: 'На следующей неделе' };
  const blank = () => ({ mine: false, firm: [], st: [], pay: [], addr: [], date: '', dlv: '', sort: 'new' });
  let F = blank();
  const L = { chip: 'all', q: '', selecting: false, sel: new Set() };
  const stKey = v => v.st === 'pay' ? 'office' : v.st; // в фильтре «Статус» — статусы ERP
  const addrOf = v => v.get === 'pick' ? PICKUP : ADDR[v.addr];
  function matches(v, f = F, chip = L.chip, q = L.q) {
    if (chip !== 'all' && v.st !== chip) return false;
    if (f.mine && !v.mine) return false;
    if (f.firm.length && !f.firm.includes(FIRMS[v.firm])) return false;
    if (f.st.length && !f.st.includes(stKey(v))) return false;
    if (f.pay.length && !f.pay.includes(v.pay)) return false;
    if (f.addr.length && !f.addr.includes(addrOf(v))) return false;
    if (f.date) { const [, x] = DATES[f.date]; const from = typeof x === 'number' ? add(TODAY, -x) : x; if (v.date < from) return false; }
    if (f.dlv) {
      if (!v.deliver || ['done', 'cancel'].includes(v.st)) return false;
      const d = v.deliver, monday = '2026-12-14';
      if (f.dlv === 'today' && d !== TODAY) return false;
      if (f.dlv === 'week' && (d < monday || d > add(monday, 6))) return false;
      if (f.dlv === 'next' && (d < add(monday, 7) || d > add(monday, 13))) return false;
    }
    if (q) {
      const s = q.toLowerCase().replace(/\s/g, '');
      const hay = (v.id + ' tbm-2026/' + v.order + ' ' + FIRMS[v.firm]).toLowerCase().replace(/\s/g, '');
      if (!hay.includes(s)) return false;
    }
    return true;
  }
  const sorted = a => {
    const s = F.sort;
    return [...a].sort((x, y) => s === 'old' ? x.date.localeCompare(y.date) || x.id - y.id
      : s === 'exp' ? y.total - x.total : s === 'cheap' ? x.total - y.total : y.date.localeCompare(x.date) || y.id - x.id);
  };
  const visible = () => sorted(INV.filter(v => matches(v)));
  const activeFilters = (f = F) => (f.mine ? 1 : 0) + ['firm', 'st', 'pay', 'addr'].filter(k => f[k].length).length + (f.date ? 1 : 0) + (f.dlv ? 1 : 0);

  // ---------- 1. список (775:10342, 775:10632) ----------
  const CHIPS = ['all', ...Object.keys(ST)];
  const chipLabel = k => k === 'all' ? 'Все' : k === 'pay' ? `Ждут оплаты · ${INV.filter(v => v.st === 'pay').length}` : ST[k].t;
  list.innerHTML = `<div class="iv">
    <header class="iv-head"><h1 class="h1">Счета</h1>
      <button type="button" class="iv-ic" data-iv="search" aria-label="Поиск счёта"><img src="img/inv/search.svg" alt="" width="24" height="24"></button></header>
    <div class="iv-search" hidden>
      <label class="iv-field"><img src="img/inv/search.svg" alt="" width="20" height="20">
        <input type="search" id="ivQ" placeholder="Номер счёта или заявки" autocomplete="off" enterkeyhint="search"></label>
      <button type="button" class="iv-cancel" data-iv="search-off">Отмена</button>
    </div>
    <div class="chips bleed iv-chips" id="ivChips">${CHIPS.map(k => `<button type="button" class="chip${k === 'all' ? ' active' : ''}" data-chip="${k}">${esc(chipLabel(k))}</button>`).join('')}</div>
    <div class="iv-bar">
      <button type="button" class="iv-tb" data-iv="select"><img src="img/inv/select.svg" alt="" width="24" height="24"><span>Выбрать</span></button>
      <button type="button" class="iv-tb" data-iv="filters"><span>Фильтры</span><span class="iv-fic"><img src="img/inv/filters.svg" alt="" width="24" height="24"><i class="iv-fn" hidden></i></span></button>
    </div>
    <div class="iv-list" id="ivList"></div>
  </div>`;
  const ivList = $('#ivList'), chipsBox = $('#ivChips');

  function thumbs(v) {
    const t = thumbsOf(v);
    if (!t.length) return '';
    const max = 6, show = t.length > max ? t.slice(0, max - 1) : t;
    const rest = v.lines.length - show.length;
    return `<div class="ic-thumbs">${show.map(s => `<span class="ic-th"><img src="${s}" alt="" loading="lazy"></span>`).join('')}${t.length > max ? `<span class="ic-th more"><b>+${rest}</b></span>` : ''}</div>`;
  }
  const stCls = v => 'st-' + ST[v.st].c;
  const card = v => el(`<article class="ic" data-inv="${v.id}">
    <div class="ic-head"><div class="ic-row"><i class="ob" aria-hidden="true"></i><span class="ic-n">№ ${v.id}</span><span class="ic-st ${stCls(v)}">${ST[v.st].t}</span></div>
      <p class="ic-sub">${esc(FIRMS[v.firm])} · ${day(v.date)}</p></div>
    <hr class="ic-hr">
    <div class="ic-sum"><div><p class="m">Товары</p><p>${pos(v.lines.length)}</p></div><div class="r"><p class="m">Сумма</p><p>${money(v.total)}</p></div></div>
    ${thumbs(v)}
  </article>`);

  function stagger(nodes) {
    nodes.forEach((n, i) => {
      n.style.setProperty('--i', i);
      n.classList.remove('enter'); void n.offsetWidth; n.classList.add('enter');
      n.addEventListener('animationend', () => n.classList.remove('enter'), { once: true });
    });
  }
  // перерисовка: старые карточки гаснут, новые проявляются со ступенькой
  function render(animate = true) {
    const want = visible();
    const draw = () => {
      ivList.innerHTML = '';
      const cards = want.map(card);
      cards.forEach(c => { if (L.sel.has(c.dataset.inv)) c.classList.add('on'); ivList.appendChild(c); });
      if (!want.length) {
        const any = L.q || activeFilters() || L.chip !== 'all';
        ivList.appendChild(el(`<div class="iv-empty"><p>${any ? 'Таких счетов нет' : 'Здесь будет отображаться история ваших счетов'}</p>
          ${any ? '<button type="button" class="iv-reset" data-iv="reset">Сбросить фильтры</button>' : ''}</div>`));
      }
      if (animate) stagger([...ivList.children].slice(0, 6));
      updateSel();
    };
    if (!animate || reduce || !ivList.children.length) { draw(); return; }
    ivList.classList.add('fade');
    clearTimeout(render.t);
    render.t = setTimeout(() => { ivList.classList.remove('fade'); draw(); }, T_FAST);
  }
  function updateBar() {
    const n = activeFilters(), fn = $('.iv-fn', list);
    fn.hidden = !n; fn.textContent = n;
  }

  // чипсы со скользящей «пилюлей», как на главной (app.js)
  const ind = el('<span class="chip-ind" aria-hidden="true"></span>');
  chipsBox.prepend(ind); chipsBox.classList.add('has-ind');
  function placeInd(instant) {
    const a = $('.chip.active', chipsBox);
    ind.classList.toggle('instant', !!instant);
    if (a) { ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`; }
    if (instant) { void ind.offsetWidth; ind.classList.remove('instant'); }
  }
  function setChip(k, instant) {
    L.chip = k;
    $$('.chip', chipsBox).forEach(c => c.classList.toggle('active', c.dataset.chip === k));
    placeInd(instant);
    const c = $(`[data-chip="${k}"]`, chipsBox), l = c.offsetLeft - 24, r = c.offsetLeft + c.offsetWidth + 24 - chipsBox.clientWidth;
    const to = l < chipsBox.scrollLeft ? l : r > chipsBox.scrollLeft ? r : null;
    if (to !== null) chipsBox.scrollTo({ left: to, behavior: instant || reduce ? 'auto' : 'smooth' });
  }
  chipsBox.addEventListener('click', e => {
    const c = e.target.closest('[data-chip]'); if (!c || c.dataset.chip === L.chip) return;
    setChip(c.dataset.chip); render();
  });
  if (document.fonts) document.fonts.ready.then(() => placeInd(true));
  addEventListener('resize', () => placeInd(true));

  // поиск по номеру счёта или заявки (БФТ п. 1.4)
  const q = $('#ivQ'), sbox = $('.iv-search', list);
  function searchOn(on) {
    sbox.hidden = !on;
    if (on) { sbox.classList.remove('enter'); void sbox.offsetWidth; sbox.classList.add('enter'); q.focus(); }
    else { q.blur(); if (L.q) { L.q = ''; q.value = ''; render(); } }
  }
  q.addEventListener('input', () => { L.q = q.value.trim(); clearTimeout(q.t); q.t = setTimeout(() => render(false), 120); });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') q.blur(); });

  // выбор счетов и скачивание архивом (БФТ п. 1.9, «Скачать выбранные счета»)
  const selbar = el(`<div class="iv-selbar" aria-hidden="true"><button type="button" class="btn-main" data-iv="download" disabled>Выберите счета</button></div>`);
  root.appendChild(selbar);
  function selecting(on) {
    L.selecting = on; if (!on) L.sel.clear();
    root.classList.toggle('selecting', on);
    selbar.setAttribute('aria-hidden', !on);
    const b = $('[data-iv="select"] span', list); b.textContent = on ? 'Готово' : 'Выбрать';
    b.classList.remove('swap'); void b.offsetWidth; b.classList.add('swap');
    $$('.ic', ivList).forEach(c => c.classList.toggle('on', L.sel.has(c.dataset.inv)));
    updateSel();
  }
  function updateSel() {
    const n = L.sel.size, b = $('button', selbar);
    b.disabled = !n;
    b.textContent = n ? `Скачать ${invN(n)}` : 'Выберите счета';
  }

  list.addEventListener('click', e => {
    const a = e.target.closest('[data-iv]');
    if (a) {
      const k = a.dataset.iv;
      if (k === 'search') searchOn(sbox.hidden);
      if (k === 'search-off') searchOn(false);
      if (k === 'select') selecting(!L.selecting);
      if (k === 'filters') openFilters();
      if (k === 'reset') { F = blank(); L.q = ''; q.value = ''; searchOn(false); setChip('all'); updateBar(); render(); }
      return;
    }
    const c = e.target.closest('.ic');
    if (!c) return;
    if (L.selecting) {
      const id = c.dataset.inv;
      L.sel.has(id) ? L.sel.delete(id) : L.sel.add(id);
      c.classList.toggle('on', L.sel.has(id));
      updateSel();
      return;
    }
    push(detail(byId(c.dataset.inv)));
  });
  selbar.addEventListener('click', e => {
    if (!e.target.closest('[data-iv="download"]') || !L.sel.size) return;
    const n = L.sel.size;
    selecting(false);
    toast(n === 1 ? 'Счёт сохранён в «Загрузки»' : `Архив с ${n} ${plural(n, 'счётом', 'счетами', 'счетами')} сохранён в «Загрузки»`);
  });

  // ---------- стопка страниц (как в каталоге: въезд справа, свайп от края назад) ----------
  const rootPg = el('<div class="pg" data-page="list"></div>');
  root.insertBefore(rootPg, list); rootPg.appendChild(list);
  const stack = [rootPg];
  let pushed = 0, busy = false, popT;
  const top = () => stack[stack.length - 1];
  function layoutStack() {
    stack.forEach((p, i) => { p.dataset.pos = i === stack.length - 1 ? 'cur' : i === stack.length - 2 ? 'under' : 'buried'; });
    root.dataset.top = top().dataset.page;
  }
  function push(pg) {
    if (busy || !pg) return;
    clearTimeout(popT); root.classList.remove('popping');
    root.insertBefore(pg, tabbar);
    pg.dataset.pos = 'next'; void pg.offsetWidth;
    stack.push(pg); layoutStack();
    busy = true; setTimeout(() => { busy = false; }, reduce ? 0 : T_SCREEN - 120);
    if (!standalone) { history.pushState({ inv: stack.length }, ''); pushed++; }
  }
  function pop(n = 1) {
    if (stack.length < 2) return;
    n = Math.min(n, stack.length - 1);
    const gone = stack.splice(stack.length - n, n), leaving = gone[gone.length - 1];
    root.classList.add('popping');
    gone.slice(0, -1).forEach(p => { p.style.transition = 'none'; p.dataset.pos = 'next'; void p.offsetWidth; p.style.transition = ''; });
    leaving.dataset.pos = 'next';
    layoutStack();
    clearTimeout(popT);
    popT = setTimeout(() => { root.classList.remove('popping'); gone.forEach(p => p.remove()); }, reduce ? 0 : T_SLOW + 40);
  }
  function back() { if (stack.length < 2) return; if (pushed > 0) history.back(); else pop(); }
  function eatHistory(n) { n = Math.min(n, pushed); if (n <= 0) return; pushed -= n; T.eatPop = true; history.go(-n); }
  addEventListener('popstate', () => {
    if (T.eatPop || device.dataset.screen !== 'invoices') return;
    if (sheetOpen()) { closeSheet(); if (stack.length > 1 && pushed > 0) { pushed--; pop(); } return; }
    if (modal.classList.contains('on')) { closeFilters(); return; }
    if (stack.length > 1 && pushed > 0) { pushed--; pop(); return; }
    // «назад» на корне раздела — на главную, как в заявках
    if (stack.length === 1 && T.switchTo) { history.pushState({ s: 'main' }, ''); T.switchTo('main'); }
  }, true); // в фазе захвата: catalog.js сбрасывает T.eatPop в своём обработчике
  (() => { // свайп от левого края
    let g = null;
    root.addEventListener('pointerdown', e => {
      if (stack.length < 2 || busy || sheetOpen() || modal.classList.contains('on')) return;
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
        g.on = true; root.classList.add('dragging');
      }
      g.dx = Math.max(0, dx);
      const W = root.clientWidth;
      top().style.transform = `translateX(${g.dx}px)`;
      stack[stack.length - 2].style.transform = `translateX(${-0.3 * W * (1 - g.dx / W)}px)`;
      e.preventDefault();
    }, { passive: false });
    const end = () => {
      if (!g) return; const was = g; g = null;
      if (!was.on) return;
      const W = root.clientWidth, v = was.dx / Math.max(1, performance.now() - was.t0);
      root.classList.remove('dragging');
      top().style.transform = ''; stack[stack.length - 2].style.transform = '';
      if (was.dx > W * 0.35 || v > 0.5) { pop(); if (pushed > 0) eatHistory(1); }
    };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
  })();

  // повторный тап по вкладке «Счета» — к списку; вход с главной по строке статуса — сразу с нужным чипсом
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tab="invoices"]'); if (!t) return;
    const chip = t.dataset.invChip;
    if (device.dataset.screen === 'invoices') {
      if (stack.length > 1) { eatHistory(pushed); pop(stack.length - 1); }
    } else if (chip || t.closest('#main')) {
      if (stack.length > 1) { stack.splice(1).forEach(p => p.remove()); layoutStack(); }
      setChip(chip || 'all', true); render(false);
      $('.pg-scroll', rootPg).scrollTop = 0;
    }
  }, true);
  // ушли на другую вкладку — записи истории этого раздела больше не наши
  new MutationObserver(() => { if (device.dataset.screen !== 'invoices') pushed = 0; }).observe(device, { attributes: true, attributeFilter: ['data-screen'] });
  document.addEventListener('tbm:home', () => {
    pushed = 0; closeSheet(true); closeFilters(true); if (L.selecting) selecting(false);
    stack.splice(1).forEach(p => p.remove()); layoutStack();
  });

  // ---------- 2. карточка счёта (776:10432 «ждёт оплаты», 776:10669 «отгружен») ----------
  const nav = (title, sub, menu) => `<header class="ivn">
      <button class="back" data-back aria-label="Назад"><img src="img/inv/back.svg" alt="" width="24" height="24"></button>
      <div class="ivn-t"><p>${esc(title)}</p><small>${esc(sub)}</small></div>
      ${menu ? `<button class="back" data-a="menu" aria-label="Ещё"><img src="img/inv/dots.svg" alt="" width="24" height="24"></button>` : '<span class="ivn-sp"></span>'}
    </header>`;
  const chev = '<img class="ivr-chev" src="img/inv/chev.svg" alt="" width="20" height="20">';
  const linkRow = (a, label, value, extra = '') => `<button type="button" class="ivr" data-a="${a}">${extra}<span class="ivr-t"><span class="m">${esc(label)}</span><span>${esc(value)}</span></span>${chev}</button>`;
  const info = rows => `<div class="ivg">${rows.map(([k, v]) => `<div class="ivg-r"><span class="m">${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}</div>`;
  const sec = (h, body) => `<section class="ivs"><h2>${esc(h)}</h2>${body}</section>`;

  function statusText(v) {
    const where = v.get === 'pick' ? 'со склада' : `на ${ADDR[v.addr].replace('Москва, ', '')}`;
    switch (v.st) {
      case 'pay': return v.pay === 'card'
        ? `Товар в резерве до ${day(v.reserve)}. Оплатите картой — сразу передадим счёт на склад.`
        : `Товар в резерве до ${day(v.reserve)}. Оплатите по реквизитам из счёта — отгрузим, когда деньги поступят: обычно 1–2 рабочих дня.`;
      case 'office': return v.lines.some(l => l.service) ? 'Менеджер уточняет время доставки. Позвонит, когда счёт будет готов к оплате.' : 'Менеджер проверяет наличие и цены. Обычно это занимает до двух часов.';
      case 'wait': return `Оплата поступила ${day(v.paid)}. Счёт в очереди на складе — начнём собирать в ближайшие дни.`;
      case 'picking': return `Собираем на складе. Привезём ${day(v.deliver)} ${where}.`;
      case 'packed': return 'Всё собрано. Можно забирать: склад ТБМ, пн–пт с 9:00 до 18:00. Возьмите доверенность от фирмы.';
      case 'shipped': return `Отгрузили ${day(stepDate(v, 4))}. Привезём ${v.deliver === TODAY ? 'сегодня' : day(v.deliver)} ${where}.`;
      case 'done': return `Получили ${day(v.deliver)}. Закрывающие документы — в разделе «Документы».`;
      case 'cancel': return v.reason === 'refuse'
        ? `Счёт отменили по просьбе фирмы ${day(add(v.date, 2))}. Товар вернулся на склад.`
        : `Оплата не поступила до ${day(v.reserve)}, резерв сняли. Нужен этот товар — оформите новую заявку.`;
    }
  }
  function timeline(v) {
    const cur = STEPS.indexOf(v.st);
    return `<div class="tl">${STEPS.map((k, i) => {
      const state = i < cur ? 'past' : i === cur ? 'cur' : 'next';
      const d = i <= cur ? dshort(stepDate(v, i)) : (k === 'done' && v.deliver && v.get !== 'pick' ? (v.deliver === TODAY ? 'сегодня' : 'ждём ' + dshort(v.deliver)) : '');
      return `<div class="tl-r ${state}"><span class="tl-m"><i></i></span><span class="tl-t"><span>${ST[k].t}</span><small>${d}</small></span></div>`;
    }).join('')}</div>`;
  }
  function statusCard(v) {
    const s = ST[v.st];
    const head = v.st === 'pay' ? `<p class="ivst-t"><i class="ivst-dot"></i>${s.t}</p>` : `<p class="ivst-t st-${s.c}">${s.t}</p>`;
    let actions = '';
    if (v.st === 'pay') actions = `<div class="ivst-a">
        ${v.pay === 'card' ? `<button type="button" class="ivbtn" data-a="paycard">Оплатить ${money(v.total)}</button>`
          : `<button type="button" class="ivbtn" data-a="dl"><img src="img/inv/download-w.svg" alt="" width="20" height="20">Скачать счёт</button>`}
        <button type="button" class="ivbtn sq" data-a="share" aria-label="Поделиться"><img src="img/inv/share-w.svg" alt="" width="20" height="20"></button></div>`;
    return `<div class="ivst">${head}<p class="ivst-x">${esc(statusText(v))}</p>${STEPS.includes(v.st) ? timeline(v) : ''}${actions}</div>`;
  }
  function detail(v) {
    if (!v) return null;
    const th = thumbsOf(v).slice(0, 3);
    const photos = th.length ? `<span class="ivr-ph">${th.map(s => `<span><img src="${s}" alt=""></span>`).join('')}</span>` : '';
    const n = v.lines.length;
    const rows = [['Оплата', PAY[v.pay]], ['Получение', v.get === 'pick' ? PICKUP : 'Доставка, ' + ADDR[v.addr].replace('Москва, ', '')]];
    if (v.st === 'pay' || v.st === 'office') rows.push(['Готовность', v.st === 'pay' ? 'После поступления оплаты' : 'После подтверждения менеджером']);
    else if (v.get === 'pick') rows.push(['Готов к выдаче', day(stepDate(v, 3))]);
    else if (v.deliver && v.st !== 'cancel') rows.push([v.st === 'done' ? 'Доставлен' : 'Дата доставки', day(v.deliver)]);
    const docs = ['pay', 'office', 'cancel'].includes(v.st)
      ? linkRow('docs', 'Счёт на оплату', 'PDF · для 1С · XML')
      : linkRow('docs', 'Документы по счёту', ['shipped', 'done'].includes(v.st) ? 'Счёт, счёт-фактура, накладная, для 1С' : 'Счёт, для 1С, XML');
    const claim = ['shipped', 'done'].includes(v.st) ? linkRow('claim', 'Если что-то не так', 'Оформить рекламацию') : '';
    const pg = el(`<div class="pg ivp" data-page="invoice" data-inv="${v.id}">
      ${nav('Счёт № ' + v.id, FIRMS[v.firm] + ' · ' + day(v.date), true)}
      <div class="pg-scroll"><div class="ivp-c">
        ${statusCard(v)}
        ${sec('По заявке', linkRow('order', 'Заявка', `tbm-2026/${v.order} · ${day(v.orderDate)}`))}
        ${sec('Товары в счёте', linkRow('items', v.partOf ? `${v.lines.length} из ${v.partOf} позиций` : pos(n), money(v.total), photos))}
        ${sec('Детали', info(rows))}
        ${sec('Документы', docs + claim)}
      </div></div>
    </div>`);
    bindScrollLine(pg);
    return pg;
  }
  function bindScrollLine(pg) {
    const sc = $('.pg-scroll', pg), h = $('.ivn', pg);
    sc.addEventListener('scroll', () => h.classList.toggle('scrolled', sc.scrollTop > 4), { passive: true });
  }

  // ---------- 3. товары в счёте (777:10459) ----------
  function items(v) {
    const nds = v.total - v.total / 1.22;
    const sub = `Счёт № ${v.id} · ${v.partOf ? `${v.lines.length} из ${v.partOf} позиций` : pos(v.lines.length)}`;
    const pg = el(`<div class="pg ivp" data-page="items">
      ${nav('Товары в счёте', sub, false)}
      <div class="pg-scroll"><div class="ivp-c iv-items">
        ${v.lines.map(l => `<article class="it">
          <span class="it-ph">${l.img ? `<img src="${l.img}" alt="" loading="lazy">` : '<img class="it-svc" src="img/inv/truck.svg" alt="">'}</span>
          <div class="it-t"><p class="m">Арт. ${esc(l.art)}</p><p class="it-n">${esc(l.name)}</p>
            <p class="it-q"><span class="m">${num(l.qty)} ${l.unit} × ${money(l.price)}</span><b>${money(l.price * l.qty)}</b></p>
            ${l.ordered > l.qty ? `<p class="it-note">Заказали ${l.ordered} ${l.unit}, в счёте ${l.qty} — остальное придёт следующим счётом</p>` : ''}</div>
        </article>`).join('')}
      </div></div>
      <footer class="it-total"><p><span>Итого с НДС</span><b>${money(v.total)}</b></p><small>Без НДС ${money(v.total - nds)} · НДС 22% ${money(nds)}</small></footer>
    </div>`);
    bindScrollLine(pg);
    return pg;
  }

  root.addEventListener('click', e => {
    if (e.target.closest('[data-back]')) { back(); return; }
    const a = e.target.closest('.ivp [data-a]'); if (!a) return;
    const v = byId(a.closest('.ivp').dataset.inv || (stack[stack.length - 2] && stack[stack.length - 2].dataset.inv));
    switch (a.dataset.a) {
      case 'items': push(items(v)); break;
      case 'docs': openDocs(v); break;
      case 'menu': openMenu(v); break;
      case 'dl': toast(`Счёт ${v.id}.pdf сохранён в «Загрузки»`); break;
      case 'share': toast('Откроется системное меню «Поделиться» с PDF счёта'); break;
      case 'paycard': toast('Откроем платёжную страницу банка — экран соберём в следующей итерации'); break;
      case 'order': openOrder(v); break;
      case 'claim': toast('Рекламацию по счёту соберём в следующей итерации'); break;
    }
  });

  // заявки из демоданных orders.js открываем там; остальных номеров в демоданных нет
  const ORDERS_DEMO = new Set(['440', '435', '405']);
  function openOrder(v) {
    if (T.orders && T.orders.open && ORDERS_DEMO.has(v.order)) T.orders.open(v.order);
    else toast(`Заявку tbm-2026/${v.order} откроем в следующей итерации`);
  }

  // ---------- шторка: выбор значений, документы, меню (775:11205, 777:10531) ----------
  const wrap = el(`<div class="sheet-wrap iv-sheet" hidden><div class="sheet-dim" data-sheet-close></div>
    <div class="sheet" role="dialog" aria-modal="true"><span class="sheet-grab"></span><div class="sheet-body"></div></div></div>`);
  root.appendChild(wrap);
  const sheet = $('.sheet', wrap), sbody = $('.sheet-body', wrap);
  const sheetOpen = () => !wrap.hidden && !wrap.classList.contains('closing');
  let onPick = null;
  function openSheet(html, after) {
    sbody.innerHTML = html;
    clearTimeout(closeSheet.t);
    wrap.classList.remove('closing'); wrap.hidden = false; sheet.style.removeProperty('--drag'); void wrap.offsetWidth;
    wrap.classList.add('on');
    if (after) after(sbody);
  }
  function closeSheet(now) {
    if (wrap.hidden) return;
    wrap.classList.remove('on', 'dragging'); onPick = null;
    if (now === true || reduce) { wrap.hidden = true; wrap.classList.remove('closing'); return; }
    wrap.classList.add('closing');
    closeSheet.t = setTimeout(() => { wrap.hidden = true; wrap.classList.remove('closing'); sheet.style.removeProperty('--drag'); }, T_SLOW);
  }
  wrap.addEventListener('click', e => { if (e.target.closest('[data-sheet-close]')) closeSheet(); });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || device.dataset.screen !== 'invoices') return;
    if (sheetOpen()) closeSheet(); else if (modal.classList.contains('on')) closeFilters(); else back();
  });
  (() => { // смахнуть шторку вниз
    let g = null;
    sheet.addEventListener('pointerdown', e => {
      if (e.target.closest('.btn-main')) return;
      g = { y0: e.clientY, t0: performance.now(), dy: 0, on: false, id: e.pointerId };
    });
    addEventListener('pointermove', e => {
      if (!g || e.pointerId !== g.id) return;
      const dy = (e.clientY - g.y0) / kscale();
      if (!g.on) { if (dy < 6) { if (dy < -6) g = null; return; } g.on = true; wrap.classList.add('dragging'); }
      g.dy = dy > 0 ? dy : dy / 4;
      sheet.style.setProperty('--drag', g.dy + 'px');
      $('.sheet-dim', wrap).style.opacity = Math.max(0, 1 - g.dy / sheet.offsetHeight);
    });
    const end = () => {
      if (!g) return; const was = g; g = null;
      if (!was.on) return;
      wrap.classList.remove('dragging'); $('.sheet-dim', wrap).style.opacity = '';
      const v = was.dy / Math.max(1, performance.now() - was.t0);
      if (was.dy > 120 || v > 0.6) closeSheet(); else sheet.style.setProperty('--drag', '0px');
      const stop = ev => { ev.stopPropagation(); ev.preventDefault(); };
      addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, { capture: true }), 0);
    };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
  })();

  // выбор значений: несколько — галочки и «Выбрать», одно — сразу закрывается
  function pick({ title, options, multi, value, onDone, reset = true }) {
    let sel = new Set(multi ? value : [value]);
    const row = o => `<button type="button" class="opt" data-v="${esc(o.v)}" role="${multi ? 'checkbox' : 'radio'}" aria-checked="${sel.has(o.v)}">
        ${multi ? `<i class="cb"><img src="img/inv/tick.svg" alt="" width="14" height="14"></i>` : ''}<span>${esc(o.t)}</span>${multi ? '' : '<i class="radio"></i>'}</button>`;
    openSheet(`<div class="sh-head"><h2 class="sh-title">${esc(title)}</h2>${reset ? '<button type="button" class="sh-link" data-o="reset">Сбросить</button>' : ''}</div>
      <div class="opts">${options.map(row).join('')}</div>${multi ? '<button type="button" class="btn-main" data-o="done">Выбрать</button>' : ''}`);
    onPick = e => {
      const o = e.target.closest('[data-v]'), c = e.target.closest('[data-o]');
      if (c && c.dataset.o === 'reset') { sel = new Set(); if (!multi) { onDone(''); closeSheet(); return; } }
      else if (c && c.dataset.o === 'done') { onDone([...sel]); closeSheet(); return; }
      else if (o) {
        const v = o.dataset.v;
        if (!multi) { onDone(v); $$('[data-v]', sbody).forEach(x => x.setAttribute('aria-checked', x === o)); setTimeout(closeSheet, reduce ? 0 : 180); return; }
        sel.has(v) ? sel.delete(v) : sel.add(v);
      }
      $$('[data-v]', sbody).forEach(x => x.setAttribute('aria-checked', sel.has(x.dataset.v)));
    };
  }
  sbody.addEventListener('click', e => { if (onPick) onPick(e); });

  function docsList(v) {
    const base = [['Счёт на оплату', 'PDF', 'pdf'], ['Для 1С', 'CML-файл с данными счёта', 'xml'], ['Счёт в XML', 'XML', 'xml']];
    if (['shipped', 'done'].includes(v.st)) base.splice(1, 0, ['Счёт-фактура', 'PDF', 'pdf'], ['Товарная накладная', 'PDF', 'pdf']);
    return base;
  }
  function openDocs(v) {
    const docs = docsList(v);
    openSheet(`<div class="sh-head col"><h2 class="sh-title">Документы по счёту</h2><p class="m">Счёт № ${v.id} от ${dnum(v.date)}</p></div>
      <div class="opts docs">${docs.map(([t, f, ext]) => `<button type="button" class="opt doc-r" data-doc="${esc(t)}" data-ext="${ext}"><span class="doc-t"><span>${esc(t)}</span><small class="m">${esc(f)}</small></span><img src="img/inv/download.svg" alt="" width="20" height="20"></button>`).join('')}</div>
      <button type="button" class="btn-main" data-o="share">Поделиться</button>`);
    onPick = e => {
      const d = e.target.closest('[data-doc]');
      if (d) { d.classList.add('got'); toast(`«${d.dataset.doc} ${v.id}.${d.dataset.ext}» сохранён в «Загрузки»`); return; }
      if (e.target.closest('[data-o="share"]')) { closeSheet(); setTimeout(() => toast('Откроется системное меню «Поделиться» со всеми документами'), reduce ? 0 : 200); }
    };
  }
  function openMenu(v) {
    const acts = [['dl', 'Скачать счёт PDF'], ['share', 'Поделиться счётом'], ['copy', 'Скопировать номер счёта'], ['order', `Открыть заявку tbm-2026/${v.order}`]];
    openSheet(`<div class="sh-head col"><h2 class="sh-title">Счёт № ${v.id}</h2><p class="m">${esc(FIRMS[v.firm])} · ${money(v.total)}</p></div>
      <div class="opts">${acts.map(([k, t]) => `<button type="button" class="opt" data-m="${k}"><span>${esc(t)}</span></button>`).join('')}</div>`);
    onPick = e => {
      const m = e.target.closest('[data-m]'); if (!m) return;
      closeSheet();
      const k = m.dataset.m;
      setTimeout(() => {
        if (k === 'copy') { navigator.clipboard?.writeText(v.id).catch(() => {}); toast(`Номер ${v.id} скопирован`); }
        else if (k === 'dl') toast(`Счёт ${v.id}.pdf сохранён в «Загрузки»`);
        else if (k === 'share') toast('Откроется системное меню «Поделиться» с PDF счёта');
        else openOrder(v);
      }, reduce ? 0 : 200);
    };
  }

  // ---------- 4. фильтры (775:11052) ----------
  const modal = el(`<div class="iv-modal" aria-hidden="true" role="dialog" aria-label="Фильтры">
    <header class="ivm-nav"><button type="button" class="back" data-f="close" aria-label="Закрыть"><img src="img/inv/close.svg" alt="" width="22" height="22"></button>
      <p>Фильтры</p><button type="button" class="sh-link" data-f="reset">Сбросить</button></header>
    <div class="ivm-c"></div>
    <footer class="ivm-b"><button type="button" class="btn-main" data-f="apply"></button></footer>
  </div>`);
  root.appendChild(modal);
  const mc = $('.ivm-c', modal);
  let draft = blank();
  const FIELDS = [
    { k: 'firm', t: 'Фирма', multi: true, opts: () => FIRMS.map(f => ({ v: f, t: f })) },
    { k: 'st', t: 'Статус', multi: true, opts: () => STEPS.concat('cancel').map(s => ({ v: s, t: ST[s].t })) },
    { k: 'pay', t: 'Способ оплаты', multi: true, opts: () => Object.entries(PAY).map(([v, t]) => ({ v, t: v === 'bank' ? 'По счёту' : t })) },
    { k: 'addr', t: 'Адрес доставки', multi: true, opts: () => [...ADDR, PICKUP].map(a => ({ v: a, t: a })) },
    { k: 'date', t: 'Дата счёта', opts: () => Object.entries(DATES).map(([v, [t]]) => ({ v, t })) },
    { k: 'dlv', t: 'Дата доставки', opts: () => Object.entries(DLV).map(([v, t]) => ({ v, t })) },
    { k: 'sort', t: 'Сортировка', opts: () => Object.entries(SORTS).map(([v, t]) => ({ v, t })), fixed: true },
  ];
  function fieldValue(f) {
    const v = draft[f.k];
    if (Array.isArray(v)) { if (!v.length) return ''; const o = f.opts(); return v.map(x => o.find(y => y.v === x).t).join(', '); }
    if (!v) return '';
    const t = f.opts().find(y => y.v === v).t;
    return f.k === 'date' ? t.replace(/^С /, 'с ').replace(/^За /, 'за ') : t;
  }
  function renderFilters() {
    mc.innerHTML = `<button type="button" class="ivm-tg" data-f="mine" role="switch" aria-checked="${draft.mine}"><span>Только мои счета</span><i class="tg"></i></button>
      ${FIELDS.map(f => {
        const val = fieldValue(f);
        return `<div class="ivm-f${val ? ' full' : ''}"><button type="button" class="ivm-fb" data-field="${f.k}">
          ${val ? `<small>${f.t}</small><span>${esc(val)}</span>` : `<span class="m">${f.t}</span>`}</button>
          ${val && !f.fixed ? `<button type="button" class="ivm-x" data-clear="${f.k}" aria-label="Очистить"><img src="img/inv/clear.svg" alt="" width="20" height="20"></button>`
            : `<img class="ivm-dn" src="img/inv/down.svg" alt="" width="20" height="20">`}</div>`;
      }).join('')}`;
    const n = INV.filter(v => matches(v, draft, L.chip, L.q)).length;
    const b = $('[data-f="apply"]', modal);
    b.disabled = !n;
    b.textContent = n ? `Показать ${invN(n)}` : 'Таких счетов нет';
  }
  function openFilters() {
    draft = JSON.parse(JSON.stringify(F));
    renderFilters(); mc.scrollTop = 0;
    clearTimeout(closeFilters.t);
    modal.hidden = false; void modal.offsetWidth;
    modal.classList.add('on'); modal.setAttribute('aria-hidden', 'false');
    if (!standalone) { history.pushState({ invf: 1 }, ''); pushed++; }
  }
  function closeFilters(now) {
    if (!modal.classList.contains('on')) return;
    modal.classList.remove('on'); modal.setAttribute('aria-hidden', 'true');
    if (now === true) return;
    closeFilters.t = setTimeout(() => {}, T_SLOW);
  }
  // закрыть из интерфейса: через историю, если она есть
  function dismissFilters() { if (pushed > 0) { pushed--; T.eatPop = true; history.back(); } closeFilters(); }
  modal.addEventListener('click', e => {
    const f = e.target.closest('[data-f]'), fld = e.target.closest('[data-field]'), clr = e.target.closest('[data-clear]');
    if (clr) { const k = clr.dataset.clear; draft[k] = Array.isArray(draft[k]) ? [] : ''; renderFilters(); return; }
    if (fld) {
      const def = FIELDS.find(x => x.k === fld.dataset.field);
      pick({ title: def.t, options: def.opts(), multi: def.multi, value: draft[def.k], reset: !def.fixed,
        onDone: val => { draft[def.k] = def.multi ? val : (val || (def.fixed ? draft[def.k] : '')); renderFilters(); } });
      return;
    }
    if (!f) return;
    if (f.dataset.f === 'mine') { draft.mine = !draft.mine; f.setAttribute('aria-checked', draft.mine); renderFilters(); }
    if (f.dataset.f === 'reset') { draft = blank(); renderFilters(); }
    if (f.dataset.f === 'close') dismissFilters();
    if (f.dataset.f === 'apply') { F = draft; updateBar(); dismissFilters(); render(); $('.pg-scroll', rootPg).scrollTo({ top: 0 }); }
  });

  // ---------- главная: строки «Счета» по статусам ведут в раздел с нужным чипсом ----------
  const MAIN = { 'Ожидает оплату': 'pay', 'Обработка': 'office', 'Ожидание компл-ции': 'wait', 'На комплектации': 'picking', 'Закомплектован': 'packed', 'Отгружен': 'shipped', 'Передан клиенту': 'done', 'Снят с резерва': 'cancel' };
  $$('#main .inv-list .row').forEach(r => {
    const k = MAIN[$('span', r).textContent.trim()];
    if (!k) return;
    r.removeAttribute('data-todo'); r.dataset.tab = 'invoices'; r.dataset.invChip = k;
    const n = INV.filter(v => v.st === k).length, val = $('.val', r);
    val.firstChild.nodeType === 3 ? (val.firstChild.textContent = n ? n + ' ' : '') : val.prepend(n ? n + ' ' : '');
  });
  const ic = $('#invoiceCount'); if (ic) ic.textContent = INV.length;

  // ---------- старт ----------
  T.invoices = { open: id => { const v = byId(String(id)); if (v) push(detail(v)); }, all: INV };
  layoutStack();
  render(false);
  placeInd(true);
})();
