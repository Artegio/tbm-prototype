// Расчёт оконных створок · Figma 964:23533
(() => {
  const T = window.TBM;
  const root = document.createElement('section');
  root.id = 'sash';
  root.hidden = true;
  root.setAttribute('role','dialog');
  root.setAttribute('aria-label','Расчет оконных створок');
  T.device.append(root);
  const find = s => root.querySelector(s);
  const icon = file => `<img src="img/sash/${file}.svg" alt="">`;
  const button = (action, label, cls='', aria='') =>
    `<button type="button" class="${cls}" data-sc="${action}" ${aria ? `aria-label="${aria}"` : ''}>${label}</button>`;
  const money = value => value.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₽';
  const titles = ['Тип фурнитуры','Тип профиля','Тип створки','Размеры'];
  const next = ['Выбрать тип профиля','Выбрать створку','Выбрать створки','Рассчитать'];
  const choices = [
    ['Elementis A','Hopo 180°','Hopo 90°','Internika','Maco Eco RU','Roto NX','Vorne','Vorne (дерево)','Xingsanxing'],
    ['Aluplast Ideal 2000/3000','Deceuninck 2000','KBE 58','KBE 70','Rehau','Thyssen AD','Veka','Деревянный глянцевый фальц 18 мм','Деревянный глянцевый фальц 20 мм'],
    ['Поворотная','Поворотно-откидная','Фрамуга','Одностворчатая портальная']
  ];
  const selected = [3,1,1];
  const shapes = ['Turn','TiltTurn','Tilt','Portal'];
  const fields = [
    ['Открывание','Левое','Правое'], ['Ручка','Переменная','Фиксированная'],
    ['Тип петель','Накладные','Скрытые'], ['Тип блока','Окно','Балконная дверь'],
    ['Противовзломность','Нет','Да'], ['Тип откидывания','Шпингалет','Угловой переключатель'],
    ['Балконная защёлка','Без защёлки','С защёлкой'], ['Блокиратор откидывания','Ставить','Не ставить'],
    ['Микропроветривание','Не ставить','Через угловой переключатель','Щелевое'],
    ['Декоративные накладки','Комплект','Без накладок'], ['Цвет накладок','Белый','Коричневый','Чёрный'],
    ['Регулировка по прижиму','Нет','Да'], ['Вес створки','До 100 кг','До 130 кг'],
    ['Усиленный прижим ответных планок','Нет'], ['Материал','ПВХ'],
    ['Ручка оконная','Filiz','Без ручки'], ['Цвет ручки','Нет','Белый','Чёрный'], ['Штифт ручки','35','40','45']
  ];
  const sizes = [['Ширина по фальцу',270,1600],['Высота по фальцу',360,2400]];
  let step, variants, items, grouped, expanded, opener, added, closing;
  const variant = () => ({mm:[700,1300],qty:1,values:fields.map(f=>f[1])});
  function options() {
    return choices[step].map((label,i)=>{
      const active = selected[step]===i;
      const body = step===2 ? `${icon('2Sash'+shapes[i])}<span>${label}</span>${active?icon('2Check'):''}`
        : label+icon(active?'0Frame1':'0Frame');
      return `<button data-sc="choose:${i}" aria-pressed="${active}">${body}</button>`;
    }).join('');
  }
  function counter(key,qty) {
    return `<span class="sc-count">${button('minus:'+key,icon(step===4?'5Frame':'3Minus'),'','Уменьшить')}<span>${qty}</span>${button('plus:'+key,icon(step===4?'5Frame1':'3Plus'),'','Увеличить')}</span>`;
  }
  function dimensions(v,i) {
    const rows = (start,end) => fields.slice(start,end).map(([label,...opts],j)=>{
      const k=start+j;
      return opts.length===1 ? `<div class="sc-row">${label}<span>${v.values[k]}</span></div>` :
        button(`field:${i}:${k}`,`${label}<span>${v.values[k]}${icon('3Chevron')}</span>`,'sc-row');
    }).join('');
    return `<section class="sc-variant">
      ${variants.length>1?`<h2>Створка ${i+1}${button('remove:'+i,icon('5Frame2'),'','Удалить вариант')}</h2>`:''}
      <div class="sc-preview">${icon('3SashTiltTurn')}</div>
      <div class="sc-box">${sizes.map(([label,min,max],j)=>`
        <label class="sc-row"><span>${label}<small>${min} — ${max.toLocaleString('ru')}</small></span>
        <span><input type="number" inputmode="numeric" min="${min}" max="${max}" required value="${v.mm[j]}" data-size="${i}:${j}" aria-label="${label}"> мм</span></label>`).join('')}
        ${rows(0,2)}<div class="sc-row">Количество створок${counter(i,v.qty)}</div></div>
      <h2>Общие параметры</h2><div class="sc-box">${rows(2,15)}</div>
      <h2>Ручки</h2><div class="sc-box">${rows(15,18)}</div></section>`;
  }

  // Демо-комплект для одной створки 700 × 1300. Цены в рублях из макета.
  function calculate() {
    const qty = variants.reduce((sum,v)=>sum+v.qty,0);
    items = [
      ['Шпингалет поворотно-откидного окна нижний Internika, FFH>1000 мм',362.13,'Шпингалет поворотно-откидной'],
      ['Планка поворотно-откидная Internika, Deceuninck',134.40,'Поворотно-откидной запор'],
      ['Запор основной поворотно-откидной средний Internika, 1201–1600 мм',1750.86,'Поворотно-откидной запор'],
      ['Блокиратор откидывания Internika',78.39,'Блокиратор откидывания'],
      ['Упор блокиратора откидывания Internika, Deceuninck',78.39,'Блокиратор откидывания']
    ].map(([name,price,group],i)=>({name,price,group,qty,art:String(1102393+i),pack:1,type:0,kg:[.12,.04,.45,.06,.03][i],
      photo:`img/sash/5Frame${2147238796+i}.png`}));
    grouped=false;
    expanded=new Set(['Поворотно-откидной запор']);
    added=false;
  }
  const total = () => money(items.reduce((sum,p)=>sum+Math.round(p.price*100)*p.qty,0)/100);
  function card(p) {
    const i=items.indexOf(p);
    return `<article class="sc-card"><div><img src="${p.photo}" alt="">${button('delete:'+i,icon('5Frame2'),'','Удалить '+p.name)}</div>
      <div>${p.name}<small>Арт. ${p.art}<span>В наличии 92 457 шт.</span></small>
      <div class="sash-price">${money(p.price)}${counter(i,p.qty)}</div></div></article>`;
  }
  function result() {
    const groups = [...new Set(items.map(p=>p.group))];
    return `<h1>${icon('5Vector')}Поворотно-откидная Internika, Deceuninck 2000</h1>
      <div class="sc-tabs">${['Списком','По типам товаров'].map((s,i)=>button('mode:'+i,s,'chip'+(i===Number(grouped)?' active':''))).join('')}</div>
      <div class="sc-products">${!items.length?'Все позиции удалены. Вернитесь к размерам для нового расчёта.':
        !grouped?items.map(card).join(''):groups.map((g,i)=>button('group:'+i,g+icon(expanded.has(g)?'6Chevron':'6Chevron1'),'sc-group')+
        (expanded.has(g)?`<div class="sc-group-items">${items.filter(p=>p.group===g).map(card).join('')}</div>`:'')).join('')}</div>
      <small>Пример расчёта для створки 700 × 1300 мм. Состав комплекта фиксирован.</small>`;
  }
  function render(keep=false) {
    const top=keep?find('.pg-scroll').scrollTop:0;
    const crumbs=choices.slice(0,step).map((opts,i)=>button('step:'+i,opts[selected[i]])).join('');
    root.dataset.step=step;
    root.innerHTML=`<header>${button(step===4?'step:3':'close',icon(step===4?'5Frame3':'0Icon'),'back',step===4?'Назад':'Закрыть')}Расчет оконных створок</header>
      <div class="pg-scroll">${step===4?result():`
        ${crumbs?`<div class="sc-crumbs">${crumbs}</div>`:''}
        <h1 class="h1">${titles[step]}</h1>
        ${step<3?`<div class="${step===2?'sc-grid':'sc-options'}">${options()}</div>`:
        variants.map(dimensions).join('')+button('add',icon('3Frame')+'Добавить вариант размера','sc-add')}`}</div>
      <footer>${step===4?button('cart',added?'В корзине':'В корзину　'+total(),'btn-main')+button('order','В заявку','btn-main'):button('next',next[step],'btn-main')}</footer>`;
    if(step===4&&!items.length) root.querySelectorAll('footer button').forEach(b=>b.disabled=true);
    if(keep) find('.pg-scroll').style.animation='none';
    find('.pg-scroll').scrollTop=top;
  }
  function sheet(title,labels,action,value) {
    root.insertAdjacentHTML('beforeend',`<div class="sheet-wrap"><div class="sheet-dim" data-sc="dismiss"></div>
      <div class="sheet"><div class="sheet-body"><h2 class="h1">${title}</h2><div class="sc-options">
      ${labels.map((s,i)=>button(action+':'+i,s+icon(value===s?'4RadioOn':'4Radio'),value===s?'chosen':'')).join('')}</div></div></div></div>`);
    const wrap=find('.sheet-wrap');
    void wrap.offsetWidth;
    wrap.classList.add('on');
  }
  function valid() {
    const bad=find('input:invalid');
    if(!bad) return true;
    bad.focus();
    bad.scrollIntoView({block:'center'});
    T.toast(`Укажите размер от ${bad.min} до ${bad.max} мм`);
    return false;
  }
  function back() {
    if(find('.sheet-wrap')) find('.sheet-wrap').remove();
    else if(step) { step--; render(); }
    else close();
  }
  function close() {
    if(!T.standalone) { closing=true; history.back(); }
    else hide();
  }
  function hide() {
    root.hidden=true;
    root.replaceChildren();
    opener.focus({preventScroll:true});
  }
  addEventListener('popstate',e=>{
    if(root.hidden) return;
    e.stopImmediatePropagation();
    if(closing || (!step&&!find('.sheet-wrap'))) hide();
    else { history.pushState({sash:true},''); back(); }
  },true);
  addEventListener('keydown',e=>{
    if(root.hidden) return;
    if(e.key==='Escape') { e.stopImmediatePropagation(); back(); }
    if(e.key==='Enter'&&e.target.matches('input')) e.target.blur();
  },true);
  document.addEventListener('click',e=>{
    const trigger=e.target.closest('[data-sash]');
    if(!trigger) return;
    opener=trigger;
    closing=false;
    step=0;
    variants=[variant()];
    if(!T.standalone) history.pushState({sash:true},'');
    root.hidden=false;
    render();
  });
  root.addEventListener('input',e=>{
    const [i,j]=e.target.dataset.size.split(':');
    variants[i].mm[j]=e.target.value;
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-sc]');
    if(!b||closing) return;
    const [action,index,key,opt]=b.dataset.sc.split(':');
    const i=Number(index);
    switch(action) {
      case 'close': return close();
      case 'dismiss': return find('.sheet-wrap').remove();
      case 'step': step=i; break;
      case 'choose':
        if(i!==selected[step]) T.toast('В прототипе доступен один вариант — '+choices[step][selected[step]]);
        return T.bump(find('[aria-pressed=true]'));
      case 'next':
        if(step===3) { if(!valid()) return; calculate(); }
        step++; break;
      case 'add':
        if(!valid()) return;
        variants.push(variant()); render(true);
        return find('.sc-variant:last-of-type').scrollIntoView({block:'start'});
      case 'remove': variants.splice(i,1); return render(true);
      case 'field': return sheet(fields[key][0],fields[key].slice(1),`set:${i}:${key}`,variants[i].values[key]);
      case 'set': variants[i].values[key]=fields[key][Number(opt)+1]; return render(true);
      case 'minus': case 'plus': {
        const p=step===4?items[i]:variants[i];
        p.qty=Math.max(1,p.qty+(action==='plus'?1:-1));
        added=false;
        return render(true);
      }
      case 'mode': grouped=!!i; break;
      case 'group': {
        const group=[...new Set(items.map(p=>p.group))][i];
        if(expanded.has(group)) expanded.delete(group); else expanded.add(group);
        return render(true);
      }
      case 'delete': items.splice(i,1); added=false; return render(true);
      case 'cart':
        if(added) return T.toast('Комплект уже в корзине');
        T.cartBadge(items.length); added=true;
        T.toast('Комплект добавлен в корзину');
        return render(true);
      case 'order': return sheet('Добавить в заявку',T.orders.drafts().map(o=>o.title),'draft');
      case 'draft': {
        const o=T.orders.addProducts(T.orders.drafts()[i].id,items);
        close();
        return T.toast('Добавлено в заявку '+o.title,{label:'Открыть',fn:()=>T.orders.open(o.id)});
      }
    }
    render();
  });
})();
