(() => {
  'use strict';
  const YEAR = 2027, KEY = 'kehoach-2027-v1';
  const MONTHS = [
    ['Tháng 1', 'Khởi động năm mới', 'Đặt mục tiêu cả năm và dọn dẹp nhà cửa, giấy tờ trước Tết.'],
    ['Tháng 2', 'Tết và nghỉ ngơi', 'Tết Nguyên Đán 2027 vào ngày 06/02. Ưu tiên gia đình, nghỉ ngơi và giữ nhịp sống đều.'],
    ['Tháng 3', 'Học hành', 'Chọn một khóa học hoặc chứng chỉ và bắt đầu đều đặn.'],
    ['Tháng 4', 'Làm chắc công việc', 'Tập trung một mũi nhọn chuyên môn, hạn chế dàn trải.'],
    ['Tháng 5', 'Tài chính cá nhân', 'Rà soát thu chi, trích tiết kiệm trước khi chi, kiểm tra kỹ các quyết định lớn.'],
    ['Tháng 6', 'Giữa năm nhìn lại', 'Đánh giá tiến độ nửa năm và điều chỉnh mục tiêu.'],
    ['Tháng 7', 'Kỹ năng và dự án', 'Làm một dự án nhỏ để áp dụng điều đã học.'],
    ['Tháng 8', 'Quan hệ và giao tiếp', 'Dành thời gian trò chuyện rõ ràng với người thân và bạn bè.'],
    ['Tháng 9', 'Nhà cửa và chỗ ở', 'Sắp xếp không gian sống, góc học tập và nghỉ ngơi.'],
    ['Tháng 10', 'Củng cố', 'Hoàn thành các việc còn dang dở, ôn lại kiến thức.'],
    ['Tháng 11', 'Chuẩn bị cuối năm', 'Tổng kết thành quả và lên danh sách việc cần chốt.'],
    ['Tháng 12', 'Tổng kết và nghỉ', 'Nhìn lại cả năm, cảm ơn bản thân và lên hướng cho năm sau.']
  ];

  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const dkey = (m, d) => `${YEAR}-${pad(m + 1)}-${pad(d)}`;
  const mkey = (m) => `${YEAR}-${pad(m + 1)}`;

  let store;
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { store = {}; }
  store.days = store.days || {};
  store.goals = store.goals || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
  const uid = () => Math.random().toString(36).slice(2, 9);

  let curM = 0, curD = null;
  const today = new Date();
  const todayM = today.getFullYear() === YEAR ? today.getMonth() : -1;
  const todayD = today.getFullYear() === YEAR ? today.getDate() : -1;
  const daysIn = (m) => new Date(YEAR, m + 1, 0).getDate();
  const day = (m, d) => store.days[dkey(m, d)] || { tasks: [], note: '' };

  function stats(m) {
    let t = 0, c = 0;
    for (let d = 1; d <= daysIn(m); d++) {
      const x = store.days[dkey(m, d)];
      if (x) { t += x.tasks.length; c += x.tasks.filter((k) => k.done).length; }
    }
    return { t, c, pct: t ? Math.round((c / t) * 100) : 0 };
  }

  function renderYear() {
    const box = $('months'); box.textContent = '';
    let T = 0, C = 0;
    MONTHS.forEach((mm, i) => {
      const s = stats(i); T += s.t; C += s.c;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mcard' + (i === todayM ? ' now' : '');
      const h = document.createElement('h3'); h.textContent = mm[0];
      const p = document.createElement('p'); p.textContent = mm[1];
      const bar = document.createElement('div'); bar.className = 'mini';
      const sp = document.createElement('span'); sp.style.width = s.pct + '%'; bar.appendChild(sp);
      const sm = document.createElement('small'); sm.textContent = s.t ? `${s.c}/${s.t} việc hoàn thành` : 'Chưa có việc nào';
      b.append(h, p, bar, sm);
      b.addEventListener('click', () => openMonth(i));
      box.appendChild(b);
    });
    const pct = T ? Math.round((C / T) * 100) : 0;
    $('overallBar').style.width = pct + '%';
    $('overallText').textContent = T ? `Cả năm: ${C}/${T} việc hoàn thành (${pct}%)` : 'Chưa có việc nào. Hãy chọn một tháng để bắt đầu.';
  }

  function li(text, done, onToggle, onDel) {
    const el = document.createElement('li'); if (done) el.className = 'done';
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = done; cb.setAttribute('aria-label', 'Hoàn thành: ' + text);
    cb.addEventListener('change', onToggle);
    const sp = document.createElement('span'); sp.textContent = text;
    const x = document.createElement('button'); x.type = 'button'; x.className = 'del'; x.textContent = '×'; x.setAttribute('aria-label', 'Xóa: ' + text);
    x.addEventListener('click', onDel);
    el.append(cb, sp, x); return el;
  }

  function renderGoals() {
    const k = mkey(curM), arr = store.goals[k] || [], ul = $('goalList'); ul.textContent = '';
    arr.forEach((g) => ul.appendChild(li(g.text, g.done,
      () => { g.done = !g.done; save(); renderGoals(); renderYear(); },
      () => { store.goals[k] = arr.filter((x) => x !== g); save(); renderGoals(); })));
  }

  function renderDay() {
    const ul = $('taskList'); ul.textContent = '';
    const dis = curD === null;
    $('taskInput').disabled = dis; $('noteInput').disabled = dis;
    $('taskForm').querySelector('button').disabled = dis;
    if (dis) { $('dayTitle').textContent = 'Chọn một ngày'; $('noteInput').value = ''; return; }
    $('dayTitle').textContent = `Ngày ${curD}/${curM + 1}/${YEAR}`;
    const dd = day(curM, curD);
    dd.tasks.forEach((t) => ul.appendChild(li(t.text, t.done,
      () => { t.done = !t.done; commit(dd); },
      () => { dd.tasks = dd.tasks.filter((x) => x !== t); commit(dd); })));
    $('noteInput').value = dd.note || '';
  }

  function commit(dd) {
    store.days[dkey(curM, curD)] = dd; save(); renderDay(); renderCal(); renderYear();
  }

  function renderCal() {
    const cal = $('cal'); cal.textContent = '';
    const lead = (new Date(YEAR, curM, 1).getDay() + 6) % 7;
    for (let i = 0; i < lead; i++) { const e = document.createElement('div'); e.className = 'day empty'; cal.appendChild(e); }
    for (let d = 1; d <= daysIn(curM); d++) {
      const x = store.days[dkey(curM, d)], t = x ? x.tasks.length : 0, c = x ? x.tasks.filter((k) => k.done).length : 0;
      const b = document.createElement('button'); b.type = 'button';
      b.className = 'day' + (d === curD ? ' sel' : '') + (curM === todayM && d === todayD ? ' today' : '') + (t && c === t ? ' done' : '');
      const n = document.createElement('span'); n.className = 'n'; n.textContent = d;
      const s = document.createElement('span'); s.className = 'c'; s.textContent = t ? `${c}/${t}` : '';
      b.append(n, s);
      b.setAttribute('aria-label', `Ngày ${d} tháng ${curM + 1}` + (t ? `, ${c} trên ${t} việc xong` : ''));
      b.addEventListener('click', () => { curD = d; renderCal(); renderDay(); });
      cal.appendChild(b);
    }
  }

  function openMonth(m) {
    curM = m; curD = (m === todayM) ? todayD : null;
    $('yearView').hidden = true; $('monthView').hidden = false;
    $('monthTitle').textContent = `${MONTHS[m][0]} ${YEAR}: ${MONTHS[m][1]}`;
    $('monthTheme').textContent = MONTHS[m][2];
    renderCal(); renderGoals(); renderDay(); window.scrollTo(0, 0);
  }
  function openYear() { $('monthView').hidden = true; $('yearView').hidden = false; renderYear(); window.scrollTo(0, 0); }

  $('goalForm').addEventListener('submit', (e) => {
    e.preventDefault(); const v = $('goalInput').value.trim(); if (!v) return;
    const k = mkey(curM); (store.goals[k] = store.goals[k] || []).push({ id: uid(), text: v, done: false });
    $('goalInput').value = ''; save(); renderGoals();
  });
  $('taskForm').addEventListener('submit', (e) => {
    e.preventDefault(); const v = $('taskInput').value.trim(); if (!v || curD === null) return;
    const dd = day(curM, curD); dd.tasks.push({ id: uid(), text: v, done: false });
    $('taskInput').value = ''; commit(dd);
  });
  $('noteInput').addEventListener('input', () => {
    if (curD === null) return; const dd = day(curM, curD); dd.note = $('noteInput').value;
    store.days[dkey(curM, curD)] = dd; save();
  });
  $('prev').addEventListener('click', () => openMonth((curM + 11) % 12));
  $('next').addEventListener('click', () => openMonth((curM + 1) % 12));
  $('back').addEventListener('click', openYear);
  $('home').addEventListener('click', (e) => { e.preventDefault(); openYear(); });

  $('exportBtn').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' }));
    a.download = `ke-hoach-${YEAR}.json`; a.click(); URL.revokeObjectURL(a.href);
  });
  $('importFile').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const o = JSON.parse(r.result);
        if (!o || typeof o.days !== 'object' || typeof o.goals !== 'object') throw new Error();
        store = { days: o.days, goals: o.goals }; save(); openYear();
      } catch { alert('File không hợp lệ.'); }
    };
    r.readAsText(f); e.target.value = '';
  });

  renderYear();
})();
