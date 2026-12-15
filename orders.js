// ТБМ Онлайн · Заявки B2B (772:10195). Демо-данные живут до перезагрузки прототипа.
(() => {
  const T = window.TBM, { device, toast, standalone } = T;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const root = $('#orders'), list = $('#orderList'), pages = $('#orderPages');
  const wrap = $('#orderSheet'), body = $('.sheet-body', wrap);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const icon = name => `<img src="img/orders/${name}.svg" alt="">`;
  const btn = (action, label, cls = '', value = '', aria = '') =>
    `<button class="${cls}" data-action="${action}" data-value="${esc(value)}" ${aria ? `aria-label="${esc(aria)}"` : ''}>${label}</button>`;
  const primary = (action, label, disabled = false) => `<button class="btn-main" data-action="${action}" ${disabled ? 'disabled' : ''}>${label}</button>`;
  const box = (on, tick = 'check') => `<i class="ob-box ${on ? 'checked' : ''}">${on ? icon(tick) : ''}</i>`;
  const plural = new Intl.PluralRules('ru');
  const count = (n, one, few, many) => n + ' ' + ({ one, few }[plural.select(n)] || many);
  const positions = n => count(n, 'позиция', 'позиции', 'позиций');
  const money = n => n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₽';
  const date = d => new Date(d + 'T12:00:00');
  const fmt = (d, year = false) => date(d).toLocaleDateString('ru', { day: 'numeric', month: 'long', year: year ? 'numeric' : undefined }).replace(/ г\.$/, '');
  const iso = d => [d.getFullYear(), ...[d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0'))].join('-');
  const today = iso(new Date());
  const firms = [$('.firm-name').textContent.trim(), 'ООО «Мастер окон»'];
  const addresses = ['Москва, ул. Суворова, 46', 'Москва, ул. Ленина, 12'];
  const statuses = ['В работе', 'Отправленные', 'Обработанные'];
  const types = ['Товары', 'Производство', 'Распил'];
  const name = o => o.number || 'tbm-2026/' + o.id;
  const status = o => o.done ? 'Выполнена' : ['В работе', 'Отправлена', 'Обработана'][o.state];
  const sum = items => items.reduce((a, p) => a + Math.round(p.price * 100) * p.qty, 0) / 100;
  const pieces = o => o.items.reduce((a, p) => a + p.qty, 0);
  const weight = o => (o.items.reduce((a,p)=>a+p.kg*p.qty,0)).toLocaleString('ru', { maximumFractionDigits: 1 }) + ' кг';
  const stats = o => positions(o.items.length) + ' · ' + weight(o);

  // В макетах одна заявка показана на разных этапах. У каждого примера здесь свой номер.
  const part = (art, name, photo, price, qty, pack = 1, kg = .13, type = 0) =>
    ({ art, name, photo: 'img/orders/' + photo + '.png', price, qty, pack, kg, type });
  const lock = part('V02020202', 'Запор осн. пов-отк. средний 700–1200 (1 цапфа)', 'lock', 247.64, 7, 10);
  const blocker = part('V48010202', 'Блокиратор ошибочного действия с микролифтом (неразъёмный)', 'blocker', 247.64, 7);
  const hinge = part('V31020001', 'Петля оконная нижняя', 'hinge', 1920, 1);
  const handle = (p, qty = 1) => ({
    art: p.art, name: p.name, price: p.price, pack: p.pack || 1, qty, kg: p.kg || .24, type: p.type === 2 ? 2 : 0,
    photo: p.photo || `img/catalog/p/h${String(p.id).padStart(2, '0')}-1.webp`
  });
  const products = [lock, blocker, hinge, ...window.CATALOG_HANDLES.map(p => handle(p))];
  const large = [lock, blocker, hinge, ...products.slice(3,12).map(p=>({...p, qty:3})),
    part('ПР-120', 'Фасад мебельный, 720 × 400 мм', 'thumb4', 39800, 4, 1, 36, 1)];
  large.push(part('РП-120', 'Распил профиля на отрезки 120 см', 'thumb3', +(284316.50 - sum(large)).toFixed(2), 1, 1, 34, 2));
  function order(id, created, items, extra = {}) {
    return { id: String(id), state: 0, created, firm: firms[0], mine: true, address: addresses[0],
      comment: 'Школа на Староволынской', items: items.map(p=>({...p})), invoices: [], ...extra };
  }
  const bill = (id, status, n, amount) => ({ id, status, n, amount });
  const sent = { comment:'Объект на Ленина, 12', payment:'Картой онлайн' };
  const orders = [
    order(441, '2026-12-08', large),
    order(438, '2026-12-08', [lock, blocker].map(p=>({...p, qty:1, price:1733.48}))),
    order(440, '2026-12-08', [{...lock, price:780, qty:7}, {...blocker, price:780, qty:7}, hinge],
      {...sent, state:1, delivery:'2026-12-12', invoices:[
        bill(205545,'Ждёт оплаты',2,10920), bill(205612,'На комплектации',1,1920), bill(205613,'В обработке',0,850)]}),
    order(431, '2026-12-08', [lock], {state:2, mine:false, delivery:'2026-12-15'}),
    order(437, '2026-12-07', [lock], {comment:'Коттедж в Елизово'}),
    order(435, '2026-12-04', products.slice(3,8), {firm:firms[1], mine:false, address:addresses[1], comment:'Объект на Ленина, 12'}),
    order(432, '2026-11-30', [], {comment:''}),
    order(405, '2026-11-26', [{...lock, qty:90, price:11200}, {...lock, qty:8, price:11800},
      {...blocker, qty:10, price:10400}, {...blocker, qty:4, price:10632.5}],
      {...sent, state:2, done:true, delivery:'2026-11-28', invoices:[
        bill(204112,'Передан клиенту',98,1102400), bill(204587,'Передан клиенту',14,146530)]})
  ];
  let nextId = 442;
  const byId = id => orders.find(o=>o.id === String(id));
  function create(source, firm = firms[0]) {
    while (T.invoices?.all.some(b=>b.order===String(nextId))) nextId++;
    const o = order(nextId++, today, source?.items || [], { firm:source?.firm || firm,
      comment:source?.comment || '', address:source?.address || addresses[0] });
    orders.unshift(o);
    return o;
  }
  function append(o, items) {
    for (const p of items) {
      const match = o.items.find(x=>x.art === p.art && x.type === p.type && x.price === p.price);
      if (match) match.qty += p.qty;
      else o.items.push({...p});
    }
  }
  function drafts() {
    return [{id:'new', title:'Новая заявка', subtitle:'От ' + firms[0]},
      ...orders.filter(o=>!o.state && o.firm===firms[0]).map(o=>({
        id:o.id, title:name(o), subtitle:`В работе · ${positions(o.items.length)} · ${money(sum(o.items))}`
      }))];
  }
  function addProducts(id, items) {
    const o = id === 'new' ? create() : byId(id);
    append(o, items);
    refresh();
    return {id:o.id, title:name(o)};
  }

  function addProduct(id, p, qty) {
    return addProducts(id, [p.photo ? {...p,qty} : handle(p,qty)]);
  }

  // Список, быстрые фильтры и карточки на главной.
  const defaults = () => ({ status:[], sort:'Сначала новые' });
  let filters = defaults(), draft, query = '', searching = false, picked = null;
  let current, tab = 0, sort = 'По умолчанию', checkout;
  const selected = new Set();
  const matchText = (s, q) => s.toLowerCase().includes(q.trim().toLowerCase());
  const within = (value, range) => !range || (value >= range[0] && value <= range[1]);
  function filtered(f = filters) {
    const result = orders.filter(o=>
      (!f.mine || o.mine) && (!f.full || o.items.length) && (!f.firm || o.firm===f.firm) &&
      (!f.address || f.address===o.address) && (!f.status.length || f.status.includes(statuses[o.state])) &&
      within(o.created, f.created) && within(o.delivery, f.delivery) && matchText(name(o)+' '+o.comment,query));
    return result.sort((a,b)=>f.sort === 'Сначала старые' ? a.created.localeCompare(b.created) :
      f.sort === 'Сначала дорогие' ? sum(b.items)-sum(a.items) : b.created.localeCompare(a.created));
  }
  function thumbs(o) {
    const n = pieces(o);
    const photos = o.items.slice(0,5).map((p,i)=>Number(o.id)<=441 ? `img/orders/thumb${i+1}.png` : p.photo);
    return `<div class="thumbs">${photos.map(src=>`<img src="${src}" alt="">`).join('')}${n>photos.length && photos.length===5 ? `<span class="more"><b>+${n-5}</b></span>` : ''}</div>`;
  }
  function card(o, home = false) {
    const selecting = !home && picked, on = selecting && picked.has(o.id);
    const content = `<span class="order ${on?'ob-selected':''}">
      <span class="order-row"><span>${home?'':`<span class="muted">${o.firm}</span>`}${esc(name(o))}${home?`<span>${o.created.slice(2).split('-').reverse().join('.')}</span>`:''}</span>
      <span class="right">${home?'':`<span class="muted">${o.created.slice(2).split('-').reverse().join('.')}</span>`}<span class="${o.state?'':'teal'}">${status(o)}</span></span></span>
      <hr><span class="order-row"><span><span class="muted">Комментарий</span>${esc(o.comment||'—')}</span></span>
      <hr><span class="order-row"><span><span class="muted">Товаров</span>${pieces(o)} шт</span>
      <span class="right"><span class="muted">Сумма</span>${money(sum(o.items))}</span></span>
      ${o.items.length ? thumbs(o) : ''}</span>`;
    return btn(selecting?'pick':'open', (selecting ? box(on) : '')+content,'ob-card',o.id);
  }
  const home = $('#homeOrders'), homeChips = home.previousElementSibling;
  function refreshHome() {
    const index = $$('.chip', homeChips).indexOf($('.active',homeChips));
    $('#orderCount').textContent = orders.length;

    home.innerHTML = orders.filter(o=>o.state===index).map(o=>card(o,true)).join('') || '<p class="muted">Заявок пока нет</p>';
  }
  homeChips.addEventListener('click',()=>{refreshHome();home.scrollLeft=0;});
  function toolbar(selecting, size, all, right) {
    return `<div class="ob-row ob-tools">${selecting ?
      btn('cancel',icon('cancel')+'Выбрано: '+size,'ob-flex') + btn('all',all?'Снять выбор':'Выбрать все','teal') :
      btn('choose',icon('select')+'Выбрать','ob-flex') + right}</div>`;
  }
  function renderList() {
    const active = filters.status.length === 1 ? filters.status[0] : 'Все';
    const offset = $('.chips',list)?.scrollLeft || 0;
    list.innerHTML = `<div class="ob-head ob-row">${searching ?
      `<input type="search" aria-label="Поиск заявок" placeholder="Номер или комментарий" value="${esc(query)}">${btn('search','Отмена','teal')}` :
      `<h1 class="h1">Заявки</h1>${btn('search',icon('search'),'press','','Поиск заявок')}${btn('create',icon('new'),'back ob-new','','Новая заявка')}`}</div>
      <div class="chips bleed">${['Все',...statuses].map(s=>btn('state',s,'chip'+(s===active?' active':''),s)).join('')}</div>
      <div id="orderResults"></div>`;
    $('.chips',list).scrollLeft=offset;
    renderResults();
  }
  function renderResults() {
    const rows = filtered(), n = picked?.size;
    const active = filters.status.length>1 || filters.sort!==defaults().sort || filters.mine ||
      filters.full || filters.address || filters.firm || filters.delivery || filters.created;
    $('#orderResults').innerHTML = toolbar(picked,n,n>0 && n===rows.length,
      btn('filters','Фильтры '+icon('filters'),'ob-flex'+(active?' teal':''))) +
      `<div class="ob-stack">${rows.map(o=>card(o)).join('') || `<div class="cempty">Заявок не найдено</div>${btn('resetList','Сбросить фильтры','teal')}`}</div>`;
    $('nav',root).hidden=!!picked;
    $('#exportBar')?.remove();
    if (picked) root.insertAdjacentHTML('beforeend',`<div id="exportBar" class="ob-footer">${primary('export','Выгрузить в Excel · '+n,!n)}</div>`);
  }
  function refresh() { refreshHome(); renderList(); }

  // Вложенные экраны сохраняют прокрутку. Системное «Назад» сначала закрывает шторку.
  const page = () => $$('.ob-page',pages).at(-1);
  const stack = [];
  function push(kind) {
    if (stack.at(-1)===kind) return;
    (page() || list).inert = true;
    stack.push(kind);
    pages.insertAdjacentHTML('beforeend',`<section class="ob-page" data-kind="${kind}"></section>`);
    $('nav',root).hidden=true;
    if (!standalone) history.pushState({order:kind},'');
    if (kind === 'calc') {
      T.mountCalculators(page());
      $('[data-back]',page()).dataset.action = 'back';
    } else renderPage();
  }
  function back(fromHistory = false) {
    if (wrap.classList.contains('on')) { dismiss(); return; }
    if (!page()) {
      if (picked) { picked=null; renderResults(); }
      else T.switchTo('main');
      return;
    }
    if (!standalone && !fromHistory) { history.back(); return; }
    const leaving = page();
    const kind = stack.pop();
    if (reduced) leaving.remove();
    else {
      // При быстром возврате продолжаем с текущего положения страницы.
      leaving.style.setProperty('--exit-start', getComputedStyle(leaving).transform);
      leaving.classList.replace('ob-page','ob-leaving');
      leaving.inert=true;
      const exit = leaving.getAnimations().find(a=>a.animationName==='obOut');
      if (exit) exit.finished.then(()=>leaving.remove(),()=>leaving.remove());
      else leaving.remove();
    }
    (page() || list).inert = false;
    if (!page()) { current=null; picked=null; refresh(); }
    else if (kind !== 'calc' && stack.at(-1)==='detail') renderPage();

  }
  addEventListener('popstate', event => {
    if (device.dataset.screen!=='orders' || T.eatPop) return;
    event.stopImmediatePropagation();
    const modal=wrap.classList.contains('on');
    if (modal || page() || picked) {
      if (modal || !page()) history.pushState({order:stack.at(-1)},'');
      back(true);
      if (pendingNavigation) {
        const go=pendingNavigation;
        pendingNavigation=null;
        go();
      }
    } else { history.pushState({s:'main'},''); T.switchTo('main'); }
  },true);
  addEventListener('keydown',e=>{
    if (e.key==='Escape' && (wrap.classList.contains('on') || device.dataset.screen==='orders')) back();
  });
  let swipe;
  root.addEventListener('touchstart',e=>{
    const touch=e.touches[0];
    swipe=touch.clientX-device.getBoundingClientRect().left < 28 ? touch : null;
  },{passive:true});
  root.addEventListener('touchend',e=>{
    const end=e.changedTouches[0];
    if (swipe && end.clientX-swipe.clientX>90 && Math.abs(end.clientY-swipe.clientY)<60 && page()) back();
    swipe=null;
  });
  function open(id) {
    id=String(id);
    if (!byId(id)) return toast('Этой заявки нет в демоданных');
    if (current?.id===id && device.dataset.screen==='orders') return;
    if (device.dataset.screen!=='orders') T.switchTo('orders');
    if (T.eatPop) {
      document.addEventListener('tbm:history-ready',()=>open(id),{once:true});
      return;
    }
    current=byId(id);
    picked=null; tab=0; sort='По умолчанию';
    if (page()) { renderPage(); $('.pg-scroll',page()).scrollTop=0; }
    else push('detail');
  }
  function renderPage() {
    const target=page(), kind=stack.at(-1);
    const scroll=$('.pg-scroll',target)?.scrollTop || 0;
    const left=$('.chips',target)?.scrollLeft || 0;
    const [content,footer] = kind==='filters' ? filterPage() : kind==='checkout' ? checkoutPage() :
      current.state ? sentPage() : detailPage();
    target.innerHTML=`<div class="pg-scroll">${content}</div><div class="ob-footer ${kind==='detail'&&!current.state?'ob-border':''}">${footer}</div>`;
    $('.pg-scroll',target).scrollTop=scroll;
    if ($('.chips',target)) $('.chips',target).scrollLeft=left;
  }
  function header() {
    return `<header class="ob-row ob-title">${btn('back',icon('back'),'back','','Назад')}
      <div>Заявка ${esc(name(current))}<small>${current.firm} · ${fmt(current.created)}</small></div>
      ${btn('menu',icon('menu'),'back','','Действия')}</header>`;
  }
  const visible = () => current.items.filter(p=>p.type===tab);
  function item(p, readOnly=false) {
    const i=current.items.indexOf(p), on=picked?.has(p);
    const next=Math.ceil(p.qty/p.pack)*p.pack;
    const controls = readOnly ? `<span>${p.qty} шт</span>` : `<div class="qty">
      <button class="qty-b" data-action="minus" data-value="${i}" aria-label="Меньше" ${p.qty<=1?'disabled':''}>${icon('minus')}</button>
      <span class="qty-v">${p.qty}</span>${btn('plus',icon('plus'),'qty-b',i,'Больше')}</div>`;
    return `<div class="ob-item-wrap" ${picked?`data-action="pick" data-value="${i}" role="checkbox" aria-checked="${on}" tabindex="0"`:''}>
      ${picked ? box(on) : ''}<div class="ob-item ob-panel ${on?'ob-selected':''}">
      <img class="ob-photo" src="${p.photo}" alt="">
      <div class="ob-info"><small>Арт. ${esc(p.art)}</small><p>${esc(p.name)}</p>
      <div class="ob-row ob-price"><div><small>${money(p.price)}/шт</small><b>${money(p.price*p.qty)}</b></div>${controls}</div>
      ${!readOnly && p.pack>1 ? `<div class="ob-pack">Упаковка ${p.pack} шт ${next>p.qty?' · '+btn('roundOne','Округлить до '+next,'teal',i):''}</div>`:''}</div></div></div>`;
  }
  function detailPage() {
    const o=current, items=visible();
    if (sort==='По названию') items.sort((a,b)=>a.name.localeCompare(b.name,'ru'));
    if (sort==='По стоимости') items.sort((a,b)=>b.qty*b.price-a.qty*a.price);
    const chips=types.map((s,i)=>[s,i,o.items.filter(p=>p.type===i).length]).filter(row=>row[2]);
    const content=header()+btn('comment',`<span><span class="muted">${o.comment ? 'Комментарий' : 'Добавить комментарий'}</span>${esc(o.comment)}</span>${icon('edit')}`,'ob-comment ob-row ob-panel')+
      `<div class="ob-row ob-section"><h2 class="sheet-title">Состав заявки</h2>${btn('add',icon('add')+'Дополнить','ob-add ob-flex press')}</div>
      ${chips.length>1 ? `<div class="chips bleed">${chips.map(([s,i,n])=>btn('type',s+' · '+n,'chip'+(i===tab?' active':''),i)).join('')}</div>`:''}
      ${items.length ? toolbar(picked,picked?.size,items.every(p=>picked?.has(p)),btn('sort',icon('sort')+'Сортировка','ob-flex')) : ''}
      <div class="ob-stack">${items.map(p=>item(p)).join('') || '<div class="cempty">Добавьте товары в заявку</div>'}</div>`;
    const actions = [['duplicate','Копировать'],['move','Перенести'],['round','Округлить'],['delete','Удалить']];
    const footer = picked ? `<div class="ob-row ob-bulk">${actions.map(([key,s])=>btn(key,icon(key)+s,key==='delete'?'ob-danger':'')).join('')}</div>` :
      `<div class="ob-total"><b>${money(sum(o.items))}</b> ${stats(o)}</div>${primary('checkout','Перейти к оформлению',!items.length)}`;
    return [content,footer];
  }

  // Шторки, списки выбора и редактирование.
  let returnFocus;
  function sheet(title, html, sub='', small=false) {
    const opening=wrap.hidden || !wrap.classList.contains('on');
    if (opening) returnFocus=document.activeElement;
    body.innerHTML=`<div class="ob-row"><div><h2 class="sheet-title" id="sheetHeading">${esc(title)}</h2>${sub?`<p class="muted">${esc(sub)}</p>`:''}</div>${small?btn('clearChoice','Сбросить','teal'):''}</div>${html}`;
    body.classList.toggle('ob-small',small);
    body.scrollTop=0;
    $('.sheet',wrap).style.removeProperty('--drag');
    wrap.hidden=false;
    wrap.classList.remove('closing');
    void wrap.offsetWidth;
    wrap.classList.add('on');
    const focus=$('input, textarea, button',body);
    focus?.focus({preventScroll:true});
    $$('.screen.on').forEach(el=>el.inert=true);
  }
  function dismiss(afterClose) {
    if (!wrap.classList.contains('on')) return;
    wrap.classList.remove('on');
    wrap.classList.add('closing');
    $('#'+device.dataset.screen).inert=false;
    returnFocus?.focus({preventScroll:true});
    const finish = () => {
      if (!wrap.classList.contains('closing')) return;
      wrap.hidden=true;
      wrap.classList.remove('closing');
      body.innerHTML='';
      afterClose?.();
    };
    const slide = $('.sheet',wrap).getAnimations().find(a=>a.transitionProperty==='transform');
    if (slide && !reduced) slide.finished.then(finish,()=>{});
    else finish();
  }
  let dragY;
  wrap.addEventListener('pointerdown',e=>{
    if (!e.target.closest('.sheet-grab,.sheet-body > .ob-row:first-child') || e.target.closest('button')) return;
    dragY=e.clientY;
    wrap.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener('pointermove',e=>{
    if (dragY==null) return;
    wrap.classList.add('dragging');
    $('.sheet',wrap).style.setProperty('--drag',Math.max(0,e.clientY-dragY)+'px');
  });
  function endDrag(e) {
    if (dragY==null) return;
    wrap.classList.remove('dragging');
    if (e.clientY-dragY>75) dismiss();
    $('.sheet',wrap).style.removeProperty('--drag');
    dragY=null;
  }
  wrap.addEventListener('pointerup',endDrag);
  wrap.addEventListener('pointercancel',endDrag);
  const group = rows => `<div class="ob-panel ob-group">${rows.join('')}</div>`;
  const option = (action,title,ic='',sub='',value='',cls='') => btn(action,
    (ic?icon(ic):'')+`<span>${esc(title)}${sub?`<small>${esc(sub)}</small>`:''}</span>`+(sub?icon('arrow'):''),'ob-option '+cls,value);
  function menu() {
    const rows = [
      option('rename','Переименовать заявку','rename'),
      option('choose','Выбрать позиции','choose'),
      option('roundAll','Округлить всё до упаковок','box'),
      option('clone','Скопировать и открыть копию','copy'),
      option('copyAll','Скопировать товары в другую заявку','copy-to'),
      option('export','Выгрузить в Excel','excel')
    ];
    sheet('Заявка '+name(current),group(current.state?rows.slice(3):rows)+
      (current.state?'':group([option('remove','Удалить заявку','trash','','','ob-danger')])),current.firm+' · '+positions(current.items.length));
  }
  function addSheet() {
    sheet('Добавить товары',btn('lookup',icon('insert')+'Товар, артикул, расчёт'+icon('scan'),'ob-lookup ob-flex')+
      group([option('from','Из другой заявки','copy','Выбрать заявку и позиции'),
        option('calc','Рассчитать в калькуляторе','calculator','Створки, фасады, ящики, краски')]));
  }
  function searchProducts(q) {
    $('#obProducts').innerHTML=products.map((p,i)=>matchText(p.art+' '+p.name,q) ?
      btn('product',`<img class="req-ph" src="${p.photo}" alt=""><span>${esc(p.name)}<small>${esc(p.art)} · ${money(p.price)}</small></span>`,'ob-option',i) : '').join('') || '<p class="cempty">Товар не найден</p>';
  }
  let applyChoice;
  function options(title,values,value,apply) {
    applyChoice=apply;
    sheet(title,group(values.map(s=>btn('option',esc(s)+(value===s?box(true):''),'ob-option ob-row',s))));
  }
  let transfer;
  function chooseOrder(mode, items=[]) {
    const source=mode==='from';
    transfer={mode,items};
    const targets=orders.filter(o=>o!==current && o.firm===current.firm && (source?o.items.length:!o.state));
    const rows=targets.map(o=>option('target',name(o),'',positions(o.items.length)+' · '+money(sum(o.items)),o.id));
    if (!source) rows.unshift(option('target','Новая заявка','insert','','new'));
    sheet(source?'Из другой заявки':'В какую заявку', rows.length ? group(rows) : '<p class="muted">Нет других заявок с товарами</p>');
  }
  function target(id) {
    if (transfer.mode==='from') {
      transfer.items=byId(id).items;
      selected.clear();
      sheet(name(byId(id)),group(transfer.items.map((p,i)=>btn('sourceItem',box(false)+esc(p.name)+' · '+p.qty+' шт','ob-option',i)))+primary('import','Добавить в заявку',true));
      return;
    }
    const to=id==='new' ? create(null,current.firm) : byId(id);
    append(to,transfer.items);
    if (transfer.mode==='move') removePicked();
    picked=null; dismiss(); renderPage(); refreshHome();
    toast('Добавлено в '+name(to),{label:'Открыть',fn:()=>open(to.id)});
  }
  function removePicked() {
    current.items=current.items.filter(p=>!picked.has(p));
    if (!visible().length) tab=current.items[0]?.type || 0;
  }
  function round(items,keepSelection=false) {
    for (const p of items) p.qty=Math.ceil(p.qty/p.pack)*p.pack;
    if (!keepSelection) picked=null;
    renderPage(); refreshHome();
  }

  // Фильтры (772:10612), мультивыбор и период (772:10867, 772:10668).
  const labels={firm:'Фирма',status:'Статус',address:'Адрес доставки',created:'Дата создания',delivery:'Дата доставки',sort:'Сортировка'};
  const choices={firm:firms,address:addresses,sort:['Сначала новые','Сначала старые','Сначала дорогие']};
  function period([a,b],year=true) {
    if (a===b) return fmt(a,year);
    const start = a.slice(0,7)===b.slice(0,7) ? date(a).getDate() : fmt(a,a.slice(0,4)!==b.slice(0,4));
    return start+'–'+fmt(b,year);
  }
  function field(key,title,value,clear=false) {
    return `<div class="ob-field">${btn('field',value?`<small>${title}</small>${esc(value)}`:`<span class="muted">${title}</span>`,'',key)}
      ${clear && value ? btn('clear',icon('clear'),'',key,'Очистить '+title) : icon('down')}</div>`;
  }
  function filterPage() {
    const n=filtered(draft).length;
    const toggles = [['mine','Только мои заявки'],['full','Скрыть пустые']].map(([key,title])=>
      btn('toggle',title+`<span role="switch" aria-checked="${!!draft[key]}">${icon('toggle')}</span>`,'ob-option ob-row',key));
    const fields=Object.entries(labels).map(([key,label])=>{
      let value=draft[key];
      if (key==='status') value=value.join(', ');
      else if (value && ['created','delivery'].includes(key)) value=period(value);
      return field(key,label,value,key!=='sort');
    });
    return [`<header class="ob-row ob-filter-head">${btn('back',icon('close'),'back','','Закрыть')}Фильтры${btn('reset','Сбросить','teal')}</header>
      ${group(toggles)}<div class="ob-fields ob-stack">${fields.join('')}</div>`,primary('apply','Показать '+count(n,'заявку','заявки','заявок'))];
  }
  let key, selection, month, anchor, quick;
  function showStatuses() {
    sheet(labels.status,`<div class="ob-status">${statuses.map(s=>btn('status',box(selection.includes(s),'tick')+s,'ob-option',s)).join('')}</div>`+primary('accept','Выбрать'),'',true);
  }
  const monthStart=d=>new Date(d.getFullYear(),d.getMonth(),1,12);
  function calendar() {
    const start=iso(month), end=iso(new Date(month.getFullYear(),month.getMonth()+1,0));
    const offset=(month.getDay()+6)%7, length=date(end).getDate();
    const [a,b]=selection || [];
    const days=Array.from({length},(_,i)=>{
      const day=start.slice(0,8)+String(i+1).padStart(2,'0');
      const classes=[day===today?'today':'',day===a?'first':'',day===b?'last':'',day>=a&&day<=b?'range':''].join(' ');
      return `<button data-action="day" data-value="${day}" class="${classes}" ${key==='created'&&day>today?'disabled':''}><span>${i+1}</span></button>`;
    });
    const presets=['Сегодня','Неделя','Месяц','Этот год'];
    const heading=month.toLocaleDateString('ru',{month:'long'})+' '+month.getFullYear();
    sheet(labels[key],`<div class="ob-presets">${presets.map((s,i)=>btn('quick',s,quick===i?'active':'',i)).join('')}</div>
      <div class="ob-row ob-month">${btn('month',icon('prev'),'','-1','Предыдущий месяц')}<span>${heading}</span>
      <button data-action="month" data-value="1" aria-label="Следующий месяц" ${key==='created'&&end>=today?'disabled':''}>${icon('next')}</button></div>
      <div class="ob-grid">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(s=>'<small>'+s+'</small>').join('')}${'<i></i>'.repeat(offset)}${days.join('')}</div>
      <p class="muted">Нажмите на начало и конец периода. Для одного дня — нажмите дату один раз.</p>
      ${primary('accept',a?'Выбрать '+period(selection,false):'Выбрать')}`,'',true);
  }
  function preset(i) {
    const d=date(today);
    if (i===1) d.setDate(d.getDate()-6);
    if (i===2) d.setDate(1);
    if (i===3) d.setMonth(0,1);
    selection=[iso(d),today]; month=monthStart(date(today)); quick=i; anchor=null; calendar();
  }
  function editField(k) {
    key=k;
    if (stack.at(-1)==='checkout') {
      const pickup=checkout.pickup;
      const values=k==='payment'?['По счёту','Картой онлайн']:pickup?pickupPoints:addresses;
      const prop=k==='payment'?k:pickup?'point':'address';
      options(k==='payment'?'Оплата':pickup?'Пункт самовывоза':labels.address,values,checkout[prop],s=>{checkout[prop]=s;renderPage();});
    } else if (k==='status') {
      selection=[...draft.status]; showStatuses();
    } else if (choices[k]) {
      options(labels[k], choices[k],draft[k],s=>{draft[k]=s;renderPage();});
    } else {
      selection=draft[k]; month=monthStart(date(selection?.[0] || today)); anchor=quick=null; calendar();
    }
  }

  // Оформление (773:11308), отправленная и выполненная заявки (773:11358, 773:11471).
  const pickupPoints=['Москва, склад ТБМ','Мытищи, склад ТБМ'];
  function preview(o, showCount=false) {
    const photos=o.items.slice(0,3).map(p=>p.photo);
    if (showCount && o.id==='441' && o.items[0]?.art===lock.art && o.items[1]?.art===blocker.art) photos.splice(0,3,blocker.photo,hinge.photo,hinge.photo);
    return `<span class="ob-preview">${photos.map(src=>`<img src="${src}" alt="">`).join('')}${showCount?`<b>${pieces(o)}</b>`:''}</span>`;
  }
  function checkoutPage() {
    const c=checkout, o=current;
    return [header()+`<div class="ob-row ob-panel ob-summary"><div><b class="sheet-title">${money(sum(o.items))}</b><p class="muted">${stats(o)}</p></div>${preview(o,true)}</div>
      <div class="ob-method ob-panel">${['Доставка','Самовывоз'].map((s,i)=>btn('method',s,+c.pickup===i?'active':'',i)).join('')}</div>
      <div class="ob-checkout ob-stack">${field('address',c.pickup?'Пункт самовывоза':'Адрес доставки',c.pickup?c.point:c.address)}
      ${field('payment','Оплата',c.payment)}
      <textarea maxlength="500" placeholder="Комментарий для менеджера" aria-label="Комментарий для менеджера">${esc(c.note)}</textarea></div>`,
      primary('send','Отправить заявку')];
  }
  function invoiceCard(b) {
    const pay=b.status==='Ждёт оплаты';
    const color=pay?'orange':b.status==='На комплектации'?'teal':b.status==='Передан клиенту'?'muted':'';
    return `<article class="ob-panel ob-bill">
      ${btn('bill',`<span class="ob-row">№ ${b.id}<span class="${color}">${b.status}</span></span>
        <span class="ob-row"><span><span class="muted">${b.n?'Товары':'Доставка'}</span>${b.n?positions(b.n):'ул. Суворова, 46'}</span>
        <span class="right"><span class="muted">Сумма</span>${money(b.amount)}</span></span>
        ${b.n?`<span class="ob-photos">${[lock,blocker,hinge].map(p=>`<img src="${p.photo}" alt="">`).join('')}</span>`:''}`,'ob-stack',b.id)}
      ${pay?`<div class="ob-flex">${btn('pay','Оплатить онлайн','btn-main',b.id)}${btn('share',icon('share'),'back',b.id,'Поделиться')}</div>`:''}</article>`;
  }
  function sentPage() {
    const o=current;
    const detail=(s,t)=>`<div class="ob-option"><span><span class="muted">${s}</span>${esc(t)}</span></div>`;
    return [header()+`<div class="ob-sent">
      <h2>Счета</h2><div class="ob-stack">${o.invoices.map(invoiceCard).join('') || '<p class="muted">Заявка принята. Счета появятся после обработки.</p>'}</div>
      <h2>Состав</h2>${btn('contents',preview(o)+`<span><span class="muted">${positions(o.items.length)}</span>${money(sum(o.items))}</span>`+icon('right'),'ob-panel ob-option')}
      <h2>Детали</h2>${group([detail('Комментарий',o.comment||'—'),detail('Получение',(o.pickup?'Самовывоз, ':'Доставка, ')+o.address.replace('Москва, ','')),detail('Оплата',o.payment||'По счёту'),o.note?detail('Комментарий для менеджера',o.note):''])}
      ${o.done?`<h2>После доставки</h2><div class="ob-stack">${btn('doc','<span><span class="muted">Документы</span>УПД № 8841 от 28.11.2026</span>'+icon('right'),'ob-option ob-panel')}${btn('claim','<span><span class="muted">Если что-то не так</span>Оформить рекламацию</span>'+icon('right'),'ob-option ob-panel')}</div>`:''}</div>`,
      btn('clone',icon('repeat')+'Повторить заявку','btn-main ob-repeat ob-flex')];
  }
  function send() {
    if (current.state) return;
    Object.assign(current,checkout,{state:1,address:checkout.pickup?checkout.point:checkout.address});
    back();
    refreshHome();
    toast('Заявка принята');
  }
  function leaveDetail(next) {
    if (standalone) {back();next();return;}
    pendingNavigation=next;
    back();
  }
  let pendingNavigation;
  function invoice(id) {
    if (T.invoices) {
      leaveDetail(()=>{T.switchTo('invoices'); T.invoices.open(id);});
      return;
    }
    const o=orders.find(o=>o.invoices.some(b=>b.id===+id));
    const b=o.invoices.find(b=>b.id===+id);
    sheet('Счёт № '+id, `<p>${b.status}</p><p>${b.n?positions(b.n):'Доставка'} · ${money(b.amount)}</p>`+
      btn('dismiss','Закрыть','btn-main'), 'Заявка '+name(o));
  }

  // Excel XML Spreadsheet 2003. Тип String сохраняет артикулы и комментарии как текст.
  function exportRows(rows) {
    const data=[['Заявка','Фирма','Дата','Статус','Комментарий','Раздел','Артикул','Наименование','Количество','Цена','Сумма']];
    for (const o of rows) {
      const head=[name(o),o.firm,o.created,status(o),o.comment];
      if (!o.items.length) data.push(head);
      for (const p of o.items) data.push([...head,types[p.type],p.art,p.name,p.qty,p.price,+(p.price*p.qty).toFixed(2)]);
    }
    const xml=data.map(row=>'<Row>'+row.map(v=>`<Cell><Data ss:Type="${typeof v==='number'?'Number':'String'}">${esc(v)}</Data></Cell>`).join('')+'</Row>').join('');
    const file=new Blob(['<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?>',
      '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Заявки"><Table>',
      xml,'</Table></Worksheet></Workbook>'],{type:'application/vnd.ms-excel'});
    const a=document.createElement('a');
    a.download='Заявки.xml'; a.href=URL.createObjectURL(file); a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }

  function toggle(set,v) { if (set.has(v)) set.delete(v); else set.add(v); }
  function updateSelection() { if (current) renderPage(); else renderResults(); }
  // Без модуля счетов доступна сводка из карточек заявок.
  function refreshInvoiceList() {
    const target=$('#invoiceList');
    if (!target || T.invoices) return;
    if ($('#invoiceCount')) $('#invoiceCount').textContent = orders.flatMap(o=>o.invoices).length;
    target.classList.add('ob-invoice-list');
    target.innerHTML='<h1 class="h1">Счета</h1><div class="ob-stack">'+orders.flatMap(o=>o.invoices).map(invoiceCard).join('')+'</div>';
  }
  function onTab(section) {
    if (section==='orders') refresh();
    if (section==='invoices') refreshInvoiceList();
  }
  function act(action,v,el) {
    const n=Number(v);
    switch(action) {
      case 'open': open(v); break;
      case 'back': back(); break;
      case 'dismiss': dismiss(); break;
      case 'search':
        searching=!searching; query=''; picked=null; renderList();
        if (searching) $('input',list).focus();
        break;
      case 'state':
        filters.status=v==='Все'?[]:[v]; picked=null; renderList();
        $('.active',list).scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced?'instant':'smooth'});
        break;
      case 'create': {
        picked=null; renderResults();
        open(create().id);
        const detail = page();
        const entered = detail.getAnimations().find(a=>a.animationName==='obIn');
        const showProducts = () => {
          if (page()===detail && device.dataset.screen==='orders' && wrap.hidden) addSheet();
        };
        if (entered && !reduced) entered.finished.then(showProducts,()=>{});
        else showProducts();
        break;
      }
      case 'filters': draft={...filters}; push('filters'); break;
      case 'resetList': query=''; searching=false; filters=defaults(); picked=null; renderList(); break;
      case 'reset': draft=defaults(); renderPage(); break;
      case 'apply': filters=draft; back(); list.scrollTop=0; break;
      case 'toggle': draft[v]=!draft[v]; renderPage(); break;
      case 'field': editField(v); break;
      case 'clear': if (v==='status') draft.status=[]; else delete draft[v]; renderPage(); break;
      case 'option': dismiss(); applyChoice(v); break;
      case 'status':
        selection=selection.includes(v)?selection.filter(x=>x!==v):[...selection,v];
        showStatuses(); break;
      case 'clearChoice':
        if (key==='status') {selection=[];showStatuses();}
        else {selection=quick=anchor=null; calendar();}
        break;
      case 'month': month.setMonth(month.getMonth()+n); calendar(); break;
      case 'quick': preset(n); break;
      case 'day':
        quick=null;
        if (!anchor) {anchor=v;selection=[v,v];}
        else {selection=[anchor,v].sort();anchor=null;}
        calendar(); break;
      case 'accept':
        if (selection) draft[key]=selection; else delete draft[key];
        dismiss(); renderPage(); break;
      case 'choose': dismiss(); picked=new Set(); updateSelection(); break;
      case 'cancel': picked=null; updateSelection(); break;
      case 'pick': toggle(picked,current?current.items[n]:v); updateSelection(); break;
      case 'all': {
        const scope=current?visible():filtered().map(o=>o.id);
        const all=scope.every(o=>picked.has(o));
        for (const x of scope) {if (all) picked.delete(x); else picked.add(x);}
        updateSelection(); break;
      }
      case 'type': tab=n; renderPage(); $('.active',page()).scrollIntoView({block:'nearest',inline:'nearest'}); break;
      case 'sort': options('Сортировка',['По умолчанию','По названию','По стоимости'],sort,s=>{sort=s;renderPage();}); break;
      case 'plus': case 'minus': {
        const p=current.items[n];
        p.qty=Math.max(1,p.qty+(action==='plus'?1:-1));
        renderPage();
        const q=$(`[data-action="plus"][data-value="${n}"]`,page()).previousElementSibling;
        q.classList.add(action==='plus'?'up':'down');
        refreshHome(); break;
      }
      case 'roundOne': round([current.items[n]],true); break;
      case 'roundAll': dismiss(); round(current.items); break;
      case 'round': if (picked.size) round(picked); break;
      case 'menu': menu(); break;
      case 'comment': case 'rename': {
        const title=action==='rename'?'Переименовать заявку':'Комментарий';
        sheet(title,`<input aria-label="${title}" maxlength="${action==='rename'?28:150}" value="${esc(action==='rename'?name(current):current.comment)}">`+
          btn(action==='rename'?'saveName':'saveComment','Сохранить','btn-main'));
        $('input',body).select(); break;
      }
      case 'saveName': case 'saveComment': {
        const value=$('input',body).value.trim();
        if (action==='saveName' && !value) return toast('Введите номер заявки');
        current[action==='saveName'?'number':'comment']=value;
        dismiss(); renderPage(); refreshHome(); break;
      }
      case 'clone': {
        dismiss();
        const copy=create(current);
        for (const p of copy.items) {
          const product=products.find(x=>x.art===p.art);
          if (product) p.price=product.price;
        }
        open(copy.id); refreshHome(); toast('Создана копия заявки'); break;
      }
      case 'delete': case 'remove':
        if (action==='delete' && !picked.size) break;
        sheet(action==='remove'?'Удалить заявку?':'Удалить выбранные позиции?',
          btn(action==='remove'?'confirmRemove':'confirmDelete','Удалить','btn-main ob-red')+btn('dismiss','Отмена','ob-center')); break;
      case 'confirmDelete': dismiss(); removePicked(); picked=null; renderPage(); refreshHome(); break;
      case 'confirmRemove': dismiss(); orders.splice(orders.indexOf(current),1); back(); break;
      case 'export': dismiss(); exportRows(current?[current]:filtered().filter(o=>picked.has(o.id))); break;
      case 'add': addSheet(); break;
      case 'lookup':
        sheet('Добавить товары','<input type="search" aria-label="Товар или артикул" placeholder="Товар или артикул"><div id="obProducts" class="ob-group"></div>');
        searchProducts(''); break;
      case 'product': append(current,[products[n]]); tab=0; dismiss(); renderPage(); refreshHome(); toast('Товар добавлен'); break;
      case 'from': chooseOrder(action); break;
      case 'copyAll': chooseOrder(action,current.items); break;
      case 'duplicate': case 'move': if (picked.size) chooseOrder(action,[...picked]); break;
      case 'target': target(v); break;
      case 'sourceItem':
        toggle(selected,transfer.items[n]); $('i',el).outerHTML=box(selected.has(transfer.items[n]));
        $('[data-action="import"]',body).disabled=!selected.size; break;
      case 'import': append(current,selected); tab=[...selected][0].type; dismiss(); renderPage(); refreshHome(); break;
      case 'calc': {
        const source = page();
        dismiss(()=>{
          if (source===page() && device.dataset.screen==='orders') push('calc');
        });
        break;
      }
      case 'checkout':
        checkout={address:current.address,point:pickupPoints[0],payment:'По счёту',pickup:false,note:''};
        picked=null; push('checkout'); break;
      case 'method': checkout.pickup=!!n; renderPage(); break;
      case 'send': send(); break;
      case 'contents': sheet('Состав заявки',current.items.map(p=>item(p,true)).join('')); break;
      case 'bill': invoice(v); break;
      case 'share':
        if (!navigator.clipboard) return toast('Счёт № '+v);
        navigator.clipboard.writeText('Счёт № '+v).then(()=>toast('Номер счёта скопирован'),()=>toast('Счёт № '+v)); break;
      case 'pay': toast('Онлайн-оплата недоступна в прототипе'); break;
      case 'doc': case 'claim': toast('Этот экран соберём в следующей итерации'); break;
    }
  }
  for (const container of [root,home,wrap,$('#invoiceList')].filter(Boolean)) {
    container.addEventListener('click',e=>{
      const control=e.target.closest('[data-action]');
      if (control) act(control.dataset.action,control.dataset.value,control);
    });
  }
  list.addEventListener('input',e=>{query=e.target.value;renderResults();});
  body.addEventListener('input',e=>{if ($('#obProducts')) searchProducts(e.target.value);});
  pages.addEventListener('input',e=>{if (e.target.matches('textarea')) checkout.note=e.target.value;});
  pages.addEventListener('keydown',e=>{
    if (e.target.matches('[role="checkbox"]') && ['Enter',' '].includes(e.key)) { e.preventDefault(); e.target.click(); }
  });
  document.addEventListener('tbm:home',()=>{
    stack.length=0; pages.innerHTML=''; list.inert=false; picked=current=null; dismiss(); refresh();
  });
  // Если отдельный модуль счетов не подключён, показываем историю по заявкам.
  function purchaseHistory() {
    return orders.filter(o=>o.firm===firms[0] && o.state).map(o=>({
      firm:0,order:o.id,orderDate:o.created,lines:o.items
    }));
  }
  T.orders={has:id=>!!byId(id),open,onTab,drafts,addProduct,addProducts,purchaseHistory};
  refresh();
  document.addEventListener('DOMContentLoaded',refreshInvoiceList);
})();
