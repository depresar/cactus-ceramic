/* Cactus Ceramic: общая логика. Все данные макета хранятся только в браузере посетителя. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rub = n => n.toLocaleString('ru-RU') + ' ₽';
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c;
const byId = id => PRODUCTS.find(p => p.id === id);
const cut = p => `assets/img/cut/${p.id}.webp`, ph = n => `assets/img/p/${n}.webp`, link = p => `product.html?id=${p.id}`;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('cactus-' + k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem('cactus-' + k, JSON.stringify(v)) } catch {} }
};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const I = {
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4.4 3.8-6.5 8-6.5s7.4 2.100 8 6.500"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20.500C5.500 16 3 12.800 3 9.200 3 6.500 5 4.600 7.500 4.600c1.900 0 3.500 1 4.500 2.900 1-1.900 2.600-2.900 4.500-2.900C19 4.600 21 6.500 21 9.200c0 3.600-2.500 6.800-9 11.300Z"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M3.500 9.500h17l-1.700 11H5.200zM8 9.500C8 5.500 9.600 3.500 12 3.500s4 2 4 6"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M3 12h18M14 5l7 7-7 7"/></svg>'
};

/* ---------- корзина и избранное ---------- */
const cart = {
  items: () => store.get('cart', []).filter(i => byId(i.id)),
  count: () => cart.items().reduce((s, i) => s + i.n, 0),
  sum: () => cart.items().reduce((s, i) => s + i.n * byId(i.id).price, 0),
  set(id, n) {
    const max = byId(id).qty; let a = cart.items(), it = a.find(i => i.id === id);
    n = Math.min(n, max);
    if (n < 1) a = a.filter(i => i.id !== id); else if (it) it.n = n; else a.push({ id, n });
    store.set('cart', a); sync();
  },
  n: id => cart.items().find(i => i.id === id)?.n || 0
};
const fav = {
  all: () => store.get('fav', []).filter(byId),
  toggle(id) { const a = fav.all(); store.set('fav', a.includes(id) ? a.filter(x => x !== id) : [...a, id]); sync() }
};
function sync() {
  $$('[data-count=cart]').forEach(e => { const n = cart.count(); e.textContent = n || ''; e.hidden = !n });
  $$('[data-count=fav]').forEach(e => { const n = fav.all().length; e.textContent = n || ''; e.hidden = !n });
  $$('[data-fav]').forEach(b => { const on = fav.all().includes(b.dataset.fav); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) });
  $$('[data-add]').forEach(b => {
    const n = cart.n(b.dataset.add); b.classList.toggle('done', !!n);
    $('span', b).textContent = n ? 'В корзине' : 'В корзину';
  });
  drawCart(); document.dispatchEvent(new Event('cactus'));
}

/* ---------- карточка товара ---------- */
function card(p) {
  return `<article class="card${p.qty ? '' : ' out'}">
    <a class="card-pic" href="${link(p)}" tabindex="-1" aria-hidden="true">
      <img class="live" src="${ph(p.photos[0])}" alt="" loading="lazy"><img class="cut" src="${cut(p)}" alt="" loading="lazy"></a>
    <button class="heart" data-fav="${p.id}" aria-label="В избранное: ${esc(p.name)}">${I.heart}</button>
    <div class="card-txt"><h3><a href="${link(p)}">${esc(p.name)}</a></h3><p>${p.size}</p>
    <div class="card-buy"><b>${p.old ? `<s>${rub(p.old)}</s> ` : ''}${rub(p.price)}</b>${p.qty
      ? `<button class="mini" data-add="${p.id}" aria-label="${esc(p.name)}: в корзину"><span>В корзину</span></button>`
      : `<button class="mini ghost" data-wait="${p.id}"><span>Ждать</span></button>`}</div></div></article>`;
}

/* ---------- шапка, подвал, панели ---------- */
const page = document.body.dataset.page;
const nav = [['catalog', 'Каталог'], ['portfolio', 'Портфолио'], ['brand', 'О бренде'], ['customers', 'Покупателям'], ['contacts', 'Контакты']];
const a = ([k, t]) => `<a href="${k}.html"${page === k ? ' aria-current="page"' : ''}>${t}</a>`;
const logo = `<a class="logo" href="index.html" aria-label="Cactus Ceramic, на главную"><img src="assets/img/cactus.webp" alt="" width="26" height="37"><span>Cactus Ceramic</span></a>`;
document.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#main">К содержанию</a>
<header class="top"><div class="top-in">
  <nav class="nav" aria-label="Основное меню">${nav.slice(0, 3).map(a).join('')}</nav>
  <button class="burger" data-open="menu">Меню</button>
  ${logo}
  <div class="tools"><nav class="nav" aria-label="Дополнительное меню">${nav.slice(3).map(a).join('')}</nav>
    <button class="ico" data-open="search" aria-label="Поиск">${I.search}</button>
    <a class="ico wide" href="account.html" aria-label="Личный кабинет">${I.user}</a>
    <a class="ico wide" href="account.html#fav" aria-label="Избранное">${I.heart}<i data-count="fav" hidden></i></a>
    <button class="ico" data-open="cart" aria-label="Корзина">${I.bag}<i data-count="cart" hidden></i></button></div>
</div></header>`);
document.body.insertAdjacentHTML('beforeend', `<footer class="foot"><div class="wrap">
  <div class="foot-top"${$('#request') ? ' hidden' : ''}><p class="foot-say">Есть идея для подачи или пространства? Расскажите, слепим.</p>
    <div class="foot-act"><a class="btn light" href="portfolio.html#request"><span>Обсудить проект</span></a><a class="tel" href="tel:+79673060926">+7 (967) 306-09-26</a></div></div>
  <div class="foot-cols">
    <div><h4>Магазин</h4>${Object.entries(CATS).map(([k, t]) => `<a href="catalog.html?cat=${k}">${t}</a>`).join('')}</div>
    <div><h4>Cactus Ceramic</h4>${nav.map(a).join('')}<a href="account.html">Личный кабинет</a></div>
    <div><h4>Связаться</h4><a href="mailto:cactusceramic@yandex.ru">cactusceramic@yandex.ru</a><p>Краснодарский край, Краснодар, посёлок Берёзовый</p></div>
    <div><h4>Реквизиты</h4><p>ИП Денисова Оксана Николаевна<br>ОГРНИП 320237500318223<br>ИНН 236800013420</p><a href="privacy.html">Политика обработки данных</a></div>
  </div>
  <div class="foot-mark" aria-hidden="true">Cactus Ceramic</div></div></footer>
<dialog class="panel right" id="cart" aria-label="Корзина"></dialog>
<dialog class="menu" id="menu" aria-label="Меню"><div class="menu-rim" data-contour aria-hidden="true"></div><div class="menu-top"><button class="burger" data-close>Закрыть</button><a class="ico" href="account.html" aria-label="Личный кабинет">${I.user}</a><a class="ico" href="account.html#fav" aria-label="Избранное">${I.heart}<i data-count="fav" hidden></i></a></div>
  <div class="menu-mid"><nav class="menu-nav">${nav.map(a).join('')}</nav><nav class="menu-cats" aria-label="Разделы каталога">${Object.entries(CATS).map(([k, t]) => `<a href="catalog.html?cat=${k}">${t}</a>`).join('')}</nav></div>
  <div class="menu-foot"><a class="tel" href="tel:+79673060926">+7 (967) 306-09-26</a><a href="mailto:cactusceramic@yandex.ru">cactusceramic@yandex.ru</a></div></dialog>
<dialog class="panel topdown" id="search" aria-label="Поиск"><div class="wrap"><div class="search-line">${I.search}<input id="q" type="search" placeholder="Устрица, бокал, кобальт…" aria-label="Поиск по каталогу" autocomplete="off"><button class="ico" data-close aria-label="Закрыть">${I.x}</button></div><div class="search-out" id="found" aria-live="polite"></div></div></dialog>
<dialog class="gal" id="gal" aria-label="Галерея"></dialog>
<dialog class="modal" id="wait" aria-label="Сообщить о поступлении"></dialog><div class="toast" role="status"></div>`);

const open = id => { const d = $('#' + id); if (!d.open) { d.tabIndex = -1; d.showModal(); d.focus() } if (id === 'search') { find(''); $('#q').value = ''; $('#q').focus() } };
const toast = t => { const e = $('.toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 4200) };

function drawCart() {
  const it = cart.items(), d = $('#cart');
  d.innerHTML = `<div class="panel-head"><h2>Корзина</h2><button class="ico" data-close aria-label="Закрыть">${I.x}</button></div>` + (it.length
    ? `<div class="lines">${it.map(line).join('')}</div><div class="panel-end"><div class="sum"><span>Итого</span><b>${rub(cart.sum())}</b></div><p class="note">Доставку СДЭК посчитаем по весу и объёму. Все посылки застрахованы.</p><a class="btn full" href="checkout.html"><span>Оформить заказ</span></a></div>`
    : `<div class="empty"><img src="assets/img/cut/oyster-1.webp" alt=""><p>Здесь пока пусто. Зато в наличии есть пять вещей, готовых уехать к вам.</p><a class="btn" href="catalog.html?stock=1"><span>Смотреть в наличии</span></a></div>`);
}
const line = ({ id, n }) => { const p = byId(id); return `<div class="item"><a href="${link(p)}"><img src="${cut(p)}" alt=""></a><div><a href="${link(p)}">${esc(p.name)}</a><small>${p.size}</small>
  <div class="qty"><button data-q="${id}" data-n="${n - 1}" aria-label="Меньше">−</button><output>${n}</output><button data-q="${id}" data-n="${n + 1}" aria-label="Больше"${n >= p.qty ? ' disabled' : ''}>+</button>${p.qty === 1 ? '<em>единственный экземпляр</em>' : ''}</div></div><b>${rub(p.price * n)}</b></div>` };

const norm = s => s.toLowerCase().replace(/ё/g, 'е');
function search(q) {
  const w = norm(q).split(/\s+/).filter(Boolean).map(x => x.length > 4 ? x.slice(0, -1) : x);
  return PRODUCTS.filter(p => { const t = norm([p.name, CATS[p.cat], GLAZES[p.glaze].name, p.lead, p.text.join(' '), p.size].join(' ')); return w.every(x => t.includes(x)) });
}
function find(q) {
  const r = q.trim() ? search(q) : PRODUCTS.filter(p => p.qty);
  $('#found').innerHTML = `<p class="note">${q.trim() ? (r.length ? `Нашли ${r.length} ${plural(r.length, 'вещь', 'вещи', 'вещей')}` : 'Такого пока нет. Попробуйте «устрица», «бокал» или «кобальт»') : 'Сейчас в наличии'}</p><div class="hits">${r.map(p => `<a class="hit" href="${link(p)}"><img src="${cut(p)}" alt=""><span>${esc(p.name)}</span><small>${p.qty ? rub(p.price) : 'Нет в наличии'}</small></a>`).join('')}</div>`;
}

document.addEventListener('click', e => {
  const t = e.target, b = s => t.closest(s); let m;
  if (m = b('[data-open]')) open(m.dataset.open);
  else if (m = b('[data-gal]')) gallery(m.dataset.gal, +m.dataset.i || 0);
  else if (m = b('[data-go]')) galGo(m.dataset.go);
  else if (b('[data-close]')) t.closest('dialog').close();
  else if (t.tagName === 'DIALOG') t.close();
  else if (m = b('[data-fav]')) fav.toggle(m.dataset.fav);
  else if (m = b('[data-add]')) { if (!cart.n(m.dataset.add)) cart.set(m.dataset.add, 1); open('cart') }
  else if (m = b('[data-q]')) cart.set(m.dataset.q, +m.dataset.n);
  else if (m = b('[data-wait]')) {
    const p = byId(m.dataset.wait);
    $('#wait').innerHTML = `<button class="ico" data-close aria-label="Закрыть">${I.x}</button><img src="${cut(p)}" alt=""><form data-demo="Записали! Напишем, когда «${esc(p.name)}» появится. (Макет: письмо не отправляется)"><h2>${esc(p.name)}</h2><p>Сейчас нет в наличии. Оставьте почту, и мы напишем, как только вещь выйдет из печи.</p><label>Почта<input type="email" id="wait-mail" required autocomplete="email"></label><button class="btn full"><span>Сообщить мне</span></button></form>`;
    open('wait');
  }
});
document.addEventListener('submit', e => { const f = e.target.closest('[data-demo]'); if (f) { e.preventDefault(); f.closest('dialog')?.close(); toast(f.dataset.demo); f.reset() } });
$('#q').addEventListener('input', e => find(e.target.value));
$('#q').addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); $('#search').close() } });
addEventListener('storage', sync);

/* ---------- галерея ---------- */
/* id: проект из PROJECTS или товар ("p:oyster-1") */
let galN = 0;
function gallery(id, i = 0) {
  const pr = PROJECTS.find(p => p.id === id), it = pr ? null : byId(id.slice(2)), d = $('#gal');
  if (!pr && !it) return;
  const pics = pr ? pr.pics.map(([n, t]) => [`assets/img/${n}.webp`, t]) : it.photos.map((n, k) => [ph(n), `${it.name}, фото ${k + 1}`]);
  galN = pics.length;
  d.innerHTML = `<div class="gal-top"><div><h2>${esc((pr || it).name)}</h2><p>${esc(pr ? pr.kind : it.size)}</p></div><output id="gal-c"></output><button class="ico" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="gal-track" tabindex="0">${pics.map(([s, t]) => `<figure><img src="${s}" alt="${esc(t)}" loading="lazy"></figure>`).join('')}</div>
    <button class="gal-nav prev" data-go="prev" aria-label="Назад">${I.arrow}</button><button class="gal-nav next" data-go="next" aria-label="Вперёд">${I.arrow}</button>
    <div class="gal-end"><p>${esc(pr ? pr.text : it.lead)}</p><div class="gal-th">${pics.map(([s, t], k) => `<button data-go="${k}" aria-label="${esc(t)}"><img src="${s}" alt=""></button>`).join('')}</div></div>`;
  open('gal');
  const tr = $('.gal-track'), mark = () => { const n = Math.round(tr.scrollLeft / tr.clientWidth); $('#gal-c').textContent = `${n + 1} из ${galN}`; $$('.gal-th button').forEach((e, k) => e.setAttribute('aria-current', k === n)) };
  tr.scrollTo({ left: i * tr.clientWidth, behavior: 'instant' }); tr.addEventListener('scroll', mark, { passive: true }); mark();
}
function galGo(w) {
  const tr = $('.gal-track'), n = Math.round(tr.scrollLeft / tr.clientWidth), k = w === 'prev' ? (n - 1 + galN) % galN : w === 'next' ? (n + 1) % galN : +w;
  tr.scrollTo({ left: k * tr.clientWidth, behavior: calm ? 'instant' : 'smooth' });
}
$('#gal').addEventListener('keydown', e => { const w = { ArrowLeft: 'prev', ArrowRight: 'next' }[e.key]; if (w) { e.preventDefault(); galGo(w) } });

/* ---------- медленная лента: едет сама, но её можно листать пальцем и мышью ---------- */
function reel(el) {
  el.innerHTML = [0, 1].map(k => `<div class="reel-set"${k ? ' aria-hidden="true"' : ''}>${PROJECTS.flatMap(p => p.pics.slice(0, 3).map(([n, t], i) => `<button data-gal="${p.id}" data-i="${i}"${k ? ' tabindex="-1"' : ''}><img src="assets/img/${n}.webp" alt="${esc(t)}" loading="lazy" draggable="false"><span>${esc(t)}</span></button>`)).join('')}</div>`).join('');
  let skip = 0, x = 0, hold = false, seen = false, last = 0, drag = null, wait;
  const rest = () => { hold = true; clearTimeout(wait); wait = setTimeout(() => { x = el.scrollLeft; hold = false }, 1600) };
  const step = t => {
    const dt = Math.min(50, t - last); last = t;
    if (!hold && seen && !drag && !$('dialog[open]')) { const w = el.scrollWidth / 2; x = (x + dt * .028) % w; el.scrollLeft = x }
    if (seen) requestAnimationFrame(step);
  };
  if (!calm) new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { last = performance.now(); x = el.scrollLeft; requestAnimationFrame(step) } }).observe(el);
  ['wheel', 'touchstart', 'touchmove', 'touchend', 'focusin'].forEach(n => el.addEventListener(n, rest, { passive: true }));
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') drag = { x: e.clientX, l: el.scrollLeft, moved: false } });
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true; if (drag.moved) { const w = el.scrollWidth / 2; el.scrollLeft = ((drag.l - dx) % w + w) % w } });
  addEventListener('pointerup', () => { if (!drag) return; const m = drag.moved; drag = null; x = el.scrollLeft; if (m) skip = performance.now() + 80 });
  el.addEventListener('click', e => { if (performance.now() < skip) { e.stopPropagation(); e.preventDefault() } }, true);
}
$$('[data-reel]').forEach(reel);

/* ---------- движение ---------- */
const head = $('.top'), onScroll = () => {
  head.classList.toggle('solid', scrollY > 40);
  if (calm) return;
  $$('[data-p]').forEach(e => { const r = e.getBoundingClientRect(); e.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height))).toFixed(3)) });
};
let tick; addEventListener('scroll', () => { tick ||= requestAnimationFrame(() => { tick = 0; onScroll() }) }, { passive: true }); addEventListener('resize', onScroll);
if (!calm && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target) } }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-rv]').forEach(e => { e.classList.add('rv'); io.observe(e) });
}
fetch('assets/img/contour.svg').then(r => r.text()).then(s => $$('[data-contour]').forEach(e => e.innerHTML = s)).catch(() => {});
$$('[data-cards]').forEach(e => { const ids = e.dataset.cards.split(' '); e.innerHTML = ids.map(i => card(byId(i))).join('') });
sync(); onScroll();
