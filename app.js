// ТБМ Онлайн — веб-прототип: домашний экран телефона → сплэш → главная.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const device = $('#device');
  const screens = { home: $('#home'), splash: $('#splash'), main: $('#main') };
  const standalone = matchMedia('(display-mode: standalone)').matches ||
                     matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  const desktop = () => matchMedia('(min-width: 600px) and (hover: hover)').matches;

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
    logo.classList.remove('play'); void logo.offsetWidth;
  }

  function goHome() {
    clearTimers(); resetSplash();
    screens.main.classList.remove('entering');
    show('home');
  }

  // Splash grows out of the app icon, plays the logo animation, then hands over to the main screen
  function openApp(fromIcon) {
    clearTimers(); resetSplash();
    const s = screens.splash, logo = $('#logo');
    if (fromIcon) {
      const d = device.getBoundingClientRect(), r = $('.hs-icon').getBoundingClientRect();
      const k = desktop() ? (parseFloat(getComputedStyle(device).getPropertyValue('--fit')) || 1) : 1;
      const t = (r.top - d.top) / k, l = (r.left - d.left) / k, w = r.width / k, h = r.height / k;
      const W = d.width / k, H = d.height / k;
      s.style.clipPath = `inset(${t}px ${W - l - w}px ${H - t - h}px ${l}px round ${14 * (w / 62.6)}px)`;
      show('splash'); screens.home.classList.add('on');
      void s.offsetWidth;
      s.classList.add('opening');
      s.style.clipPath = `inset(0px 0px 0px 0px round ${desktop() ? 56 : 0}px)`;
      later(() => screens.home.classList.remove('on'), 520);
      later(() => logo.classList.add('play'), 300);
      later(enterMain, 300 + 2200 + 250);
    } else {
      show('splash');
      later(() => logo.classList.add('play'), 150);
      later(enterMain, 150 + 2200 + 250);
    }
  }

  function enterMain() {
    $('#mainScroll').scrollTop = 0;
    screens.main.classList.add('on', 'entering');
    device.dataset.screen = 'main';
    later(() => { screens.splash.classList.remove('on'); screens.main.classList.remove('entering'); resetSplash(); }, 500);
    if (!standalone) history.pushState({ s: 'main' }, '');
  }

  $('#appIcon').addEventListener('click', () => openApp(true));
  addEventListener('popstate', () => { if (device.dataset.screen === 'main') goHome(); });

  // ---------- main screen interactions ----------
  // chips: one active per group
  $$('.chips').forEach(group => group.addEventListener('click', e => {
    const chip = e.target.closest('.chip'); if (!chip) return;
    $$('.chip', group).forEach(c => c.classList.toggle('active', c === chip));
  }));

  // snackbar
  const snack = $('#snack'); let snackT;
  function toast(text) {
    snack.textContent = text; snack.classList.add('on');
    clearTimeout(snackT); snackT = setTimeout(() => snack.classList.remove('on'), 2200);
  }

  // «В корзину»
  let cart = 0;
  $$('[data-cart]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation(); cart++;
    b.classList.add('added'); b.textContent = 'В корзине';
    $('#cartBadge').hidden = false;
    toast('Товар добавлен в корзину');
  }));

  // everything not built yet
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-todo]');
    if (t && device.dataset.screen === 'main') toast('Этот экран соберём в следующей итерации');
  });

  // long press on the hero → back to the phone home screen (handy in full-screen mode, where there is no reload)
  let lp;
  const hero = $('#hero');
  hero.addEventListener('pointerdown', () => { lp = setTimeout(() => { if (standalone) openApp(false); else goHome(); }, 900); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => hero.addEventListener(ev, () => clearTimeout(lp)));
  hero.addEventListener('contextmenu', e => e.preventDefault());

  // teal strip under the system status bar once the hero is scrolled away (real phone only)
  const scroller = $('#mainScroll'), scrim = $('#topScrim');
  scroller.addEventListener('scroll', () => {
    scrim.classList.toggle('on', scroller.scrollTop > hero.offsetHeight - 80);
  }, { passive: true });

  // ---------- start ----------
  // Opened from the phone's own home screen (installed): the real icon was already tapped → start with the splash.
  // Opened by link: start with the mock home screen.
  if (standalone) openApp(false); else show('home');
})();
