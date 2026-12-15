/* Шапка главной, вариант 2 (Figma 918:13286): меш-градиент на WebGL-шейдере.
   Несколько цветных «точек» плавают по кривым Лиссажу, цвет в пикселе — их смесь с гауссовыми весами,
   поверх лёгкое искажение координат, отсюда переливание. Рисуем в пониженном разрешении (градиент мягкий),
   кадры идут только когда виден вариант 2, открыта главная и hero не закрыт шторкой.
   Переключение вариантов — тап по иконке сообщений; выбор помнится в localStorage. */
(() => {
  const hero = document.getElementById('hero'), canvas = document.getElementById('heroGl');
  const device = document.getElementById('device');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'tbm.heroVariant';

  // ---------- переключение ----------
  const setVariant = v => {
    hero.dataset.variant = v;
    try { localStorage.setItem(KEY, v); } catch (e) {}
    kick();
  };
  try { const v = localStorage.getItem(KEY); if (v === '1' || v === '2') hero.dataset.variant = v; } catch (e) {}
  document.getElementById('heroSwitch').addEventListener('click', () => setVariant(hero.dataset.variant === '2' ? '1' : '2'));

  // ---------- шейдер ----------
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) return; // без WebGL остаётся ровный бирюзовый фон с сеткой

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `
precision mediump float;
uniform vec2 R; uniform float T;
// палитра варианта 2 (по макету): фон #9CE0E8, светлая аква #BCF5F7, почти белый #E4FCFD, глубже #7ED4DF
const vec3 BASE = vec3(.612,.878,.910);
const vec3 AQUA = vec3(.737,.961,.969);
const vec3 MILK = vec3(.894,.988,.992);
const vec3 DEEP = vec3(.494,.831,.875);
const vec3 TEAL = vec3(.0,.659,.741);
float w(vec2 p, vec2 c, float s){ vec2 d = p - c; return exp(-dot(d,d) / (s*s)); }
void main(){
  vec2 uv = gl_FragCoord.xy / R; uv.y = 1. - uv.y;          // 0..1, сверху вниз
  float k = R.x / R.y; vec2 p = vec2(uv.x * k, uv.y);
  float t = T;
  // мягкое «жидкое» искажение — даёт переливание вместо простых кругов
  p += .045 * vec2(sin(p.y * 4.1 + t * .63) + sin(p.x * 2.3 - t * .41),
                   cos(p.x * 3.7 - t * .52) + cos(p.y * 2.9 + t * .37));
  // точки: позиции у макета (светлые пятна слева и справа, глубже по центру) + медленный дрейф
  vec2 c1 = vec2((.12 + .10 * sin(t * .21)) * k, .52 + .12 * cos(t * .17));
  vec2 c2 = vec2((.78 + .09 * cos(t * .19 + 1.)) * k, .58 + .10 * sin(t * .23));
  vec2 c3 = vec2((.46 + .14 * sin(t * .15 + 2.)) * k, .40 + .14 * sin(t * .19 + .5));
  vec2 c4 = vec2((.30 + .22 * cos(t * .13 + 3.)) * k, .78 + .10 * cos(t * .21 + 1.));
  vec2 c5 = vec2((.62 + .20 * sin(t * .11 + 4.)) * k, .20 + .10 * cos(t * .16 + 2.));
  vec2 c6 = vec2((.95 + .08 * sin(t * .17 + 5.)) * k, .95 + .08 * cos(t * .14));
  float w0 = .55;
  float w1 = w(p, c1, .34), w2 = w(p, c2, .26), w3 = w(p, c3, .26), w4 = w(p, c4, .22), w5 = w(p, c5, .20), w6 = w(p, c6, .28);
  vec3 col = BASE * w0 + AQUA * w1 * 1.6 + AQUA * w2 * 1.4 + DEEP * w3 * 1.1 + MILK * w4 * .9 + MILK * w5 * .7 + mix(DEEP, TEAL, .25) * w6 * .8;
  col /= w0 + w1 * 1.6 + w2 * 1.4 + w3 * 1.1 + w4 * .9 + w5 * .7 + w6 * .8;
  // лёгкое зерно против полос на плавных переходах
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  gl_FragColor = vec4(col, 1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('hero shader', gl.getProgramInfoLog(prog)); return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(aLoc);
  gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(prog, 'R'), uT = gl.getUniformLocation(prog, 'T');

  const SCALE = .5; // доля от CSS-пикселей
  const resize = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * SCALE)), h = Math.max(1, Math.round(canvas.clientHeight * SCALE));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); draw(); }
  };
  let t = 0, last = 0, raf = 0;
  const draw = () => { gl.uniform2f(uR, canvas.width, canvas.height); gl.uniform1f(uT, t); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const live = () => hero.dataset.variant === '2' && device.dataset.screen === 'main' && !hero.classList.contains('still') && !document.hidden;
  const frame = now => {
    raf = 0;
    if (!live()) { last = 0; return; }
    if (last) t += Math.min(.1, (now - last) / 1000);
    last = now;
    draw();
    if (!reduce) raf = requestAnimationFrame(frame);
  };
  function kick() { if (gl && !raf) raf = requestAnimationFrame(frame); }

  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas); else addEventListener('resize', resize);
  resize();
  // перезапуск кадров, когда условия снова выполнены: возврат на главную, выезд из-под шторки, видимость вкладки
  new MutationObserver(kick).observe(device, { attributes: true, attributeFilter: ['data-screen'] });
  new MutationObserver(kick).observe(hero, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', kick);
  kick();
})();
