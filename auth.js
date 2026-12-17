(() => {
  // Список городов из https://www.tbm.ru/ от 17.12.2026
  const cities = [
    "Абакан", "Альметьевск", "Анапа", "Архангельск", "Астрахань",
    "Ачинск", "Балаково", "Барнаул", "Белгород", "Благовещенск",
    "Братск", "Брянск", "Бугульма", "Владивосток", "Владикавказ",
    "Владимир", "Волгоград", "Вологда", "Воронеж", "Грозный",
    "Димитровград", "Дубна", "Екатеринбург", "Иваново", "Ижевск",
    "Иркутск", "Йошкар-Ола", "Казань", "Калининград", "Калуга",
    "Канск", "Кемерово", "Киров", "Комсомольск-на-Амуре", "Кострома",
    "Краснодар", "Красноярск", "Курган", "Курск", "Липецк",
    "Магнитогорск", "Махачкала", "Миасс", "Москва", "Мурманск",
    "Набережные Челны", "Нальчик", "Нижневартовск", "Нижний Новгород", "Новокузнецк",
    "Новороссийск", "Новосибирск", "Обнинск", "Омск", "Орел",
    "Оренбург", "Орск", "Пенза", "Пермь", "Петрозаводск",
    "Петропавловск-Камчатский", "Пятигорск", "Ростов-на-Дону", "Рыбинск", "Рязань",
    "Самара", "Санкт-Петербург", "Саранск", "Саратов", "Смоленск",
    "Сочи", "Ставрополь", "Стерлитамак", "Сургут", "Сызрань",
    "Сыктывкар", "Таганрог", "Тамбов", "Тахтамукай", "Тверь",
    "Тольятти", "Томск", "Тула", "Тюмень", "Улан-Удэ",
    "Ульяновск", "Уфа", "Хабаровск", "Чебоксары", "Челябинск",
    "Череповец", "Черкесск", "Чита", "Элиста", "Южно-Сахалинск",
    "Якутск", "Ярославль",
  ];
  const $ = id => document.getElementById(id);
  const wrap = $('citySheet'), sheet = wrap.querySelector('.sheet');
  const page = $('login').querySelector('.login-page');
  const list = $('cityList'), query = $('cityQuery'), next = $('cityContinue');
  let selected = '', hideTimer;

  $('showPass').onclick = () => {
    const input = $('loginPass'), reveal = input.type === 'password';
    input.type = reveal ? 'text' : 'password';
    $('showPass').setAttribute('aria-pressed', reveal);
    $('showPass').setAttribute('aria-label', reveal ? 'Скрыть пароль' : 'Показать пароль');
  };
  $('signIn').onclick = TBM.enterMain;

  const normalize = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[\s-]/g, '');
  function filter() {
    const term = normalize(query.value);
    $('cityClear').hidden = !query.value;
    const matches = cities.filter(city => normalize(city).includes(term));
    list.replaceChildren(...matches.map(city => {
      const row = document.createElement('button');
      row.textContent = city;
      row.setAttribute('aria-pressed', city === selected);
      return row;
    }));
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.textContent = 'Город не найден';
      list.append(empty);
    }
    list.scrollTop = 0;
  }
  query.oninput = () => { selected = ''; next.disabled = true; filter(); };
  query.onkeydown = e => { if (e.key === 'Enter') query.blur(); };
  $('cityClear').onclick = () => { query.value = ''; query.oninput(); query.focus(); };
  list.onclick = e => {
    const row = e.target.closest('button');
    if (!row) return;
    list.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', false);
    selected = row.textContent;
    row.setAttribute('aria-pressed', true);
    next.disabled = false;
    query.blur();
  };

  function keyboard() {
    const vv = window.visualViewport;
    if (vv && !TBM.desktop()) wrap.style.setProperty('--keyboard', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px');
  }
  window.visualViewport?.addEventListener('resize', keyboard);

  function open() {
    clearTimeout(hideTimer);
    page.scrollTop = 0;
    page.inert = true;
    wrap.hidden = wrap.inert = false;
    wrap.classList.remove('closing');
    query.value = '';
    selected = TBM.city || '';
    next.disabled = !selected;
    filter();
    keyboard();
    void sheet.offsetHeight;
    wrap.classList.add('on');
    sheet.focus({ preventScroll: true });
    if (!TBM.standalone) history.pushState({ s: 'city' }, '');
  }
  function close(back = false) {
    if (!wrap.classList.contains('on')) return;
    wrap.classList.remove('on');
    wrap.classList.add('closing');
    wrap.inert = true;
    page.inert = false;
    $('guest').focus({ preventScroll: true });
    hideTimer = setTimeout(() => { wrap.hidden = true; }, TBM.motion.T_SLOW);
    if (!back && history.state?.s === 'city') history.back();
  }
  $('guest').onclick = open;
  wrap.querySelector('.sheet-dim').onclick = () => close();
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  addEventListener('popstate', () => close(true));
  next.onclick = () => {
    TBM.city = selected;
    close(true);
    wrap.hidden = true;
    TBM.enterMain();
  };

  // Решаем, кому принадлежит жест, при касании. Доскроллив до начала,
  // пользователь закрывает шторку только следующим движением вниз.
  let drag, mouse;
  function start(x, y) {
    drag = list.scrollTop <= 0 ? { x, y, dy: 0, scale: sheet.getBoundingClientRect().width / sheet.offsetWidth } : null;
  }
  function move(e, x, y) {
    if (!drag) return;
    if (!drag.active) {
      if (y < drag.y || Math.abs(x - drag.x) > Math.abs(y - drag.y) || list.scrollTop > 0) { drag = null; return; }
      if (y === drag.y) return;
      drag.active = true;
      wrap.classList.add('dragging');
    }
    if (e.cancelable) e.preventDefault();
    drag.dy = Math.max(0, (y - drag.y) / drag.scale);
    sheet.style.setProperty('--drag', drag.dy + 'px');
  }
  function end(cancelled) {
    if (!drag) return;
    wrap.classList.remove('dragging');
    if (!cancelled && drag.dy > Math.min(96, sheet.offsetHeight * .16)) close();
    sheet.style.removeProperty('--drag');
    drag = null;
  }
  sheet.addEventListener('touchstart', e => {
    if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY);
    else end(true);
  }, { passive: true });
  sheet.addEventListener('touchmove', e => move(e, e.touches[0].clientX, e.touches[0].clientY), { passive: false });
  sheet.addEventListener('touchend', () => end(false));
  sheet.addEventListener('touchcancel', () => end(true));
  // В рамке телефона список можно прокручивать и перетаскиванием мыши.
  sheet.addEventListener('mousedown', e => {
    if (e.button || e.target.closest('input')) return;
    mouse = { y: e.clientY, top: list.scrollTop, inList: list.contains(e.target),
      scale: sheet.getBoundingClientRect().width / sheet.offsetWidth };
    start(e.clientX, e.clientY);
  });
  window.addEventListener('mousemove', e => {
    if (!mouse || e.buttons !== 1) return;
    const dy = (e.clientY - mouse.y) / mouse.scale;
    if (!mouse.moved && Math.abs(dy) < 5) return;
    mouse.moved = true;
    move(e, e.clientX, e.clientY);
    if (!drag && mouse.inList) list.scrollTop = mouse.top - dy;
  });
  window.addEventListener('mouseup', () => {
    if (!mouse) return;
    if (mouse.moved) {
      const suppress = e => e.stopPropagation();
      sheet.addEventListener('click', suppress, { capture: true, once: true });
      setTimeout(() => sheet.removeEventListener('click', suppress, true), 0);
    }
    mouse = null;
    end(false);
  });

  const preview = new URLSearchParams(location.search).get('screen');
  if (preview === 'login' || preview === 'city') {
    TBM.enterLogin();
    if (preview === 'city') open();
  }
})();
