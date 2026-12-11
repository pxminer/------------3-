/* ===== BLACKLINE · script.js (ES module) · етап 1 =====
   Lenis + GSAP/ScrollTrigger беруться з CDN (глобальні змінні, див. index.html) */

function boot() {
const root = document.documentElement;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ===== ЕТАП 3: онлайн-запис (слухає book:open, зберігає запис у localStorage) ===== */
function initBooking() {
  const box = $('#bk'), flow = $('#bk-flow'), mine = $('#bk-mine');
  if (!box || !flow || !mine) return;
  const KEY = 'blackline:booking';
  const SV = { cut: ['Чоловіча стрижка', 600, 45], beard: ['Борода', 400, 30], combo: ['Комплекс', 900, 75], royal: ['Королівське гоління', 550, 40], kids: ['Дитяча стрижка', 400, 30] };
  const MS = { artem: ['Артем Корецький', 'Фейди й класичні стрижки'], danylo: ['Данило Мельник', 'Борода й королівське гоління'], maksym: ['Максим Остапенко', 'Укладка й текстурні стрижки'] };
  const STEPS = ['Послуга', 'Майстер', 'Дата й час', 'Контакти'];
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const load = () => { try { const b = JSON.parse(localStorage.getItem(KEY)); return b && SV[b.service] && MS[b.master] && b.date && b.time ? b : null; } catch { return null; } };
  const store = (b) => { try { b ? localStorage.setItem(KEY, JSON.stringify(b)) : localStorage.removeItem(KEY); } catch { /* приватний режим */ } };

  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (v) => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
  const days = () => Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
  const fmtShort = (d) => d.toLocaleDateString('uk-UA', { weekday: 'short', day: 'numeric', month: 'short' });
  const fmtLong = (v) => parse(v).toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' });
  const slots = Array.from({ length: 21 }, (_, i) => `${pad(10 + (i >> 1))}:${i % 2 ? '30' : '00'}`); // 10:00–20:00
  // демо-зайнятість: стабільно для пари день+час+майстер
  const busy = (d, t, m) => [...(d + t + m)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 4 === 0;
  const past = (d, t) => { const [h, mi] = t.split(':').map(Number); const x = parse(d); x.setHours(h, mi); return x < new Date(Date.now() + 30 * 60000); };

  let saved = load(), just = false;
  const s = { step: saved ? 0 : 1, service: null, master: null, date: null, time: null, name: '', phone: '', err: '' };

  const opt = (act, v, on, title, sub = '', dis = false, sm = false) =>
    `<button type="button" class="bk__opt${sm ? ' bk__opt--sm' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${on}"${dis ? ' disabled' : ''}><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</button>`;
  const summary = () => `<ul class="bk__sum"><li>${SV[s.service][0]}, ${SV[s.service][1]} ₴</li><li>Майстер: ${MS[s.master][0]}</li><li>${fmtLong(s.date)}, ${s.time}</li></ul>`;

  const view = () => {
    const bar = `<ol class="bk__bar" aria-label="Кроки запису">${STEPS.map((n, i) => { const k = i + 1; return `<li><button type="button" class="${k === s.step ? 'is-on' : k < s.step ? 'is-done' : ''}" data-act="goto" data-v="${k}"${k >= s.step ? ' disabled' : ''}${k === s.step ? ' aria-current="step"' : ''}>${k}. ${n}</button></li>`; }).join('')}</ol>`;
    let body = '';
    if (s.step === 1) body = `<h3 tabindex="-1">Оберіть послугу</h3><div class="bk__grid">${Object.entries(SV).map(([k, [n, p, t]]) => opt('service', k, s.service === k, n, `${t} хв · ${p} ₴`)).join('')}</div>`;
    if (s.step === 2) body = `<h3 tabindex="-1">Оберіть майстра</h3><div class="bk__grid">${Object.entries(MS).map(([k, [n, r]]) => opt('master', k, s.master === k, n, r)).join('')}</div>`;
    if (s.step === 3) {
      body = `<h3 tabindex="-1">Дата й час</h3><div class="bk__grid bk__grid--d">${days().map((d) => opt('date', iso(d), s.date === iso(d), fmtShort(d), '', false, true)).join('')}</div>`;
      body += s.date
        ? `<div class="bk__grid bk__grid--t">${slots.map((t) => opt('time', t, s.time === t, t, '', busy(s.date, t, s.master) || past(s.date, t), true)).join('')}</div>`
        : '<p class="hint">Спершу оберіть день.</p>';
      body += `<div class="bk__actions"><button type="button" class="btn btn--ghost" data-act="back">Назад</button><button type="button" class="btn" data-act="next"${s.date && s.time ? '' : ' disabled'}>Далі</button></div>`;
    }
    if (s.step === 4) body = `<h3 tabindex="-1">Ваші контакти</h3>${summary()}<form class="bk__form" novalidate>
      <label>Ім'я<input name="client-name" autocomplete="off" placeholder="Як до вас звертатись" value="${esc(s.name)}"></label>
      <label>Телефон<input name="client-phone" type="tel" inputmode="tel" autocomplete="off" placeholder="+380 50 123 45 67" value="${esc(s.phone)}"></label>
      <p class="bk__err" role="alert">${esc(s.err)}</p>
      <div class="bk__actions"><button type="button" class="btn btn--ghost" data-act="back">Назад</button><button type="submit" class="btn">Підтвердити запис</button></div></form>`;
    return bar + body;
  };

  const card = () => !saved ? '' : `<div class="bk__card" role="status"><h3>Ваш запис</h3>${just ? '<p class="bk__ok">Запис підтверджено. Чекаємо вас!</p>' : ''}<ul class="bk__sum"><li>${SV[saved.service][0]}, ${SV[saved.service][1]} ₴</li><li>Майстер: ${MS[saved.master][0]}</li><li>${fmtLong(saved.date)}, ${saved.time}</li><li>${esc(saved.name)}, ${esc(saved.phone)}</li></ul><div class="bk__actions"><button type="button" class="btn btn--sm" data-act="new">Новий запис</button><button type="button" class="btn btn--sm btn--ghost" data-act="cancel">Скасувати запис</button></div></div>`;

  // focus: undefined = не чіпати, 'h' = заголовок кроку, [act, v] = повернути фокус на кнопку
  const draw = (focus) => {
    mine.innerHTML = card();
    flow.hidden = !s.step;
    flow.innerHTML = s.step ? view() : '';
    if (focus === 'h') $('h3', flow)?.focus({ preventScroll: true });
    else if (focus) $(`[data-act="${focus[0]}"][data-v="${focus[1]}"]`, flow)?.focus({ preventScroll: true });
  };

  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const a = b.dataset.act, v = b.dataset.v;
    if (a === 'service') { s.service = v; s.step = s.master ? 3 : 2; draw('h'); }
    else if (a === 'master') { if (s.master !== v) s.date = s.time = null; s.master = v; s.step = 3; draw('h'); }
    else if (a === 'date') { s.date = v; s.time = null; draw([a, v]); }
    else if (a === 'time') { s.time = v; draw([a, v]); }
    else if (a === 'next') { s.step = 4; draw('h'); }
    else if (a === 'back') { s.step = Math.max(1, s.step - 1); draw('h'); }
    else if (a === 'goto') { s.step = +v; draw('h'); }
    else if (a === 'new') { just = false; s.step = 1; draw('h'); }
    else if (a === 'cancel') { saved = null; just = false; store(null); s.step = 1; draw(); }
  });

  box.addEventListener('input', (e) => {
    if (e.target.name === 'client-name') s.name = e.target.value;
    if (e.target.name === 'client-phone') s.phone = e.target.value;
  });

  box.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target, name = f.elements['client-name'].value.trim(), phone = f.elements['client-phone'].value.trim();
    const fail = (msg, el) => { s.err = msg; $('.bk__err', f).textContent = msg; el.focus(); };
    if (name.length < 2) return fail("Вкажіть ім'я (мінімум 2 символи).", f.elements['client-name']);
    if (phone.replace(/\D/g, '').length < 10) return fail('Вкажіть телефон повністю (мінімум 10 цифр).', f.elements['client-phone']);
    saved = { service: s.service, master: s.master, date: s.date, time: s.time, name, phone };
    store(saved);
    just = true;
    Object.assign(s, { step: 0, service: null, master: null, date: null, time: null, name: '', phone: '', err: '' });
    draw();
    $('.bk__card', mine)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });

  // усі кнопки "Записатися" (data-book) приходять сюди з делегованого обробника нижче
  document.addEventListener('book:open', (e) => {
    const { service, master } = e.detail || {};
    if (SV[service]) s.service = service;
    if (MS[master]) { if (s.master !== master) s.date = s.time = null; s.master = master; }
    if (service || master || !s.step) s.step = !s.service ? 1 : !s.master ? 2 : 3;
    draw('h');
  });

  draw();
}
try { initBooking(); } catch (err) { console.error('[BLACKLINE] Запис не ініціалізовано:', err); }

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const { gsap, ScrollTrigger, Lenis } = window;
const canAnimate = !reduce && !!gsap && !!ScrollTrigger;

// без GSAP (або з reduced-motion) контент одразу видно, без прихованих початкових станів
if (!canAnimate) root.classList.remove('js');
if (canAnimate) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });
}

/* ---------- Плавний скрол (Lenis) ---------- */
let lenis = null;
if (canAnimate && Lenis) {
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 3) }); // = power3.out
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- Header, бургер, якорі ---------- */
const header = $('.header');
const burger = $('.burger');
const nav = $('#nav');

const setMenu = (open) => {
  nav?.classList.toggle('is-open', open);
  root.classList.toggle('menu-open', open);
  burger?.setAttribute('aria-expanded', String(open));
  burger?.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
  open ? lenis?.stop() : lenis?.start();
};
burger?.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));
matchMedia('(min-width: 900px)').addEventListener('change', (e) => e.matches && setMenu(false));

const onScroll = () => header?.classList.toggle('is-scrolled', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const target = $(a.getAttribute('href'));
  if (!target) return; // секція ще не додана (етапи 2–4)
  e.preventDefault();
  setMenu(false);
  const offset = a.getAttribute('href') === '#top' ? 0 : -(header?.offsetHeight || 80);
  try {
    if (!lenis) throw 0; // Lenis не завантажився: нативна прокрутка (offset дає scroll-margin-top у CSS)
    lenis.scrollTo(target, { offset, duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 3) });
  } catch {
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
});

// Усі кнопки "Записатися" мають data-book (+ data-service / data-master).
// На етапі 3 форма запису слухає цю подію й підставляє вибір.
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-book]');
  if (!b) return;
  document.dispatchEvent(new CustomEvent('book:open', {
    detail: { service: b.dataset.service || null, master: b.dataset.master || null },
  }));
});

// активний пункт меню за поточною секцією
const spyLinks = $$('.nav a');
const spy = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting &&
  spyLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id))),
{ rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach((s) => spy.observe(s));

/* ---------- Hero: вхід, Ken Burns, лічильники, parallax ---------- */
if (canAnimate) {
  const counters = $$('[data-count]');
  counters.forEach((el) => (el.textContent = (0).toFixed(+(el.dataset.dec || 0))));
  const countUp = () => counters.forEach((el) => {
    const o = { v: 0 }, dec = +(el.dataset.dec || 0);
    gsap.to(o, { v: +el.dataset.count, duration: 1.8, onUpdate: () => (el.textContent = o.v.toFixed(dec)) });
  });

  const tl = gsap.timeline({ delay: 0.1 });
  tl.from('.hero__media', { autoAlpha: 0, duration: 1.8, ease: 'power3.inOut' }, 0)
    .from('.hero__img', { scale: 1.25, duration: 3.2 }, 0)
    .from('.logo, .header__cta, .burger', { y: -16, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.3)
    .from('.hero .pill', { y: 16, autoAlpha: 0, duration: 0.9 }, 0.45)
    .from('.line__in', { yPercent: 115, autoAlpha: 0, duration: 1.2, stagger: 0.12 }, 0.5)
    .from('.hero__sub, .hero__cta', { y: 24, autoAlpha: 0, duration: 1, stagger: 0.1 }, 1.1)
    .from('.strip__item', { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 1.3)
    .add(countUp, 1.4);
  if (matchMedia('(min-width: 900px)').matches) {
    tl.from('.nav a', { y: -14, opacity: 0, duration: 0.9, stagger: 0.07 }, 0.4);
  }

  // Ken Burns: повільний zoom туди-сюди, на паузі коли hero поза екраном
  const kb = gsap.to('.hero__img', { scale: 1.14, duration: 26, ease: 'power3.inOut', yoyo: true, repeat: -1, delay: 3.2 });

  // parallax: фон, текст і контурне слово рухаються з різною швидкістю та в різні боки
  const st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, onToggle: (s) => kb.paused(!s.isActive) };
  gsap.to('.hero__media', { yPercent: 14, ease: 'none', scrollTrigger: st });
  gsap.to('.hero__inner', { yPercent: -10, ease: 'none', scrollTrigger: { ...st, onToggle: undefined } });
  gsap.to('.hero__ghost', { xPercent: -22, ease: 'none', scrollTrigger: { ...st, onToggle: undefined } });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/* ---------- Курсор, "ліхтарик", magnetic (тільки миша) ---------- */
if (canAnimate && fine && $('.cursor') && $('.spot')) {
  root.classList.add('has-cursor');
  const cur = $('.cursor'), spot = $('.spot');
  gsap.set([cur, spot], { xPercent: -50, yPercent: -50 });
  const q = (el, d) => [gsap.quickTo(el, 'x', { duration: d, ease: 'power3.out' }), gsap.quickTo(el, 'y', { duration: d, ease: 'power3.out' })];
  const [cx, cy] = q(cur, 0.35), [sx, sy] = q(spot, 1.1);

  addEventListener('pointermove', (e) => {
    root.classList.add('is-moved');
    cx(e.clientX); cy(e.clientY); sx(e.clientX); sy(e.clientY);
  }, { passive: true });

  // росте на кнопках, посиланнях і фото ([data-cursor] / .photo)
  document.addEventListener('pointerover', (e) => {
    const big = e.target.closest('[data-cursor], .photo');
    const small = e.target.closest('a, button');
    gsap.to(cur, { scale: big ? 4.4 : small ? 2.6 : 1, duration: 0.5 });
    cur.classList.toggle('is-active', !!(big || small));
  });

  $$('.magnetic').forEach((el) => {
    const [mx, my] = q(el, 0.7);
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * 0.35);
      my((e.clientY - r.top - r.height / 2) * 0.35);
    });
    el.addEventListener('pointerleave', () => { mx(0); my(0); });
  });
}

/* ===== ЕТАП 2: scroll-reveal, parallax-слова, 3D-tilt, шторка робіт, до/після ===== */

/* повзунок до/після: миша й палець, клавіатура (працює і без GSAP) */
const ba = $('#ba');
if (ba) {
  const handle = $('.ba__handle', ba);
  const setPos = (v) => {
    v = Math.max(0, Math.min(100, v));
    ba.style.setProperty('--pos', v + '%');
    handle.setAttribute('aria-valuenow', Math.round(v));
  };
  const fromEvent = (e) => { const r = ba.getBoundingClientRect(); setPos(((e.clientX - r.left) / r.width) * 100); };
  ba.addEventListener('pointerdown', (e) => { ba.setPointerCapture(e.pointerId); fromEvent(e); });
  ba.addEventListener('pointermove', (e) => ba.hasPointerCapture(e.pointerId) && fromEvent(e));
  handle.addEventListener('keydown', (e) => {
    const v = +handle.getAttribute('aria-valuenow');
    const next = { ArrowLeft: v - 5, ArrowRight: v + 5, Home: 0, End: 100 }[e.key];
    if (next !== undefined) { e.preventDefault(); setPos(next); }
  });

  // один підказувальний рух, коли блок вперше потрапляє в кадр
  if (canAnimate) {
    const o = { v: 92 };
    setPos(92);
    ScrollTrigger.create({
      trigger: ba, start: 'top 75%', once: true,
      onEnter: () => gsap.to(o, { v: 50, duration: 1.8, ease: 'power3.inOut', onUpdate: () => setPos(o.v) }),
    });
  }
}

if (canAnimate) try {
  // заголовки секцій: по рядках
  $$('.sec-title').forEach((t) => gsap.from($$('.line__in', t), {
    yPercent: 115, autoAlpha: 0, duration: 1.2, stagger: 0.12,
    scrollTrigger: { trigger: t, start: 'top 88%', once: true },
  }));

  // послуги, майстри, блок до/після: картки зі stagger
  ['.svc', '.master', '.ba-wrap'].forEach((sel) => {
    gsap.set(sel, { y: 36, autoAlpha: 0 }); // ховає JS, тож без JS картки видно
    ScrollTrigger.batch(sel, {
      start: 'top 90%', once: true,
      onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.12 }),
    });
  });

  // контурні слова на фоні рухаються проти напрямку скролу
  $$('[data-ghost]').forEach((g) => {
    const d = +g.dataset.ghost;
    gsap.fromTo(g, { xPercent: d > 0 ? 4 : -22 }, {
      xPercent: d > 0 ? -22 : 4, ease: 'none',
      scrollTrigger: { trigger: g.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // роботи: картка плавно з'являється, фото відкривається шторкою всередині темної рамки
  gsap.set('.work', { y: 30, autoAlpha: 0 });
  gsap.set('.work__frame img', { clipPath: 'inset(0% 0% 100% 0%)', scale: 1.25, transition: 'none' });
  ScrollTrigger.batch('.work', {
    start: 'top 94%', once: true,
    onEnter: (els) => els.forEach((w, i) => {
      gsap.to(w, { y: 0, autoAlpha: 1, duration: 0.9, delay: i * 0.1 });
      gsap.to($('.work__frame img', w), { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.4, delay: i * 0.1, ease: 'power3.inOut', clearProps: 'clipPath,transform,transition' });
    }),
  });

  // майстри: 3D-tilt за мишею, на телефоні легкий нахил під пальцем
  $$('.master').forEach((card) => {
    gsap.set(card, { transformPerspective: 900 });
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.7, ease: 'power3.out' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.7, ease: 'power3.out' });
    const move = (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      const k = e.pointerType === 'touch' ? 0.45 : 1;
      ry(px * 14 * k); rx(-py * 14 * k);
      card.style.setProperty('--mx', (px + 0.5) * 100 + '%');
      card.style.setProperty('--my', (py + 0.5) * 100 + '%');
      card.classList.add('is-tilt');
    };
    const reset = () => { rx(0); ry(0); card.classList.remove('is-tilt'); };
    ['pointerdown', 'pointermove'].forEach((n) => card.addEventListener(n, move));
    ['pointerleave', 'pointerup', 'pointercancel'].forEach((n) => card.addEventListener(n, reset));
  });

  // страховка: якщо тригер не спрацював (швидкий скрол, пізнє завантаження), елемент у кадрі все одно з'явиться
  const rescue = () => $$('.sec-title .line__in, .svc, .master, .ba-wrap, .work').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight || r.bottom < 0 || gsap.isTweening(el) || +gsap.getProperty(el, 'opacity') > 0.01) return;
    gsap.to(el, { y: 0, yPercent: 0, autoAlpha: 1, duration: 0.6, overwrite: 'auto' });
    const img = $('.work__frame img', el);
    if (img) gsap.to(img, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.6, overwrite: 'auto', clearProps: 'clipPath,transform,transition' });
  });
  ScrollTrigger.addEventListener('scrollEnd', rescue);
  addEventListener('load', () => { ScrollTrigger.refresh(); setTimeout(rescue, 1500); });
} catch (err) {
  // анімації не завантажились або впали: показуємо все без них
  console.error('[BLACKLINE] Збій анімацій, контент показано без них:', err);
  root.classList.remove('js');
  gsap.set('.sec-title .line__in, .svc, .master, .ba-wrap, .work, .work__frame img', { clearProps: 'all' });
}

/* ---------- Фото: якщо файл не знайдено, показуємо заглушку з назвою файлу ---------- */
$$('img').forEach((img) => {
  const miss = () => {
    const box = img.closest('.tone, .hero__media');
    if (!box) return;
    box.classList.add('is-missing');
    box.dataset.file = img.getAttribute('src');
    console.warn('[BLACKLINE] Не знайдено фото:', img.src);
  };
  if (img.complete && !img.naturalWidth && img.getAttribute('src')) miss();
  else img.addEventListener('error', miss, { once: true });
});

/* ---------- Дозавантажуємо lazy-фото після load, щоб при швидкому скролі не було порожніх місць ---------- */
addEventListener('load', () => $$('img[loading="lazy"]').forEach((i) => (i.loading = 'eager')));

}

// ініціалізація після готовності DOM
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
