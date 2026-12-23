/* D.A.R. chat.js — переписка для демо ботов: «печатает…», пузыри, кнопки-ответы. Стили — в case.css (.chat, .bub, .kb).
   const c = Chat(document.querySelector('.chat'));
   await c.bot('Здравствуйте!'); const x = await c.buttons(['Да', 'Нет']); c.me('текст');
   c.clear() — начать заново: незаконченные сценарии останавливаются (их промис отклоняется с 'reset'). */
window.Chat = function (el) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const time = () => new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  let gen = 0;
  const down = () => { el.scrollTop = el.scrollHeight; };
  const wait = ms => { const g = gen; return new Promise((ok, no) => setTimeout(() => g === gen ? ok() : no('reset'), calm ? 0 : ms)); };
  const add = (cls, html, meta = '') => {
    const d = document.createElement('div'); d.className = 'bub ' + cls;
    d.innerHTML = html + `<small>${meta}${time()}</small>`; el.append(d); down(); return d;
  };
  const api = {
    esc, wait,
    me: text => add('me', esc(text), ''),
    // html боту доверяем (его пишем мы); ввод человека — только через esc()
    async bot(html, ms, cls = 'bot') {
      const t = document.createElement('div'); t.className = 'typing'; t.innerHTML = '<i></i><i></i><i></i>'; el.append(t); down();
      try { await wait(ms ?? Math.min(1600, 450 + html.length * 9)); } finally { t.remove(); }
      return add(cls, html);
    },
    note: html => { const d = document.createElement('div'); d.className = 'sys'; d.innerHTML = html; el.append(d); down(); return d; },
    buttons(list) {
      const g = gen;
      return new Promise((ok, no) => {
        const k = document.createElement('div'); k.className = 'kb';
        list.forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x;
          b.onclick = () => { k.remove(); if (g !== gen) return no('reset'); api.me(x); ok(x); }; k.append(b); });
        el.append(k); down();
      });
    },
    clear() { gen++; el.innerHTML = ''; },
    run(fn) { return fn().catch(e => { if (e !== 'reset') throw e; }); }
  };
  return api;
};
