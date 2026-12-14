// ТБМ Онлайн — экран поиска: «Уже искали» → подсказки → выдача → «ничего не найдено».
// Макеты: Figma «ТБМ Концепт», секция «Поиск». Зависит от app.js (window.TBM).
(() => {
  const { device, toast, desktop, standalone } = window.TBM;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const search = $('#search'), main = $('#main');
  const input = $('#sinput'), sfield = $('#sfield'), scroller = $('#sscroll');
  const fakekb = $('#fakekb'), allRes = $('#allRes');
  const VIEWS = ['recent', 'suggest', 'results', 'empty'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OUT = 'cubic-bezier(.32,.72,0,1)'; // = --ease в style.css

  // ---------- данные ----------
  const IMG = 'img/search/';
  const SPEC_H = ['Угол фиксации 180°', 'Материал: металл', 'Запирание: пароль'];
  const PRODUCTS = [
    { id: 1, art: '105226', name: 'Ручка оконная с контролем доступа по коду, цвет черный', price: 1405.51, imgs: [['p1', 'cover'], ['p2', 'cover'], ['p3', 'contain']], specs: SPEC_H },
    { id: 2, art: '105227', name: 'Ручка оконная с контролем доступа по коду, цвет серебро', price: 1405.51, imgs: [['p2', 'cover'], ['p1', 'cover'], ['p3', 'contain']], specs: SPEC_H },
    { id: 3, art: '105228', name: 'Ручка оконная с контролем доступа по коду, цвет золото', price: 1689.90, imgs: [['p3', 'contain'], ['p1', 'cover'], ['p2', 'cover']], specs: SPEC_H },
    { id: 4, art: 'V02020202', name: 'Запор осн. пов-отк. средний 700–1200 (1 цапфа)', price: 1405.51, imgs: [['recent-thumb', 'contain']], specs: ['Поворотно-откидной', 'Цапфа: 1', 'Длина 700–1200 мм'] },
  ];
  const CATS = [
    { t: 'Ручки оконные', s: 'Материалы для окон' },
    { t: 'Ручки мебельные', s: 'Всё для мебели' },
    { t: 'Ручки дверные', s: 'Материалы для дверей' },
    { t: 'Запоры и цапфы', s: 'Оконная фурнитура' },
    { t: 'Петли дверные', s: 'Материалы для дверей' },
  ];
  const BOUGHT = [4, 1, 2, 4];
  const TRY = ['ручка оконная', 'запор', 'V02020202'];
  const S = { q: '', view: null, recent: ['петля 130 кг', 'V02020202', 'запор средний 700–1200', 'ручка оконная белая'], sort: 'pop', res: null, token: 0, pushed: false, busy: false };
  const byId = id => PRODUCTS.find(p => p.id === id);
  const rub = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = n => rub.format(n).replace(/ /g, ' ') + ' ₽';
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- поиск по данным ----------
  const norm = s => s.toLowerCase().replace(/ё/g, 'е');
  const stem = t => { const n = t.length; return n >= 7 ? t.slice(0, n - 3) : n >= 6 ? t.slice(0, n - 2) : n >= 4 ? t.slice(0, n - 1) : t; };
  function find(q) {
    const toks = norm(q).split(/\s+/).filter(Boolean).map(stem);
    const hay = p => norm([p.name, p.art, ...p.specs].join(' '));
    let products = PRODUCTS.filter(p => toks.every(t => hay(p).includes(t)));
    if (!products.length) { // мягкий поиск: хоть что-то из запроса
      const strong = toks.filter(t => t.length >= 3);
      const score = p => strong.filter(t => hay(p).includes(t)).length;
      products = PRODUCTS.map(p => [p, score(p)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    }
    const cats = CATS.filter(c => { const w = norm(c.t + ' ' + c.s).split(/\s+/); return toks.every(t => w.some(x => x.startsWith(t))); });
    return { products, cats };
  }

  // ---------- шаблоны ----------
  const CHECK = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 4.5"/></svg>';
  const cartBtn = '<button type="button" class="btn-cart press" data-cart aria-label="В корзину"><span class="bc-a">В корзину</span><span class="bc-b">' + CHECK + 'В корзине</span></button>';
  const plusBtn = '<button type="button" class="btn-plus press" data-plus aria-label="В заявку"><img class="bp-plus" src="img/ic/plus-white.svg" alt="" width="16" height="16"><svg class="bp-ok" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 4.5"/></svg></button>';
  const el = (html, tag = 'div') => { const e = document.createElement(tag); e.innerHTML = html.trim(); return e; };

  function compact(p) {
    const e = el(`<div class="ccard">
      <div class="cc-ph hit" data-todo><img src="${IMG}${p.imgs[0][0]}.webp" alt=""></div>
      <div class="cc-body">
        <div class="cc-info hit" data-todo><p class="cc-art">Арт. ${p.art}</p><p class="cc-name">${p.name}</p></div>
        <div class="cc-row"><div class="cc-price"><span>за шт</span><b>${money(p.price)}</b></div><div class="cc-actions">${cartBtn}${plusBtn}</div></div>
      </div></div>`);
    return e.firstElementChild;
  }
  function full(p) {
    const slides = p.imgs.map(([n, fit]) => `<img class="${fit === 'contain' ? 'contain' : ''}" src="${IMG}${n}.webp" alt="" draggable="false">`).join('');
    const dots = p.imgs.length > 1 ? `<div class="sc-dots">${p.imgs.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : '';
    const specs = [...p.specs, 'Арт. ' + p.art].map(s => `<li>${s}</li>`).join('');
    const e = el(`<div class="ri"><article class="scard" data-id="${p.id}">
      <div class="sc-photo" data-todo><div class="sc-slides">${slides}</div></div>${dots}
      <div class="sc-info" data-todo>
        <p class="sc-name">${p.name}</p>
        <p class="stock"><img src="img/ic/check.svg" alt="" width="16" height="16"> 1 240 шт</p>
        <ul class="specs">${specs}</ul>
      </div>
      <div class="sc-price"><span>за шт</span><b>${money(p.price)}</b></div>
      <div class="sc-actions">${cartBtn}${plusBtn}</div>
    </article></div>`).firstElementChild;
    e.dataset.id = p.id;
    bindCarousel(e);
    return e;
  }
  function skeleton() {
    return el(`<div class="ri"><article class="scard skel">
      <div class="sc-photo"><div class="sk-b"></div></div>
      <div class="skl"><div class="sk-b" style="width:92%"></div><div class="sk-b" style="width:70%"></div><div class="sk-b" style="width:40%;margin-top:6px"></div><div class="sk-b" style="width:100%"></div><div class="sk-b" style="width:82%"></div></div>
    </article></div>`).firstElementChild;
  }

  // ---------- вспомогательное: появление со ступенькой ----------
  function stagger(nodes, base = 0) {
    nodes.forEach((n, i) => {
      n.style.setProperty('--i', i + base);
      n.classList.remove('enter'); void n.offsetWidth; n.classList.add('enter');
      n.addEventListener('animationend', () => n.classList.remove('enter'), { once: true });
    });
  }
  // «живой» список с ключами: новые строки въезжают, ушедшие гаснут, остальные не дёргаются
  function reconcile(box, items, key, make) {
    const old = new Map([...box.children].filter(c => !c.classList.contains('out')).map(c => [c.dataset.key, c]));
    let prev = null, i = 0;
    items.forEach(it => {
      const k = String(key(it)); let n = old.get(k);
      if (n) old.delete(k);
      else {
        n = make(it); n.dataset.key = k; n.style.setProperty('--i', i);
        n.classList.add('enter'); n.addEventListener('animationend', () => n.classList.remove('enter'), { once: true });
      }
      const ref = prev ? prev.nextSibling : box.firstChild;
      if (ref !== n) box.insertBefore(n, ref);
      prev = n; i++;
    });
    old.forEach(n => { n.classList.add('out'); setTimeout(() => n.remove(), 160); });
  }

  // ---------- экраны ----------
  function setView(v) {
    if (S.view === v) return;
    S.view = v; search.dataset.v = v;
    VIEWS.forEach(n => { $('#v-' + n).hidden = n !== v; });
    scroller.scrollTop = 0;
    const view = $('#v-' + v);
    if (v === 'suggest') { $('#catList').innerHTML = ''; $('#sugList').innerHTML = ''; }
    stagger($$(':scope > .ssec, :scope > .rbar, :scope > .empty > *', view));
    if (v === 'recent') stagger($$('.ccard', view), 3);
    syncAllRes();
  }

  function renderRecent() {
    const list = $('#recentList');
    list.innerHTML = '';
    S.recent.forEach(q => {
      const li = el(`<li data-q="${esc(q)}"><div class="li-in"><div class="srow">
        <button type="button" class="srow-main"><img src="${IMG}clock.svg" alt="" width="20" height="20"><span>${esc(q)}</span></button>
        <button type="button" class="srow-x" aria-label="Удалить из истории"><img src="${IMG}clear.svg" alt="" width="20" height="20"></button>
      </div></div></li>`, 'ul').firstElementChild;
      list.appendChild(li);
    });
    $('#recentSec').hidden = !S.recent.length;
    const box = $('#boughtList');
    if (!box.children.length) BOUGHT.forEach(id => box.appendChild(compact(byId(id))));
  }

  function renderSuggest(res) {
    $('#catSec').hidden = !res.cats.length;
    $('#sugSec').hidden = !res.products.length;
    reconcile($('#catList'), res.cats, c => c.t, c => el(`<li><div class="li-in"><button type="button" class="cat" data-todo>
      <span class="cat-t"><span>${c.t}</span><small>${c.s}</small></span><img src="${IMG}chev.svg" alt="" width="24" height="24"></button></div></li>`, 'ul').firstElementChild);
    reconcile($('#sugList'), res.products.slice(0, 4), p => p.id, compact);
  }

  function renderEmpty(q) {
    $('#emptyTitle').textContent = q ? 'Ничего не нашли по «' + q + '»' : 'Ничего не нашли';
    const box = $('#emptyTry');
    box.innerHTML = TRY.map(t => `<button type="button" class="chip" data-try="${esc(t)}">${esc(t)}</button>`).join('');
    setView('empty');
  }

  // «Все результаты · N» — показывается пока есть что показать
  let allShown = false, allCount = -1;
  function syncAllRes() {
    const n = S.res ? S.res.products.length : 0;
    const want = S.view === 'suggest' && n > 0;
    if (want) {
      const b = $('#allCount');
      if (+b.textContent !== n) { b.textContent = n; if (allCount !== -1) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } }
      allCount = n;
    } else allCount = -1;
    if (want === allShown) return;
    allShown = want;
    clearTimeout(syncAllRes.t);
    if (want) { allRes.hidden = false; void allRes.offsetWidth; requestAnimationFrame(() => allRes.classList.add('show')); }
    else { allRes.classList.remove('show'); syncAllRes.t = setTimeout(() => { if (!allShown) allRes.hidden = true; }, 200); }
  }

  // что показывать, пока человек печатает
  function route() {
    if (!S.q) { S.res = null; setView('recent'); return; }
    const res = S.res = find(S.q);
    if (!res.products.length && !res.cats.length) { renderEmpty(S.q); return; }
    setView('suggest');
    renderSuggest(res);
    syncAllRes();
  }

  // ---------- выдача ----------
  function sorted(list) {
    if (S.sort === 'asc') return [...list].sort((a, b) => a.price - b.price);
    if (S.sort === 'desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }
  function commit(q) {
    q = (q || '').trim(); if (!q) return;
    S.q = q; input.value = q; sfield.classList.add('has');
    S.recent = [q, ...S.recent.filter(x => norm(x) !== norm(q))].slice(0, 4);
    input.blur();
    const res = S.res = find(q);
    if (!res.products.length) { renderEmpty(q); return; }
    S.sort = 'pop'; syncSortUI();
    const token = ++S.token, box = $('#rlist');
    setView('results'); stagger($$('.rbar'));
    box.innerHTML = '';
    const sk = [skeleton(), skeleton()]; sk.forEach(s => box.appendChild(s)); stagger(sk, 1);
    setTimeout(() => {
      if (token !== S.token || S.view !== 'results') return;
      sk.forEach(x => x.classList.add('out'));
    }, reduce ? 0 : 560);
    setTimeout(() => {
      if (token !== S.token || S.view !== 'results') return;
      box.innerHTML = '';
      const cards = sorted(res.products).map(full);
      cards.forEach(c => box.appendChild(c));
      stagger(cards);
    }, reduce ? 0 : 700);
  }

  // сортировка: меню + плавная перестановка карточек (FLIP)
  const sortMenu = $('#sortMenu'), sortBtn = $('#sortBtn');
  const SORT_NAMES = { pop: 'По популярности', asc: 'Сначала дешевле', desc: 'Сначала дороже' };
  function syncSortUI() {
    $$('[data-sort]', sortMenu).forEach(b => b.setAttribute('aria-checked', b.dataset.sort === S.sort));
    const l = $('#sortLabel'); const t = SORT_NAMES[S.sort];
    if (l.textContent !== t) { l.textContent = t; l.classList.remove('swap'); void l.offsetWidth; l.classList.add('swap'); }
  }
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
    S.sort = b.dataset.sort; syncSortUI(); toggleMenu(false);
    const box = $('#rlist'), cards = $$('.ri[data-id]', box);
    if (!cards.length || !S.res) return;
    const first = new Map(cards.map(c => [c, c.getBoundingClientRect().top]));
    sorted(S.res.products).forEach(p => { const c = cards.find(x => +x.dataset.id === p.id); if (c) box.appendChild(c); });
    const k = desktop() ? (parseFloat(getComputedStyle(device).getPropertyValue('--fit')) || 1) : 1;
    cards.forEach((c, i) => {
      const dy = (first.get(c) - c.getBoundingClientRect().top) / k;
      if (dy && !reduce) c.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 480, easing: OUT });
    });
  });
  document.addEventListener('pointerdown', e => { if (!sortMenu.hidden && !e.target.closest('.sortwrap')) toggleMenu(false); });

  // карусель фото в карточке: точки, свайп, перетаскивание мышью
  function bindCarousel(card) {
    const sl = $('.sc-slides', card), dots = $$('.sc-dots i', card);
    if (!dots.length) return;
    const idx = () => Math.round(sl.scrollLeft / sl.clientWidth);
    sl.addEventListener('scroll', () => { const i = idx(); dots.forEach((d, n) => d.classList.toggle('on', n === i)); }, { passive: true });
    dots.forEach((d, n) => d.addEventListener('click', e => { e.stopPropagation(); sl.scrollTo({ left: n * sl.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); }));
    let x0 = 0, s0 = 0, down = false, moved = false;
    sl.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = sl.scrollLeft; });
    addEventListener('pointermove', e => {
      if (!down) return; const dx = e.clientX - x0;
      if (Math.abs(dx) > 4) { moved = true; sl.classList.add('drag'); sl.scrollLeft = s0 - dx / (parseFloat(getComputedStyle(device).getPropertyValue('--fit')) || 1); }
    });
    addEventListener('pointerup', () => {
      if (!down) return; down = false; sl.classList.remove('drag');
      if (moved) sl.scrollTo({ left: idx() * sl.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
    });
    sl.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  }

  // ---------- клавиатура ----------
  function setKb(on) {
    fakekb.classList.toggle('on', on && desktop());
    if (desktop()) search.style.setProperty('--kb', on ? '332px' : '0px');
  }
  if (window.visualViewport) {
    const vv = visualViewport;
    const upd = () => { if (desktop()) return; search.style.setProperty('--kb', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px'); };
    vv.addEventListener('resize', upd); vv.addEventListener('scroll', upd);
  }
  input.addEventListener('focus', () => {
    setKb(true);
    if (S.view === 'results' || (S.view === 'empty' && S.q)) route();
  });
  input.addEventListener('blur', () => setKb(false));
  // не даём кнопкам «красть» фокус у поля — иначе клавиатура уезжает до клика и макет прыгает
  search.addEventListener('mousedown', e => {
    if (e.target.closest('button, .sc-photo, .sc-info, .cc-ph, .cc-info') && !e.target.closest('input')) e.preventDefault();
  });
  scroller.addEventListener('scroll', () => { if (document.activeElement === input && scroller.scrollTop > 16) input.blur(); }, { passive: true });

  input.addEventListener('input', () => {
    sfield.classList.toggle('has', input.value.length > 0);
    S.q = input.value.trim(); route();
  });
  sfield.addEventListener('click', e => { if (!e.target.closest('button')) input.focus({ preventScroll: true }); });
  $('#sclear').addEventListener('click', () => { input.value = ''; sfield.classList.remove('has'); S.q = ''; route(); input.focus({ preventScroll: true }); });
  $('#sform').addEventListener('submit', e => { e.preventDefault(); commit(input.value); });
  allRes.addEventListener('click', () => commit(input.value));

  // недавние запросы: тап — искать, крестик — убрать
  $('#recentList').addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return;
    if (e.target.closest('.srow-x')) {
      S.recent = S.recent.filter(q => q !== li.dataset.q);
      li.classList.add('gone');
      if (!S.recent.length) setTimeout(() => { $('#recentSec').hidden = true; }, 280);
      setTimeout(() => li.remove(), 440);
    } else if (e.target.closest('.srow-main')) commit(li.dataset.q);
  });
  $('#emptyTry').addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (b) commit(b.dataset.try); });

  // ---------- открытие / закрытие ----------
  const kscale = () => desktop() ? (parseFloat(getComputedStyle(device).getPropertyValue('--fit')) || 1) : 1;
  const heroField = () => { const b = S.src || $('#openSearch'), r = b.getBoundingClientRect(), d = device.getBoundingClientRect(); const ok = r.bottom > d.top + 60 && r.top < d.bottom - 100; return ok ? r : null; };
  const cancelBtn = $('#scancel');

  function fly(from, ms) {
    // поле поиска «вылетает» из позиции поля на главной (и возвращается обратно)
    const fr = sfield.getBoundingClientRect(), k = kscale();
    const dy = from ? (from.top - fr.top) / k : 0;
    const extra = cancelBtn.offsetWidth + 16;
    return { dy, extra, run: (rev) => {
      const a = [{ transform: `translateY(${dy}px)`, marginRight: `-${extra}px` }, { transform: 'translateY(0px)', marginRight: '0px' }];
      return sfield.animate(rev ? a.slice().reverse() : a, { duration: ms, easing: OUT, fill: 'both' });
    } };
  }

  // открывается с главной и из каталога; поле «вылетает» из того поля, по которому нажали
  function open(src) {
    if (S.busy || !['main', 'catalog'].includes(device.dataset.screen)) return;
    S.busy = true; S.from = device.dataset.screen; S.src = src && src.nodeType ? src : $('#openSearch');
    const from = heroField();
    S.q = ''; input.value = ''; sfield.classList.remove('has'); S.res = null; S.view = null; allShown = false; allRes.hidden = true; allRes.classList.remove('show');
    $('#boughtList').innerHTML = '';
    renderRecent();
    search.classList.remove('closing'); search.classList.add('on', 'opening');
    device.dataset.screen = 'search';
    setView('recent');
    input.focus({ preventScroll: true });
    const f = fly(from, 500);
    if (!reduce) { const a = f.run(false); a.finished.then(() => a.cancel()).catch(() => {}); }
    if (!standalone) { history.pushState({ s: 'search' }, ''); S.pushed = true; }
    setTimeout(() => { search.classList.remove('opening'); S.busy = false; }, 520);
  }

  function closeNow() {
    search.classList.remove('on', 'opening', 'closing'); sfield.getAnimations().forEach(a => a.cancel());
    toggleMenu(false); sortMenu.hidden = true;
    S.token++; S.busy = false; setKb(false);
    if (device.dataset.screen === 'search') device.dataset.screen = S.from || 'main';
  }
  function closeAnimated() {
    if (S.busy || device.dataset.screen !== 'search') return;
    S.busy = true; input.blur(); toggleMenu(false);
    const from = heroField();
    if (reduce) { closeNow(); return; }
    // если фокус вернулся на главную — поле летит обратно в строку поиска на главной
    const f = fly(from, 380); f.run(true);
    search.classList.add('closing');
    setTimeout(closeNow, 340);
  }
  function cancel() {
    if (S.pushed) { S.pushed = false; history.back(); }   // popstate закроет экран
    else closeAnimated();
  }

  $('#openSearch').addEventListener('click', e => open(e.currentTarget));
  // для каталога: открыть поиск из его поля и закрыть поиск без анимации (переход по таббару)
  window.TBM.openSearch = open;
  window.TBM.closeSearchNow = () => {
    if (device.dataset.screen !== 'search') return;
    if (S.pushed) { S.pushed = false; window.TBM.eatPop = true; history.back(); }
    closeNow();
  };
  cancelBtn.addEventListener('click', cancel);
  $('#sHome').addEventListener('click', cancel);
  addEventListener('popstate', () => { if (device.dataset.screen === 'search') { S.pushed = false; closeAnimated(); } });
  document.addEventListener('tbm:home', () => { S.pushed = false; closeNow(); });
})();
