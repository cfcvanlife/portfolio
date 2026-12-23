/* D.A.R. sites kit: оживление страницы без библиотек. Подключать в конце body: script src="kit.js" */
(() => {
  document.documentElement.classList.add('js');
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;

  // фото не загрузилось (нет интернета) — прячем значок битой картинки, остаётся цветная подложка
  $$('img').forEach(i => { i.addEventListener('error', () => i.classList.add('broken'), { once: true }); if (i.complete && !i.naturalWidth && i.src) i.classList.add('broken'); });

  // заголовки .split — по словам
  // идём по текстовым узлам, чтобы не ломать вложенные <em>, <span class> и <br>
  $$('.split').forEach(el => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(c => {
      if (c.nodeType === 1) return walk(c);
      if (c.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (!w.trim()) return frag.append(w);
        const o = document.createElement('span'), s = document.createElement('span');
        o.className = 'w'; s.style.setProperty('--i', i++); s.textContent = w; o.append(s); frag.append(o);
      });
      c.replaceWith(frag);
    });
    walk(el);
  });

  // появление при прокрутке + счётчики
  const count = el => {
    const end = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, t0 = performance.now(), dur = 1600;
    const step = t => { const k = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - k, 3));
      el.textContent = v.toLocaleString('ru-RU', { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1) requestAnimationFrame(step); };
    calm ? (el.textContent = end.toLocaleString('ru-RU')) : requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    // после появления снимаем классы, чтобы не мешать 3D-наклону и hover
    if (e.target.classList.contains('reveal')) setTimeout(() => e.target.classList.remove('reveal', 'in'), 1100 + parseFloat(getComputedStyle(e.target).transitionDelay) * 1000);
    if (e.target.dataset.count) count(e.target);
    // полоски [data-w="72%"] и кольца [data-p="88"] заполняются, когда видны
    if (e.target.dataset.w) e.target.style.width = e.target.dataset.w;
    if (e.target.dataset.p) e.target.style.setProperty('--p', e.target.dataset.p);
    io.unobserve(e.target);
  }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal,.split,[data-count],[data-w],[data-p]').forEach(el => io.observe(el));
  // карточки в одной сетке появляются лесенкой
  $$('[data-stagger]').forEach(g => [...g.children].forEach((c, i) => { c.classList.add('reveal'); c.style.setProperty('--d', `${i * 0.08}s`); io.observe(c); }));

  // 3D-наклон за курсором (только мышь; на телефоне не дёргаем)
  if (finePointer && !calm) $$('.tilt').forEach(card => {
    const max = parseFloat(card.dataset.tilt || 10);
    if (!card.querySelector('.glare')) card.insertAdjacentHTML('beforeend', '<span class="glare"></span>');
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg)`;
      card.style.setProperty('--gx', `${x * 100}%`); card.style.setProperty('--gy', `${y * 100}%`);
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });

  // магнитные кнопки
  if (finePointer && !calm) $$('[data-magnet]').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });

  // бегущая строка: дублируем содержимое для бесшовной петли
  $$('.marquee>div').forEach(d => { d.innerHTML += d.innerHTML; });

  // параллакс [data-speed], полоса прокрутки, шапка — один rAF на кадр
  const par = $$('[data-speed]'), nav = document.querySelector('.nav'), bar = document.getElementById('progress');
  let lastY = scrollY, ticking = false;
  const frame = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    if (nav) { nav.classList.toggle('solid', y > 30); nav.classList.toggle('hide', y > 400 && y > lastY && !nav.classList.contains('open')); }
    if (!calm) par.forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return;
      el.style.transform = `translate3d(0,${(r.top + r.height / 2 - innerHeight / 2) * -parseFloat(el.dataset.speed)}px,0)`; });
    lastY = y; ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  // мобильное меню
  const burger = document.querySelector('.burger');
  if (burger && nav) {
    burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
    $$('.nav .links a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
  }

  // всплывающее сообщение: window.toast('Текст')
  window.toast = msg => {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 3200);
  };

  // формы [data-demo]: проверка полей и ответ без отправки на сервер (подключение к Telegram/CRM — при сдаче)
  $$('form[data-demo]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    if (!f.checkValidity()) { f.reportValidity(); return; }
    toast(f.dataset.demo || 'Заявка принята — перезвоним за 10 минут'); f.reset();
  }));

  // живой фон: <canvas class="bg-fx" data-fx="bubbles|leaves|beans|network"></canvas> первым элементом в body.
  // Один canvas, до 1.5x плотности, пауза когда вкладка скрыта; при «меньше движения» — один кадр.
  const fx = document.querySelector('canvas.bg-fx');
  if (fx) {
    const ctx = fx.getContext('2d'), mode = fx.dataset.fx || 'bubbles', css = getComputedStyle(document.documentElement);
    const pal = (mode === 'network' ? ['--a', '--a2'] : ['--a', '--a2', '--c1', '--c2', '--c3']).map(v => css.getPropertyValue(v).trim()).filter(Boolean);  // сеть — только яркие цвета, бледные не видно
    const mouse = { x: -999, y: -999, px: 0, py: 0 };
    let W, H, dpr, items = [], raf = 0;
    const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
    const make = () => {
      const area = W * H / 1e4, n = Math.round(Math.min(mode === 'network' ? 110 : 46, area * (mode === 'network' ? .9 : .32)));
      items = Array.from({ length: n }, () => ({
        x: rnd(0, W), y: rnd(0, H), r: mode === 'bubbles' ? rnd(8, 46) : mode === 'leaves' || mode === 'beans' ? rnd(16, 34) : rnd(1.5, 3),
        vx: rnd(-.25, .25), vy: mode === 'bubbles' ? -rnd(.25, .8) : mode === 'leaves' || mode === 'beans' ? rnd(.35, .9) : rnd(-.25, .25),
        a: rnd(0, 6.28), va: rnd(-.012, .012), z: rnd(.4, 1), c: pick(pal) || '#888'
      }));
    };
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
      fx.width = W * dpr; fx.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); make();
    };
    const bean = (p) => {  // кофейное зерно: овал с изогнутой бороздкой
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(p.r / 20, p.r / 20);
      ctx.globalAlpha = .35 + p.z * .45; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.ellipse(0, 0, 13, 19, 0, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#00000055'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, -16); ctx.bezierCurveTo(-7, -6, 7, 6, 0, 16); ctx.stroke();
      ctx.restore();
    };
    const leaf = (p) => {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(p.r / 20, p.r / 20);
      ctx.globalAlpha = .35 + p.z * .4; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.bezierCurveTo(14, -12, 14, 12, 0, 20); ctx.bezierCurveTo(-14, 12, -14, -12, 0, -20); ctx.fill();
      ctx.globalAlpha *= .6; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 18); ctx.stroke();
      ctx.restore();
    };
    const bubble = (p) => {
      const g = ctx.createRadialGradient(p.x - p.r * .35, p.y - p.r * .35, p.r * .1, p.x, p.y, p.r);
      g.addColorStop(0, '#ffffffcc'); g.addColorStop(.55, '#ffffff22'); g.addColorStop(1, p.c);
      ctx.globalAlpha = .25 + p.z * .35; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      ctx.globalAlpha = .5 * p.z; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      mouse.px += ((mouse.x > -1 ? (mouse.x / W - .5) : 0) - mouse.px) * .05;
      mouse.py += ((mouse.y > -1 ? (mouse.y / H - .5) : 0) - mouse.py) * .05;
      for (const p of items) {
        p.a += p.va; p.x += p.vx + (mode === 'leaves' || mode === 'beans' ? Math.sin(p.a * 2) * .6 : mode === 'bubbles' ? Math.sin(p.a) * .3 : 0); p.y += p.vy;
        if (mode === 'network') { if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
        else {
          if (p.y < -60) { p.y = H + 60; p.x = rnd(0, W); } if (p.y > H + 60) { p.y = -60; p.x = rnd(0, W); }
          if (p.x < -60) p.x = W + 60; if (p.x > W + 60) p.x = -60;
        }
        // мышь: пузыри и листья отталкиваются, глубина даёт параллакс
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (mode !== 'network' && d < 120) { p.x += dx / d * 2; p.y += dy / d * 2; }
        const sx = -mouse.px * 30 * p.z, sy = -mouse.py * 30 * p.z;
        ctx.save(); ctx.translate(sx, sy);
        if (mode === 'leaves') leaf(p); else if (mode === 'beans') bean(p); else if (mode === 'bubbles') bubble(p);
        else { ctx.globalAlpha = .8; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
        ctx.restore();
      }
      if (mode === 'network') {  // линии между близкими точками и к курсору
        ctx.lineWidth = 1;
        for (let i = 0; i < items.length; i++) {
          const a = items[i];
          for (let j = i + 1; j < items.length; j++) {
            const b = items[j], d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < 130) { ctx.globalAlpha = (1 - d / 130) * .45; ctx.strokeStyle = a.c; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
          }
          const m = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          if (m < 180) { ctx.globalAlpha = (1 - m / 180) * .7; ctx.strokeStyle = a.c; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
        }
      }
      ctx.globalAlpha = 1;
    };
    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    size(); addEventListener('resize', () => { size(); if (calm) draw(); });
    addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden && !calm) loop(); });
    calm ? draw() : loop();
  }
})();
