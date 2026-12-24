/* Общий блок автора для всех 69 примеров: цены, гарантии, вопросы, обо мне, навигация между работами.
   Данные — data.js (window.PA). Стили со своим префиксом pa-, чтобы не зависеть от страницы. */
(() => {
  const D = window.PA; if (!D) return;
  const folder = decodeURIComponent(location.pathname).split('/').slice(-2)[0];
  const i = D.pages.findIndex(p => folder.startsWith(p.n + ' '));
  if (i < 0) return;
  const p = D.pages[i], N = D.pages.length, prev = D.pages[(i + N - 1) % N], next = D.pages[(i + 1) % N];
  const tg = `https://t.me/${D.tg}`, home = '../index.html', foto = '../_общее/фото.jpg';
  const nice = v => v < 100 ? Math.round(v / 5) * 5 : v < 500 ? Math.round(v / 10) * 10 : Math.round(v / 50) * 50;
  const mid = nice((p.lo + p.hi) / 2), lei = v => `${(Math.ceil(v * D.mdl / 10) * 10).toLocaleString('ru')} лей`, $ = v => lei(v) + p.unit;
  // Наши цены в тексте страницы («от $50», «$30–100») — тоже в леях; №19 — экран вымышленного фрилансера, его не трогаем
  const n10 = v => (Math.ceil(v * D.mdl / 10) * 10).toLocaleString('ru');
  if (p.n !== '19') for (const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); w.nextNode();) {
    const n = w.currentNode; if (!n.data.includes('$') || n.parentElement.closest('script,style')) continue;
    n.data = n.data.replace(/\$\s?(\d+)(?:(\s?[–-]\s?)(\d+))?/g, (_, a, d, b) => n10(+a) + (b ? d + n10(+b) : '') + ' лей');
  }
  const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const short = s => esc(s.split(' + ')[0]).replace(/\//g, '/<wbr>');

  const css = `
.pa,.pa *{box-sizing:border-box}
.pa{--m:#5eead4;--n:#0f1b2d;background:radial-gradient(1200px 500px at 80% -10%,#1d3a5f 0,transparent 60%),var(--n);color:#e8eef6;font:16px/1.55 Manrope,system-ui,-apple-system,Segoe UI,sans-serif;padding:72px 0 40px;margin:0;position:relative;z-index:1;text-align:left;letter-spacing:0}
.pa-w{max-width:1120px;margin:0 auto;padding:0 20px}
.pa h2{font:800 clamp(26px,3.4vw,38px)/1.15 Unbounded,Manrope,system-ui,sans-serif;margin:8px 0 10px;color:#fff;letter-spacing:-.01em;text-transform:none}
.pa h3{font:800 19px/1.3 Manrope,system-ui,sans-serif;margin:0 0 6px;color:#fff;letter-spacing:0;text-transform:none}
.pa p{margin:0;color:#c3cfdd}
.pa a{color:inherit;text-decoration:none}
.pa-tag{display:inline-block;font:800 12px/1 Manrope,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--m)}
.pa-lead{max-width:680px;margin-bottom:26px!important}
.pa-tiers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:14px}
.pa-t{background:#ffffff0d;border:1px solid #ffffff1f;border-radius:22px;padding:22px;transition:transform .25s,border-color .25s}
.pa-t:hover{transform:translateY(-4px);border-color:var(--m)}
.pa-t.best{background:linear-gradient(160deg,#5eead41f,#ffffff08);border-color:var(--m);position:relative}
.pa-t.best::before{content:"Оптимально";position:absolute;top:-11px;left:22px;background:var(--m);color:var(--n);font:800 11.5px/1 Manrope,sans-serif;padding:6px 10px;border-radius:99px}
.pa-pr{font:800 30px/1.1 Unbounded,Manrope,sans-serif;color:#fff;margin:4px 0 12px}
.pa-pr small{font:600 13px Manrope,sans-serif;color:#9fb0c3}
.pa ul{list-style:none;margin:0;padding:0;display:grid;gap:7px}
.pa li{padding-left:24px;position:relative;font-size:14.5px;color:#d5deea}
.pa li::before{content:"✓";position:absolute;left:0;color:var(--m);font-weight:800}
.pa-note{font-size:14px;color:#9fb0c3!important;margin:0 0 40px!important}
.pa-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 44px}
.pa-g div{background:#ffffff0a;border:1px solid #ffffff17;border-radius:18px;padding:16px;font-size:14.5px;color:#d5deea}
.pa-g b{display:block;color:#fff;font-size:15.5px;margin:6px 0 2px}
.pa-g i{font-style:normal;font-size:24px}
.pa-two{display:grid;grid-template-columns:1.1fr .9fr;gap:28px;align-items:start;margin-bottom:40px}
.pa-two>*{min-width:0}
.pa details{border-bottom:1px solid #ffffff1f;padding:14px 0}
.pa summary{cursor:pointer;font-weight:800;color:#fff;list-style:none;display:flex;justify-content:space-between;gap:12px}
.pa summary::-webkit-details-marker{display:none}
.pa summary::after{content:"+";color:var(--m);font-size:22px;line-height:1;transition:transform .25s}
.pa details[open] summary::after{transform:rotate(45deg)}
.pa details p{margin-top:8px}
.pa-me{background:#ffffff0d;border:1px solid #ffffff1f;border-radius:24px;padding:22px;display:grid;grid-template-columns:96px 1fr;gap:18px;align-items:center}
.pa-me img{width:96px;height:96px;border-radius:24px;object-fit:cover;border:2px solid var(--m)}
.pa-me .pa-btns{grid-column:1/-1}
.pa-btns{display:flex;gap:10px;flex-wrap:wrap;margin-top:4px}
.pa-btn{display:inline-flex;align-items:center;gap:8px;background:var(--m);color:var(--n)!important;font:800 15px Manrope,sans-serif;padding:13px 20px;border-radius:14px;transition:transform .2s,box-shadow .2s}
.pa-btn:hover{transform:translateY(-2px);box-shadow:0 12px 30px -10px var(--m)}
.pa-btn.ghost{background:transparent;color:#fff!important;border:1px solid #ffffff40}
.pa-nav{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:12px;align-items:center;border-top:1px solid #ffffff1f;padding-top:22px}
.pa-nav a{font-size:14px;color:#c3cfdd;display:block}
.pa-nav a b{display:block;color:#fff;font-size:15px;overflow-wrap:anywhere}
.pa-nav a:hover b{color:var(--m)}
.pa-nav .nx{text-align:right}
.pa-grp{margin:0 0 34px;padding:20px;border-radius:22px;background:#ffffff08;border:1px solid #ffffff1f}
.pa-grp h3{margin:6px 0 4px}
.pa-grp p{font-size:14.5px;margin-bottom:12px!important}
.pa-ch{display:flex;flex-wrap:wrap;gap:8px}
.pa-ch a{display:flex;gap:8px;align-items:baseline;max-width:100%;padding:8px 12px;border-radius:12px;background:#ffffff0d;border:1px solid #ffffff24;font-size:13.5px;color:#d5deea;transition:border-color .2s}
.pa-ch a:hover{border-color:var(--m)}
.pa-ch a b{color:var(--m);font:800 11.5px Unbounded,Manrope,sans-serif;flex:none}
.pa-ch a.cur{background:#5eead426;border-color:var(--m);color:#fff;pointer-events:none}
.pa-nav a.all{display:flex;justify-content:center}
.pa-pill.hide{opacity:0;pointer-events:none;transform:translateY(10px)}
.pa-pill{position:fixed;left:16px;bottom:16px;z-index:900;display:flex;align-items:center;gap:8px;background:#0f1b2de6;color:#fff!important;border:1px solid #ffffff2a;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding:7px 14px 7px 7px;border-radius:99px;font:700 13px Manrope,system-ui,sans-serif;text-decoration:none!important;box-shadow:0 10px 30px -12px #0008;transition:transform .2s,opacity .3s}
.pa-pill:hover{transform:translateY(-2px)}
.pa-pill img{width:28px;height:28px;border-radius:50%;object-fit:cover}
@media (max-width:900px){.pa-tiers,.pa-two{grid-template-columns:minmax(0,1fr)}.pa-g{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:520px){.pa{padding-top:56px}.pa-g{grid-template-columns:minmax(0,1fr)}.pa-nav{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.pa-nav .all{grid-column:1/-1;order:-1}.pa-me{grid-template-columns:72px 1fr}.pa-me img{width:72px;height:72px}.pa-pill span{display:none}.pa-pill{padding:7px}}
@media print{.pa,.pa-pill{display:none!important}}`;

  const hasTiers = !!document.querySelector('.tiers,.tier'), hasFaq = !!document.querySelector('.faq,details');
  const tiers = hasTiers ? '' : `
    <span class="pa-tag">Что вы покупаете</span><h2>${short(p.svc)}</h2>
    <p class="pa-lead">Цена зависит от объёма работы. Выберите уровень — точную сумму назову бесплатно, после короткого описания задачи.</p>
    <div class="pa-tiers">
      <div class="pa-t"><h3>Старт</h3><div class="pa-pr">${$(p.lo)}</div><ul><li>Небольшой объём</li><li>1 круг правок</li><li>Срок — от ${p.days} дн.</li></ul></div>
      <div class="pa-t best"><h3>Стандарт</h3><div class="pa-pr">${$(mid)}</div><ul><li>Средний объём</li><li>2 круга правок</li><li>Срок — по объёму, называю заранее</li></ul></div>
      <div class="pa-t"><h3>Про</h3><div class="pa-pr"><small>до</small> ${$(p.hi)}</div><ul><li>Большой объём под ключ</li><li>3 круга правок</li><li>Приоритет и все исходники</li></ul></div>
    </div>
    <p class="pa-note">Цены указаны в долларах.</p>`;
  const faq = hasFaq ? '' : `
    <div><span class="pa-tag">Вопросы</span><h2 style="font-size:28px">Частые вопросы</h2>
      <details><summary>Сколько будет стоить мой проект?</summary><p>От ${$(p.lo)} до ${$(p.hi)} — зависит от объёма. Опишите задачу в двух словах — назову точную цену и срок до начала работы.</p></details>
      <details><summary>Можно сначала посмотреть результат?</summary><p>Да. Бесплатно показываю образец — небольшую часть результата. Дальше предоплата 50%, остаток — после приёмки.</p></details>
      <details><summary>А если не понравится?</summary><p>Правки входят в цену: от 1 до 3 кругов в зависимости от пакета. Каждый круг — все замечания одним списком.</p></details>
      <details><summary>Как оплатить?</summary><p>Банковской картой онлайн через maib (Visa, Mastercard) — по ссылке на оплату заказа. Цена и валюта фиксируются в заказе до оплаты. Работаю удалённо с любой страной.</p></details>
    </div>`;
  const me = `
    <div class="pa-me"><img src="${foto}" alt="Pavel Andreev" loading="lazy" onerror="this.style.display='none'">
      <div><h3>Pavel Andreev</h3><p>Один исполнитель вместо пяти фрилансеров: сайт, бот, ролики, тексты и таблицы.</p><p style="font-size:13.5px;margin-top:6px;color:#9fb0c3">Удалённо из Кишинёва · русский, украинский, английский, румынский</p></div>
      <div class="pa-btns"><a class="pa-btn" href="${tg}" target="_blank" rel="noopener">✈️ Написать в Telegram</a><a class="pa-btn ghost" href="${home}">Все 69 работ</a></div></div>`;
  const alt = `<div><span class="pa-tag">Пример №${p.n}</span><h2 style="font-size:28px">${esc(p.ex)}</h2><p>${p.n === '19' ? 'Это мой собственный рабочий проект.' : 'Это демо-проект: бизнес вымышленный, а работа — настоящая.'} Так же сделаю для вас.</p></div>`;
  const g = D.groups && D.groups[p.g];
  const grp = !g || g.m.length < 2 ? '' : `<div class="pa-grp"><span class="pa-tag">Входит в услугу · ${g.m.length} ${g.m.length === 1 ? 'пример' : g.m.length < 5 ? 'примера' : 'примеров'}</span><h3>${esc(g.name)}</h3><p>${esc(g.desc)}. Заказать можно одно или всё вместе — посчитаю общую цену.</p>
    <div class="pa-ch">${g.m.map(n => { const x = D.pages.find(q => q.n === n); return `<a class="${n === p.n ? 'cur' : ''}" href="../${x.url}"><b>№${n}</b>${esc(x.svc.split(' + ')[0].split(':')[0].split(' — ')[0])}</a>`; }).join('')}</div></div>`;
  const sec = document.createElement('section');
  sec.className = 'pa'; sec.setAttribute('aria-label', 'Об исполнителе и ценах');
  sec.innerHTML = `<div class="pa-w">${tiers}
    <div class="pa-g">
      <div><i>👀</i><b>Образец до предоплаты</b>Небольшую часть результата показываю бесплатно, до предоплаты 50%</div>
      <div><i>✍️</i><b>Правки включены</b>От 1 до 3 кругов — по пакету</div>
      <div><i>⏱️</i><b>Срок — от ${p.days} дн.</b>Точную дату сдачи называю до начала</div>
      <div><i>🧩</i><b>Всё в одних руках</b>Сайт, бот, ролики и тексты — один исполнитель</div>
    </div>
    <div class="pa-two">${faq || alt}${me}</div>
    ${grp}
    <nav class="pa-nav" aria-label="Другие работы">
      <a href="../${prev.url}">← №${prev.n}<b>${short(prev.svc)}</b></a>
      <a class="all pa-btn ghost" href="${home}">Все работы</a>
      <a class="nx" href="../${next.url}">№${next.n} →<b>${short(next.svc)}</b></a>
    </nav></div>`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const foot = [...document.body.children].reverse().find(e => e.tagName === 'FOOTER');
  foot ? foot.before(sec) : document.body.appendChild(sec);
  const pill = document.createElement('a');
  pill.className = 'pa-pill'; pill.href = home; pill.title = 'Все работы Pavel Andreev';
  pill.innerHTML = `<img src="${foto}" alt="" onerror="this.remove()"><span>№${p.n} · Все работы</span>`;
  document.body.appendChild(pill);
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => pill.classList.toggle('hide', e.isIntersecting)).observe(sec);
})();
