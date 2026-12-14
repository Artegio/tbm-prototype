// Мои товары · 778:10477. Как и в заявках, изменения живут до перезагрузки.
(() => {
  const T = window.TBM, root = document.querySelector('#goods');
  const $ = s => root.querySelector(s);
  const pages = $('#goodsPages'), search = $('input'), rows = $('#goodsRows');
  const icon = (name, dir = 'orders') => `<img src="img/${dir}/${name}.svg" alt="">`;
  const btn = (key, text, cls = '', label = '') =>
    `<button data-g="${key}" class="${cls}" ${label ? `aria-label="${label}"` : ''}>${text}</button>`;
  const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const rub = n => n.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₽';
  const date = (d, short=false) => new Date(d+'T12:00:00').toLocaleDateString('ru',
    {day:'numeric', month:short?'short':'long'}).replace('.','');
  const plural = new Intl.PluralRules('ru');
  const count = (n, one, few, many) => n+' '+({one,few}[plural.select(n)] || many);
  const firm = document.querySelector('.firm-name').textContent.trim();

  // Группируем строки демосчетов основной фирмы по артикулу.
  const items = new Map();
  const bills = T.invoices?.all ?? T.orders.purchaseHistory();
  for (const bill of bills) {
    if (bill.firm !== 0 || bill.st === 'cancel') continue;
    for (const line of bill.lines) {
      if (line.service) continue;
      const {art, name, img = line.photo, price, qty} = line;
      const handle = window.CATALOG_HANDLES.find(h => h.art === art);
      if (!items.has(art)) items.set(art, {
        art, name, photo:art==='V02020202' ? 'img/orders/lock.png' : img,
        price:handle?.price ?? price, id:handle?.id ?? art, type:0, purchases:[],
        brand:handle?.brand || (name.includes('ECO') ? 'ECO' : 'ТБМ'),
        category:handle ? 'Ручки оконные' : 'Фурнитура для окон',
        stock:handle ? handle.stock > 0 : art !== '270042'
      });
      // Один артикул может встречаться в счёте несколько раз по разным ценам.
      const purchases = items.get(art).purchases;
      const same = purchases.find(x=>x.bill===bill);
      if (same) {
        same.price = (same.price * same.qty + price * qty) / (same.qty + qty);
        same.qty += qty;
      } else purchases.push({date:bill.orderDate || bill.date, qty, price, bill});
    }
  }
  // Распил в прототипе оформляют отдельными позициями, вне товарных счетов.
  for (const [length,price,qty] of [[120,450,4],[80,320,6],[60,250,2]]) {
    const art = 'РП-'+length;
    items.set(art,{id:art,art,name:'Распил профиля на отрезки '+length+' см',photo:'img/orders/thumb3.png',
      type:2,price,brand:'ТБМ',category:'Распил профиля',stock:true,purchases:[{date:'2026-11-26',price,qty}]});
  }
  const products = [...items.values()];
  for (const p of products) {
    p.purchases.sort((a,b)=>b.date.localeCompare(a.date));
    p.last = p.purchases[0];
  }
  document.querySelector('#goodsCount').textContent = products.length;
  const cart = new Map(), selected = new Set();
  let type = 0, picking = false, current, qty, draft;
  const sorts = ['По дате заказа','Часто покупаю','Сначала дешевле','Сначала дороже'];
  const defaults = () => ({stock:false,category:[],brand:[],min:'',max:'',sort:sorts[0]});
  let filter = defaults();
  function visible(f = filter) {
    const words = search.value.toLowerCase().trim().split(/\s+/);
    const list = products.filter(p => p.type === type && (!f.stock || p.stock) &&
      (!f.category.length || f.category.includes(p.category)) && (!f.brand.length || f.brand.includes(p.brand)) &&
      p.price >= +f.min && (!f.max || p.price <= +f.max) &&
      words.every(w=>[p.art,p.name,p.alias || ''].join(' ').toLowerCase().includes(w)));
    return list.sort((a,b) => {
      if (f.sort===sorts[1]) return b.purchases.length-a.purchases.length;
      if (f.sort===sorts[2]) return a.price-b.price;
      if (f.sort===sorts[3]) return b.price-a.price;
      return b.last.date.localeCompare(a.last.date);
    });
  }
  const step = (n, large=false) => {
    const dir = large ? 'orders' : 'goods';
    return `<div class="qty">${btn('minus',icon('minus',dir),'qty-b','Уменьшить количество')}
      <span class="qty-v">${n}</span>${btn('plus',icon('plus',dir),'qty-b','Увеличить количество')}</div>`;
  };
  const request = (large=false) => btn('request',icon(large?'request':'add','goods'),'g-add press','Добавить в заявку');
  const photo = p => `<img class="g-photo" src="${p.photo}" alt="">`;
  function card(p, basket=false) {
    const n = cart.get(p), checked = selected.has(p);
    return `<article data-art="${p.art}" class="g-card ob-panel ${checked?'g-picked':''}">
      ${photo(p)}<div class="g-detail">
      ${btn('history',`<small>Арт. ${escape(p.alias || p.art)}</small>${escape(p.name)}`,'g-name')}
      <div class="ob-row g-buy"><div><small>${n ? rub(p.price)+'/шт' : 'за шт'}</small>
        <strong>${rub(p.price*(n||1))}</strong></div>
        <div class="ob-flex">${n ? step(n) : btn('add','В корзину','g-cart press')}${basket?'':request()}</div></div>
      <div class="g-past"><small>Брали ${date(p.last.date,true)} · ${p.last.qty} шт  ·</small>
        ${btn('history','История','g-link')}</div></div>
      ${picking && !basket ? btn('pick',`<i class="ob-box ${checked?'checked':''}">${checked?icon('check'):''}</i>`,'g-pick','Выбрать '+p.art):''}
    </article>`;
  }
  function render() {
    const list = visible();
    $('.ob-tools').innerHTML = picking ?
      btn('cancel','Отмена')+btn('all',selected.size===list.length?'Снять выбор':'Выбрать все') :
      btn('select',icon('select')+'Выбрать','ob-flex') +
      btn('filters','Фильтры'+icon('filters'),'ob-flex'+(JSON.stringify(filter)!==JSON.stringify(defaults())?' g-link':''));
    rows.innerHTML = list.map(p=>card(p)).join('') || `<div class="g-empty">Ничего не найдено${btn('reset','Сбросить поиск и фильтры','g-link')}</div>`;
    $('.tabbar').hidden = picking;
    $('#goodsBatch')?.remove();
    if (picking) root.insertAdjacentHTML('beforeend',`<div id="goodsBatch" class="ob-footer ob-border">
      <button class="btn-main" data-g="batch" ${selected.size?'':'disabled'}>В корзину · ${selected.size}</button></div>`);
  }
  function page(kind, body, footer='') {
    const updating = !!$('[data-kind="'+kind+'"]');
    pages.innerHTML = `<section class="ob-page ${updating?'g-update':''}" data-kind="${kind}"><div class="pg-scroll">${body}</div>
      ${footer ? `<div class="ob-footer">${footer}</div>`:''}</section>`;
    $('#goodsList').inert = $('.tabbar').inert = true;
  }
  function close() {
    if ($('dialog')) {
      $('dialog').remove();
      $('.ob-page').inert=false;
      return;
    }
    const leaving=$('.ob-page');
    if (leaving && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      leaving.inert=true;
      leaving.classList.remove('g-update');
      leaving.classList.replace('ob-page','ob-leaving');
      leaving.addEventListener('animationend',()=>leaving.remove(),{once:true});
    } else pages.replaceChildren();
    $('#goodsList').inert = $('.tabbar').inert = false;
  }
  function dialog(title, body) {
    const el = document.createElement('dialog');
    el.innerHTML = `<div class="ob-row"><h2>${title}</h2>${btn('back',icon('close'),'back','Закрыть')}</div>${body}`;
    $('.ob-page').inert=true;
    pages.append(el);
    el.show();
  }
  const back = btn('back',icon('prev'),'back','Назад');
  function basket() {
    page('basket',`<header class="ob-flex ob-title">${back}Корзина · Мои товары</header>
      <div class="ob-stack">${[...cart.keys()].map(p=>card(p,true)).join('') || 'Корзина пуста'}</div>`,
      `<div class="ob-row"><strong>Итого</strong><strong>${rub([...cart].reduce((s,[p,n])=>s+n*p.price,0))}</strong></div>`);
  }
  function setCart(p,n) {
    const delta = Number(n>0)-Number(cart.has(p));
    if (n>0) cart.set(p,n); else cart.delete(p);
    if (delta) T.cartBadge(delta);
  }
  function added() {
    picking=false; selected.clear(); render();
    T.toast('Товар в корзине',{label:'Корзина',fn:()=>{if(T.device.dataset.screen!=='goods') T.switchTo('goods'); basket();}});
  }

  // Фильтры · 779:10963
  const labels = {category:'Категория',brand:'Торговая марка',price:'Цена',sort:'Сортировка'};
  function filters() {
    const {min,max,stock} = draft;
    const values = {...draft,price:[min && 'от '+min,max && 'до '+max].filter(Boolean).join(' ')};
    const fields = Object.keys(labels).map(k=>{
      const value = Array.isArray(values[k]) ? values[k].join(', ') : values[k];
      return `<div class="ob-field">${btn(k,value ? `<small>${labels[k]}</small>${value}${k==='price'?' ₽':''}` : labels[k],value?'':'g-muted')}
        ${value && k!=='sort' ? btn('clear-'+k,icon('clear'),'','Очистить '+labels[k]) : icon('down')}</div>`;
    }).join('');
    const n = visible(draft).length;
    page('filters',`<header class="ob-row ob-title">${btn('back',icon('close'),'back','Закрыть')}Фильтры${btn('clear','Сбросить','g-link')}</header>
      <button class="ob-row g-stock" role="switch" aria-checked="${stock}" data-g="stock">Только в наличии${icon('toggle')}</button>
      <div class="ob-stack ob-fields">${fields}</div>`,btn('apply','Показать '+count(n,'товар','товара','товаров'),'btn-main'));
  }
  function choose(k) {
    if (k==='price') {
      dialog('Цена, ₽',`<div class="ob-flex">${['min','max'].map((key,i)=>`<input type="number" min="0" inputmode="decimal" placeholder="${i?'До':'От'}" value="${draft[key]}" id="g-${key}">`).join('')}</div>`+btn('range','Готово','btn-main'));
      return;
    }
    const options = k==='sort' ? sorts : [...new Set(products.filter(p=>p.type===type).map(p=>p[k]))];
    dialog(labels[k],options.map(v=>`<label class="ob-flex"><input type="${k==='sort'?'radio':'checkbox'}" name="${k}" value="${escape(v)}"
      ${(k==='sort'?draft[k]===v:draft[k].includes(v))?'checked':''}>${escape(v)}</label>`).join('')+btn('choose','Готово','btn-main'));
  }

  // История покупок · 779:11120
  function historyPage(p) {
    current=p; qty=cart.get(p) || p.last.qty;
    const purchases=p.purchases, total=purchases.reduce((s,x)=>s+x.qty,0);
    page('history',`<header class="ob-row ob-title">${back}<div>История покупок<small>${firm}</small></div>
      ${btn('menu',icon('menu','goods'),'back','Действия')}</header>
      <div class="g-panel g-product">${photo(p)}<div>
        <div class="ob-row g-muted">${p.art}${btn('alias',escape(p.alias || 'Указать свой артикул'),'g-link')}</div>
        ${escape(p.name)}</div></div>
      <div class="g-panel">${[['Цена','<strong>'+rub(p.price)+' за шт</strong>'],['Продаём кратно','1 шт'],['Наличие',p.stock?'Есть на складе':'Под заказ']].map(([key,v])=>`<div class="ob-row"><span class="g-muted">${key}</span>${v}</div>`).join('')}</div>
      <div class="g-panel ob-row">Оцените товар<div class="g-stars">${icon('stars','goods')}${[1,2,3,4,5].map(i=>btn('rate-'+i,i<=p.rating?'★':'','','Оценка '+i)).join('')}</div></div>
      <div class="ob-row g-summary"><strong>Покупки</strong><small>${count(purchases.length,'раз','раза','раз')} за полгода · ${total} шт</small></div>
      ${purchases.map(({date:d,price,qty:n,bill:b})=>`<div class="g-record">
        <div class="ob-row">${date(d)}<span>${n} шт</span></div>
        <div class="ob-row"><div>${b ? btn('order-'+b.order,'Заявка № '+b.order,'g-link')+(b.id?' · '+btn('bill-'+b.id,'счёт '+b.id,'g-link'):'') : 'Распил'}</div><small>${rub(price)}/шт</small></div>
      </div>`).join('')}`, '<div id="g-total"></div>');
    totalBar();
  }
  function totalBar() {
    $('#g-total').innerHTML = `<div class="ob-row"><div><strong>${rub(current.price*qty)}</strong><small>${rub(current.price)}/шт</small></div>
      ${step(qty,true)}</div><div class="ob-flex">${btn('add','В корзину','btn-main')}${request(true)}</div>`;
    $('#g-total .qty-b').disabled = qty<=1;
  }
  function leave() {
    if (!document.querySelector('#reqSheet').hidden) return document.querySelector('[data-sheet-close]').click();
    if ($('.ob-page')) return close();
    if (picking) { picking=false; selected.clear(); render(); }
    else T.switchTo('main');
  }
  root.addEventListener('click',e=>{
    const article=e.target.closest('[data-art]');
    const action=e.target.closest('[data-g]')?.dataset.g || (article && 'history');
    if (!action) return;
    const p=article ? items.get(article.dataset.art) : current;
    const [key,v]=action.split('-');
    const inBasket=!!$('[data-kind="basket"]');
    if (article && picking && !inBasket) {
      if (selected.has(p)) selected.delete(p); else selected.add(p);
      return render();
    }
    switch(key) {
      case 'goods': case 'cuts':
        type=key==='cuts'?2:0; filter=defaults(); selected.clear(); break;
      case 'select': picking=true; break;
      case 'cancel': picking=false; selected.clear(); break;
      case 'all': {
        const list=visible();
        if (selected.size===list.length) selected.clear(); else list.forEach(x=>selected.add(x));
        break;
      }
      case 'batch': selected.forEach(x=>setCart(x,cart.get(x)||x.last.qty)); return added();
      case 'reset': search.value=''; filter=defaults(); selected.clear(); break;
      case 'add':
        setCart(p,article?p.last.qty:qty);
        if (!article) close();
        return added();
      case 'plus': case 'minus': {
        const diff=key==='plus'?1:-1;
        if (!article) { qty=Math.max(1,Math.min(999,qty+diff)); return totalBar(); }
        setCart(p,Math.min(999,cart.get(p)+diff));
        if (inBasket) {
          const y=$('.ob-page .pg-scroll').scrollTop;
          basket(); $('.ob-page .pg-scroll').scrollTop=y;
        }
        break;
      }
      case 'request':
        if ($('dialog')) close();
        return T.requestProduct({id:p.id,art:p.art,name:p.name,photo:p.photo,price:p.price,pack:1,kg:.13,type:p.type},
          article ? cart.get(p)||p.last.qty : qty);
      case 'history': return historyPage(p);
      case 'basket': return basket();
      case 'back': return close();
      case 'filters': draft=structuredClone(filter); return filters();
      case 'stock': draft.stock=!draft.stock; return filters();
      case 'clear':
        if (!v) draft=defaults();
        else if (v==='price') draft.min=draft.max='';
        else draft[v]=[];
        return filters();
      case 'category': case 'brand': case 'sort': case 'price': return choose(key);
      case 'choose': {
        const k=$('dialog input').name;
        const values=[...$('dialog').querySelectorAll('input:checked')].map(x=>x.value);
        draft[k]=k==='sort'?values[0]:values;
        return filters();
      }
      case 'range': {
        const min=$('#g-min'),max=$('#g-max');
        max.setCustomValidity(max.value && +min.value>+max.value?'Укажите цену не ниже минимальной':'');
        if (![min,max].every(x=>x.reportValidity())) return;
        draft.min=min.value; draft.max=max.value; return filters();
      }
      case 'apply': filter=draft; close(); break;
      case 'rate':
        p.rating=+v;
        $('.g-stars').querySelectorAll('button').forEach((b,i)=>b.textContent=i<p.rating?'★':'');
        return;
      case 'menu': return dialog('Действия',btn('alias','Указать свой артикул')+btn('request','Добавить в заявку'));
      case 'alias':
        $('dialog')?.remove();
        return dialog('Свой артикул',`<input maxlength="40" placeholder="Артикул" value="${escape(p.alias||'')}">`+btn('save','Сохранить','btn-main'));
      case 'save': p.alias=$('dialog input').value.trim(); close(); $('[data-g="alias"]').textContent=p.alias||'Указать свой артикул'; break;
      case 'order': case 'bill': {
        const bill=bills.find(b=>(key==='order'?b.order:b.id)===v);
        if (key==='order' && !T.orders.has(bill.order)) {
          return dialog('Заявка № '+bill.order,`<p>${firm} · ${date(bill.orderDate||bill.date)}</p>`+
            bill.lines.map(l=>`<p>${escape(l.name)} · ${l.ordered} шт</p>`).join('')+btn('bill-'+v,'Счёт № '+v,'g-link'));
        }
        if ($('dialog')) close();
        if (key==='order') T.orders.open(bill.order);
        else { T.switchTo('invoices'); T.invoices.open(v); }
        return;
      }
    }
    render();
  });
  search.addEventListener('input',()=>{selected.clear();render();});
  document.addEventListener('tbm:home',()=>{
    pages.replaceChildren();
    $('#goodsList').inert=$('.tabbar').inert=false;
    picking=false; selected.clear(); render();
  });
  const active=()=>T.device.dataset.screen==='goods';
  addEventListener('popstate',e=>{
    if (!active() || T.eatPop) return;
    e.stopImmediatePropagation(); history.pushState({s:'main'},''); leave();
  },true);
  addEventListener('keydown',e=>{
    if (active() && e.key==='Escape' && document.querySelector('#reqSheet').hidden) {
      e.preventDefault(); leave();
    }
  },true);
  let edge;
  root.addEventListener('touchstart',e=>{edge=e.touches[0].clientX<28?e.touches[0]:null;},{passive:true});
  root.addEventListener('touchend',e=>{
    const end=e.changedTouches[0];
    if (edge && end.clientX-edge.clientX>90 && Math.abs(end.clientY-edge.clientY)<60) leave();
    edge=null;
  });
  for (const [k,name,t] of [['goods','Товары',0],['cuts','Распил',2]]) {
    $('.chip[data-g="'+k+'"]').textContent=name+' · '+products.filter(p=>p.type===t).length;
  }
  // Числа становятся известны после инициализации индикатора в app.js.
  $('.chip-ind').style.width=$('.chip.active').offsetWidth+'px';
  $('.tab[data-tab="orders"] img').src='img/goods/orders.svg';
  const basketTab=$('.tab[aria-label="Корзина"]');
  basketTab.removeAttribute('data-todo'); basketTab.dataset.g='basket';
  basketTab.querySelector('img').src='img/goods/cart.svg';
  render();
})();
