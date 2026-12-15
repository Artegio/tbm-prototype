/* Шапка главной: три варианта, фон всех — один WebGL-шейдер меш-градиента.
   Вариант 1 (Figma 918:13046): светлый фон, бирюзовое свечение снизу по центру.
   Вариант 2 (Figma 918:13286): бирюзовый фон, светлые пятна слева и справа.
   Вариант 3 (Figma 918:14365, цвета по 964:25733): тёмно-бирюзовый фон, два свечения, текст белый.
   Все пятна сидят в одном «текучем» поле координат (flow): поле медленно закручивается, и пятна вместе
   тянутся, сливаются и меняют форму — поэтому это выглядит как единый меш-градиент, а не набор кругов.
   Координаты — в пикселях макета (ширина 440), свечение варианта 1 привязано к низу шапки.
   Переключение — тап по иконке сообщений, по кругу 1 → 2 → 3: палитра и формы перетекают за 700 мс;
   выбор помнится в localStorage.
   Рисуем в половинном разрешении (градиент мягкий), кадры — только когда hero виден на главной. */
(() => {
  const hero = document.getElementById('hero'), canvas = document.getElementById('heroGl');
  const device = document.getElementById('device');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'tbm.heroVariant', MORPH = 700;

  // A → B: из какого варианта в какой перетекаем, K — доля перехода (0…1); номера вариантов 0, 1, 2
  let A = 0, B = 0, K = 1, morphStart = 0;
  const setVariant = (v, animate) => {
    hero.dataset.variant = v;
    device.classList.toggle('hero-dark', v === '3');
    const n = +v - 1;
    if (!animate || reduce) { A = B = n; K = 1; morphStart = 0; }
    else {
      // если переход ещё идёт, начинаем новый от варианта, который сейчас ближе на экране
      A = K < .5 ? A : B; B = n; K = 0; morphStart = performance.now();
    }
    kick();
  };
  let saved = '1';
  try { const v = localStorage.getItem(KEY); if (v === '1' || v === '2' || v === '3') saved = v; } catch (e) {}
  document.getElementById('heroSwitch').addEventListener('click', () => {
    const v = String(hero.dataset.variant % 3 + 1);
    try { localStorage.setItem(KEY, v); } catch (e) {}
    setVariant(v, true);
  });

  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  let kick = () => {};
  if (!gl) { hero.classList.add('no-gl'); setVariant(saved, false); return; }

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `
// highp там, где есть: на iPhone mediump — 16-битные числа, координаты в сотни пикселей и время в них
// теряют точность, а хеш зерна переполнялся — шейдер отдавал мусор, и был виден только CSS-фон
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R; uniform float T, A, B, K;

// мягкий эллипс: 1 внутри, плавно к 0 за краем
float el(vec2 p, vec2 c, vec2 r, float soft) {
  float d = length((p - c) / r);
  return 1. - smoothstep(1. - soft, 1. + soft * .5, d);
}
// общее «текучее» поле: два уровня синусоидальных искажений, второй зависит от первого (domain warp).
// Амплитуды крупные — пятна заметно тянутся и меняют форму
vec2 flow(vec2 p, float t) {
  vec2 q = vec2(sin(p.y * .011 + t * .40) + sin(p.x * .008 - t * .31 + 1.7),
                cos(p.x * .010 - t * .35) + cos(p.y * .008 + t * .27 + .6));
  vec2 r = vec2(sin((p.y + q.y * 50.) * .016 - t * .45 + 2.1),
                cos((p.x + q.x * 50.) * .014 + t * .39));
  return p + q * 40. + r * 22.;
}
// плавная волна 0…1 — для переливания цвета пятен
float wv(float t, float f, float ph) { return .5 + .5 * sin(t * f + ph); }

// вариант 1: #F2F3F3, свечение #6CE4F3, светлое ядро #B9F8FF, глубина бирюзой бренда #00A8BD
vec3 v1(vec2 p, float H, float t) {
  const vec3 SURF = vec3(.949, .953, .953), CYAN = vec3(.424, .894, .953);
  const vec3 AQUA = vec3(.725, .973, 1.), TEAL = vec3(0., .659, .741);
  float e = H - 24.;                       // верхний край листа
  vec2 q = flow(p, t);
  vec3 c = SURF;
  c = mix(c, mix(SURF, CYAN, .55), el(q, vec2(220. + 50. * sin(t * .23), e + 70.), vec2(360., 290.), .65));
  c = mix(c, mix(CYAN, TEAL, .25 * wv(t, .21, 0.)), .95 * el(q, vec2(220. + 70. * sin(t * .19 + 1.), e + 90. + 35. * cos(t * .21)),
                             vec2(230. + 35. * sin(t * .3), 200.), .6));
  c = mix(c, mix(CYAN, TEAL, .2 + .35 * wv(t, .17, 1.)), .8 * el(q, vec2(380. + 70. * sin(t * .17 + 2.), e + 10. + 45. * cos(t * .2)), vec2(160., 140.), .7));
  c = mix(c, AQUA, .95 * el(q, vec2(190. + 120. * sin(t * .26 + 3.), e + 40. + 40. * sin(t * .22)), vec2(130., 120.), .7));
  c = mix(c, mix(AQUA, CYAN, wv(t, .19, 2.)), .75 * el(q, vec2(40. + 80. * cos(t * .2 + 4.), e + 20. + 30. * sin(t * .18)), vec2(160., 120.), .7));
  return c;
}

// вариант 2: фон #9CE0E8, пятна #C2FBFD (эллипсы 918:13315 и 918:13316), блик #DAFDFE, глубина #87D4DE
vec3 v2(vec2 p, float H, float t) {
  const vec3 BASE = vec3(.612, .878, .910), LIGHT = vec3(.761, .984, .992);
  const vec3 MILK = vec3(.855, .992, .996), DEEP = vec3(.529, .831, .871);
  vec2 q = flow(p, t);
  vec3 c = BASE;
  c = mix(c, DEEP, .65 * el(q, vec2(240. + 90. * sin(t * .18), 150. + 60. * cos(t * .15)), vec2(140., 120.), .8));
  c = mix(c, mix(LIGHT, MILK, .6 * wv(t, .2, 0.)), el(q, vec2(55. + 50. * sin(t * .21), 365. + 45. * cos(t * .17)),
                        vec2(182., 281.) * (1. + .1 * sin(t * .27)), .35));
  c = mix(c, mix(LIGHT, MILK, .6 * wv(t, .23, 2.)), el(q, vec2(333. + 45. * cos(t * .19 + 1.), 276. + 40. * sin(t * .23)),
                        vec2(137., 155.) * (1. + .12 * sin(t * .3 + 1.)), .35));
  c = mix(c, LIGHT, .9 * el(q, vec2(200. + 160. * sin(t * .13 + 2.), 330. + 80. * cos(t * .16)), vec2(95., 85.), .5));
  c = mix(c, mix(DEEP, BASE, .5), .5 * el(q, vec2(340. + 70. * sin(t * .16 + 4.), 420. + 40. * cos(t * .2)), vec2(110., 80.), .8));
  c = mix(c, MILK, .7 * el(q, vec2(80. + 70. * sin(t * .2), 190. + 60. * cos(t * .24)), vec2(85., 65.), .8));
  return c;
}

// вариант 3 (обновлён по 964:25733): светлее и бирюзовее — тон #207E8B, свечение #25A3B6, низ справа #1D5A61,
// верх справа #2A595E; блик #3FC0D0
vec3 v3(vec2 p, float H, float t) {
  const vec3 DARK = vec3(.114, .353, .380), MID = vec3(.125, .494, .545);
  const vec3 GLOW = vec3(.145, .639, .714), HI = vec3(.247, .753, .816), TOP = vec3(.165, .349, .369);
  vec2 q = flow(p, t);
  vec3 c = DARK;
  c = mix(c, MID, .95 * el(q, vec2(200. + 60. * sin(t * .15), 210. + 45. * cos(t * .13)), vec2(430., 330.), .7));
  c = mix(c, mix(GLOW, HI, .5 * wv(t, .19, 0.)), .95 * el(q, vec2(45. + 55. * sin(t * .21), 300. + 50. * cos(t * .17)),
                             vec2(190., 300.) * (1. + .1 * sin(t * .27)), .75));
  c = mix(c, mix(GLOW, MID, .3 + .4 * wv(t, .23, 2.)), .85 * el(q, vec2(285. + 60. * cos(t * .19 + 1.), 230. + 45. * sin(t * .23)),
                                  vec2(184., 150.) * (1. + .12 * sin(t * .3 + 1.)), .8));
  c = mix(c, HI, .65 * el(q, vec2(180. + 160. * sin(t * .13 + 2.), 170. + 90. * cos(t * .16)), vec2(95., 85.), .7));
  c = mix(c, TOP, .7 * el(q, vec2(420. + 50. * sin(t * .18 + 3.), 30. + 40. * cos(t * .2)), vec2(170., 120.), .8));
  c = mix(c, DARK, .6 * el(q, vec2(420. + 40. * cos(t * .14 + 1.), 400. + 30. * sin(t * .17)), vec2(170., 110.), .8));
  return c;
}

vec3 pick(float i, vec2 p, float H, float t) {
  if (i < .5) return v1(p, H, t);
  if (i < 1.5) return v2(p, H, t);
  return v3(p, H, t);
}

void main() {
  vec2 uv = gl_FragCoord.xy / R; uv.y = 1. - uv.y;
  float H = 440. * R.y / R.x;              // высота шапки в пикселях макета
  vec2 p = vec2(uv.x * 440., uv.y * H);
  vec3 c = K > .999 ? pick(B, p, H, T) : mix(pick(A, p, H, T), pick(B, p, H, T), K);
  // зерно против полос; аргументы маленькие, чтобы не переполнять и 16-битную точность
  vec2 g = mod(gl_FragCoord.xy, 64.);
  c += (fract(sin(dot(g, vec2(.129898, .78233))) * 437.585) - .5) / 255.;
  c = clamp(c, 0., 1.);
  gl_FragColor = vec4(c, 1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('hero shader', gl.getProgramInfoLog(prog));
    hero.classList.add('no-gl'); setVariant(saved, false); return;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(aLoc);
  gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n), uR = U('R'), uT = U('T'), uA = U('A'), uB = U('B'), uK = U('K');

  const SCALE = .5;
  const SPEED = 1.7; // скорость течения (1 — исходная, медленная)
  let t = 6, last = 0, raf = 0;   // старт не с нуля: в t=0 все синусы в фазе и картинка «плоская»
  const draw = () => { gl.uniform2f(uR, canvas.width, canvas.height); gl.uniform1f(uT, t); gl.uniform1f(uA, A); gl.uniform1f(uB, B); gl.uniform1f(uK, K); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const resize = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * SCALE)), h = Math.max(1, Math.round(canvas.clientHeight * SCALE));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); draw(); }
  };
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const live = () => device.dataset.screen === 'main' && !hero.classList.contains('still') && !document.hidden;
  const frame = now => {
    raf = 0;
    let morphing = false;
    if (morphStart) {
      const k = Math.min(1, (now - morphStart) / MORPH);
      K = ease(k);
      morphing = k < 1; if (!morphing) morphStart = 0;
    }
    if (!live() && !morphing) { last = 0; draw(); return; }
    if (last && !reduce) t += Math.min(.1, (now - last) / 1000) * SPEED;
    last = now;
    draw();
    if (!reduce || morphing) raf = requestAnimationFrame(frame);
  };
  kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas); else addEventListener('resize', resize);
  resize();
  // страховка: если холст на этом устройстве не рисует (пиксель чёрный или не прочитался), уходим на CSS-фон
  const verify = () => {
    if (!canvas.width || !canvas.height) return false;
    draw();
    const px = new Uint8Array(4);
    gl.readPixels(canvas.width >> 1, canvas.height >> 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return gl.getError() === gl.NO_ERROR && px[0] + px[1] + px[2] > 30;
  };
  const fail = () => { cancelAnimationFrame(raf); raf = 0; kick = () => {}; hero.classList.add('no-gl'); };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(); });
  let checked = false;
  const check = () => {
    if (checked || canvas.clientWidth < 2) return;
    checked = true;
    if (!verify()) { console.warn('hero shader: canvas check failed, CSS fallback'); fail(); }
  };
  if ('ResizeObserver' in window) new ResizeObserver(check).observe(canvas);
  check();
  setVariant(saved, false);
  new MutationObserver(kick).observe(device, { attributes: true, attributeFilter: ['data-screen'] });
  new MutationObserver(kick).observe(hero, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', kick);
})();
