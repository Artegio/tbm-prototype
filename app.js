// ТБМ Онлайн — веб-прототип: домашний экран телефона → сплэш → вход → главная.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const device = $('#device');
  const css = getComputedStyle(device);
  const duration = name => parseFloat(css.getPropertyValue('--t-' + name));
  const motion = {
    OUT: css.getPropertyValue('--ease').trim(),
    T_SCREEN: duration('screen'), T_SLOW: duration('slow'), T_BASE: duration('base'), T_FAST: duration('fast')
  };
  const screens = { home: $('#home'), splash: $('#splash'), login: $('#login'), main: $('#main') };
  const standalone = matchMedia('(display-mode: standalone)').matches ||
                     matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  const desktop = () => matchMedia('(min-width: 600px) and (hover: hover)').matches;

  $$('.tabbar').forEach(bar => {
    const screen = bar.closest('.screen').id;
    bar.setAttribute('aria-label', 'Основные разделы');
    bar.append($('#tabTemplate').content.cloneNode(true));
    const active = $(`[data-tab="${screen === 'search' ? 'main' : screen}"]`, bar);
    if (!active) return;
    active.classList.add('active');
    active.setAttribute('aria-current', 'page');
  });

  // ---------- layout helpers ----------
  function layout() {
    const W = desktop() ? 440 : window.innerWidth;
    const H = desktop() ? 956 : window.innerHeight;
    device.style.setProperty('--w', W + 'px');
    // phone home screen mock (402×874) covers the screen
    device.style.setProperty('--hs', Math.max(W / 402, H / 874));
    // desktop: shrink the phone frame to fit the window
    device.style.setProperty('--fit', desktop() ? Math.min(1, (window.innerHeight - 48) / 976, (window.innerWidth - 48) / 460) : 1);
  }
  addEventListener('resize', layout);
  layout();

  // fake status bar clock (desktop frame)
  const tick = () => { const d = new Date(); $('#sbTime').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
  tick(); setInterval(tick, 15000);

  function show(name) {
    Object.entries(screens).forEach(([k, el]) => el.classList.toggle('on', k === name));
    device.dataset.screen = name;
  }

  // ---------- flow ----------
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function resetSplash() {
    const s = screens.splash, logo = $('#logo');
    s.classList.remove('opening'); s.style.clipPath = '';
    logo.hidden = true; logo.removeAttribute('src');
  }

  function goHome() {
    clearTimers(); resetSplash();
    document.dispatchEvent(new Event('tbm:home'));
    screens.main.classList.remove('entering');
    show('home');
  }

  // Splash grows out of the app icon, plays the logo animation, then hands over to login
  function openApp(fromIcon) {
    clearTimers(); resetSplash();
    const s = screens.splash, logo = $('#logo');
    if (fromIcon) {
      const d = device.getBoundingClientRect(), r = $('.hs-icon').getBoundingClientRect();
      const k = desktop() ? (parseFloat(getComputedStyle(device).getPropertyValue('--fit')) || 1) : 1;
      const t = (r.top - d.top) / k, l = (r.left - d.left) / k, w = r.width / k, h = r.height / k;
      const W = d.width / k, H = d.height / k;
      s.style.clipPath = `inset(${t}px ${W - l - w}px ${H - t - h}px ${l}px round ${w / 4}px)`;
      show('splash'); screens.home.classList.add('on');
      void s.offsetWidth;
      s.classList.add('opening');
      s.style.clipPath = `inset(0px 0px 0px 0px round ${desktop() ? 56 : 0}px)`;
      later(() => screens.home.classList.remove('on'), motion.T_SCREEN);
    } else {
      show('splash');
    }
    const delay = fromIcon ? 300 : 150;
    later(() => {
      logo.src = 'img/ic/logo-splash.svg';
      logo.hidden = false;
    }, delay);
    // Last letter settles at 1570 ms. Hold the complete logo briefly.
    later(enterLogin, delay + 1570 + 380);
  }

  function enterLogin() {
    clearTimers();
    show('login');
    resetSplash();
    if (!standalone) history.pushState({ s: 'login' }, '');
  }

  function enterMain() {
    show('main');
    $('#mainScroll').scrollTop = 0;
    screens.main.classList.add('entering');
    later(() => screens.main.classList.remove('entering'), motion.T_SCREEN);
    if (!standalone) {
      if (history.state?.s === 'city') history.replaceState({ s: 'main' }, '');
      else history.pushState({ s: 'main' }, '');
    }
  }

  $('#appIcon').addEventListener('click', () => openApp(true));
  addEventListener('popstate', () => {
    if (window.TBM?.eatPop || document.querySelector('#sash:not([hidden])')) return;
    if (device.dataset.screen === 'login' && history.state?.s === 'login') return;
    if (device.dataset.screen === 'main' && history.state?.s === 'login') show('login');
    else if (['main', 'login'].includes(device.dataset.screen)) goHome();
  });

  // ---------- main screen interactions ----------
  // iOS Safari включает :active (отклик на нажатие) только если на странице есть touchstart-обработчик
  document.addEventListener('touchstart', () => {}, { passive: true });

  // chips: one active per group. Тёмная «пилюля» переезжает к выбранному чипсу.
  function initChips(group) {
    const ind = document.createElement('span');
    ind.className = 'chip-ind'; ind.setAttribute('aria-hidden', 'true');
    group.prepend(ind); group.classList.add('has-ind');
    const place = (instant) => {
      const a = $('.chip.active', group);
      ind.classList.toggle('instant', !!instant);
      ind.style.opacity = a ? 1 : 0;
      if (a) { ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`; }
      if (instant) { void ind.offsetWidth; ind.classList.remove('instant'); }
    };
    place(true);
    if (document.fonts) document.fonts.ready.then(() => place(true));
    new ResizeObserver(() => place(true)).observe(group);
    group.addEventListener('click', e => {
      const chip = e.target.closest('.chip'); if (!chip) return;
      const first = !$('.chip.active', group);
      $$('.chip', group).forEach(c => c.classList.toggle('active', c === chip));
      if (first) { place(true); ind.style.opacity = 0; void ind.offsetWidth; ind.style.opacity = 1; } else place(false);
      // выбранный чипс у края мягко доезжает в видимую область
      const l = chip.offsetLeft - 24, r = chip.offsetLeft + chip.offsetWidth + 24 - group.clientWidth;
      if (l < group.scrollLeft) group.scrollTo({ left: l, behavior: 'smooth' });
      else if (r > group.scrollLeft) group.scrollTo({ left: r, behavior: 'smooth' });
    });
  }
  function mountCalculators(target) {
    target.append($('#calcTemplate').content.cloneNode(true));
    initChips($('.chips', target));
  }
  $$('.chips').forEach(initChips);
  mountCalculators($('#pg-calc'));

  // snackbar
  // toast(text) или toast(text, { label: 'Открыть', fn }) — со ссылкой справа, как в «Снекбар» (767:8393)
  const snack = $('#snack'), snT = $('.sn-t', snack), snA = $('.sn-a', snack); let snackT, snackFn;
  function toast(text, action) {
    const was = snack.classList.contains('on');
    snT.textContent = text;
    snA.hidden = !action; snA.textContent = action ? action.label : ''; snackFn = action && action.fn;
    snack.classList.toggle('act', !!action);
    if (was) { snT.classList.remove('swap'); void snT.offsetWidth; snT.classList.add('swap'); }
    snack.classList.add('on');
    clearTimeout(snackT); snackT = setTimeout(() => snack.classList.remove('on'), action ? 3200 : 2200);
  }
  snA.addEventListener('click', () => { snack.classList.remove('on'); if (snackFn) snackFn(); });

  // «В корзину» — на любом экране, делегированием (карточки поиска рисуются из JS)
  let cart = 0;
  function cartBadge(added) {
    cart += added;
    $$('.badge').forEach(x => {
      const was = x.hidden;
      x.hidden = !cart;
      if (!cart) return;
      if (!was) bump(x);
      else { x.classList.remove('pop'); void x.offsetWidth; x.classList.add('pop'); }
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cart]');
    if (b) {
      if (b.classList.contains('added')) { toast('Товар уже в корзине'); return; }
      cartBadge(1);
      b.classList.add('added');
      if (!b.querySelector('.bc-a')) b.textContent = 'В корзине';
      toast('Товар добавлен в корзину');
      return;
    }
  });
  // короткий «толчок» элемента (повторное нажатие, обновление счётчика)
  function bump(el) {
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }

  // everything not built yet
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-todo]');
    if (t && ['login', 'main', 'search', 'catalog', 'orders', 'invoices', 'goods'].includes(device.dataset.screen)) toast(t.dataset.todo || 'Этот экран соберём в следующей итерации');
  });

  // то, что нужно модулю поиска (search.js)
  window.TBM = { enterMain, enterLogin, motion, mountCalculators, cartBadge, device, toast, desktop, standalone, bump, screens, eatPop: false };

  // long press on the hero → back to the phone home screen (handy in full-screen mode, where there is no reload)
  let lp;
  const hero = $('#hero');
  hero.addEventListener('pointerdown', () => { lp = setTimeout(() => { if (standalone) openApp(false); else goHome(); }, 900); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => hero.addEventListener(ev, () => clearTimeout(lp)));
  hero.addEventListener('contextmenu', e => e.preventDefault());

  // teal strip under the system status bar once the hero is scrolled away (real phone only)
  const scroller = $('#mainScroll'), scrim = $('#topScrim');
  // hero закреплён, лист наезжает шторкой: по прокрутке передаём прогресс --p (0…1) содержимому hero;
  // когда лист закрыл hero целиком — ставим анимацию фона на паузу (.still)
  let heroRaf = 0;
  const heroSync = () => {
    heroRaf = 0;
    const y = scroller.scrollTop, h = hero.offsetHeight;
    hero.style.setProperty('--p', Math.min(1, Math.max(0, y / (h - 24))).toFixed(3));
    hero.classList.toggle('still', y >= h);
    scrim.classList.toggle('on', y > h - 80);
    device.classList.toggle('sheet-up', y > h - 80);
  };
  scroller.addEventListener('scroll', () => { if (!heroRaf) heroRaf = requestAnimationFrame(heroSync); }, { passive: true });

  // ---------- start ----------
  // Opened from the phone's own home screen (installed): the real icon was already tapped → start with the splash.
  // Opened by link: start with the mock home screen.
  if (standalone) openApp(false); else show('home');
})();
