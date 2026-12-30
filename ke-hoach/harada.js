(() => {
  'use strict';
  const KEY = 'harada-2027-v1', H = window.HARADA, $ = (i) => document.getElementById(i);
  let s; try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { s = {}; }
  s.done = s.done || {}; s.habits = s.habits || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  const todayKey = new Date().toISOString().slice(0, 10);
  $('today').textContent = '(' + todayKey + ')';
  $('goal').value = s.goal || H.goal; $('why').value = s.why || '';
  $('goal').addEventListener('input', () => { s.goal = $('goal').value; save(); });
  $('why').addEventListener('input', () => { s.why = $('why').value; save(); });

  function row(text, checked, on) {
    const li = document.createElement('li'); if (checked) li.className = 'done';
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = checked; cb.setAttribute('aria-label', text);
    cb.addEventListener('change', () => on(cb.checked));
    const sp = document.createElement('span'); sp.textContent = text; li.append(cb, sp); return li;
  }
  function render() {
    const box = $('pillars'); box.textContent = ''; let tot = 0, dn = 0;
    H.pillars.forEach((p, i) => {
      const card = document.createElement('section'); card.className = 'pil';
      const ul = document.createElement('ul'); ul.className = 'list'; let c = 0;
      p[1].forEach((a, j) => {
        const k = i + '-' + j, d = !!s.done[k]; tot++; if (d) { dn++; c++; }
        ul.appendChild(row(a, d, (v) => { s.done[k] = v; save(); render(); }));
      });
      const h = document.createElement('h3'); const t = document.createElement('span'); t.textContent = (i + 1) + '. ' + p[0];
      const sm = document.createElement('small'); sm.textContent = c + '/8'; h.append(t, sm);
      card.append(h, ul); box.appendChild(card);
    });
    const pct = Math.round(dn / tot * 100);
    $('bar').style.width = pct + '%'; $('txt').textContent = `${dn}/${tot} hành động (${pct}%)`;
    const hu = $('habits'); hu.textContent = ''; const day = s.habits[todayKey] || (s.habits[todayKey] = {});
    H.habits.forEach((h, i) => hu.appendChild(row(h, !!day[i], (v) => { day[i] = v; save(); render(); })));
  }
  render();
})();
