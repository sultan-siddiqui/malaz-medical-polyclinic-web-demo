/* Malaz Medical Polyclinic: site behaviour. Uses GSAP, ScrollTrigger and Lenis from assets/vendor. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, base = root.dataset.base, T = MZ.t, dir = root.dir === 'rtl' ? -1 : 1, G = window.gsap, ST = window.ScrollTrigger;
  if (!G || !ST) root.classList.remove('js');
  const motion = root.classList.contains('js');
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const use = (id, cls) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#' + id); s.append(u); return s; };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const riyadh = () => new Date(Date.now() + 3 * 36e5); // read with getUTC*
  const locale = MZ.lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB';
  const fmt = (d, o) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...o }).format(d);
  const clock = m => fmt(new Date(Date.UTC(2024, 0, 1, 0, m)), { hour: 'numeric', minute: '2-digit', hour12: true });

  /* opened from disk: folders have no default page there, so point links at index.html */
  if (location.protocol === 'file:') {
    const full = h => { const u = new URL(h); if (u.protocol === 'file:' && u.pathname.endsWith('/')) u.pathname += 'index.html'; return u.href; };
    ['click', 'auxclick'].forEach(v => addEventListener(v, e => { const a = e.target.closest?.('a[href]'); if (a && !a.getAttribute('href').startsWith('#')) a.href = full(a.href); }, true));
    $$('form[action]').forEach(f => { f.action = full(f.action); });
  }

  /* smooth scrolling */
  let lenis;
  if (motion && window.Lenis && matchMedia('(pointer:fine)').matches) {
    lenis = new Lenis({ lerp: .12 }); lenis.on('scroll', ST.update); G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0);
    $$('.srch,.mnav,.days').forEach(n => n.setAttribute('data-lenis-prevent', ''));
    document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash.length > 1 && !a.classList.contains('skip')) { e.preventDefault(); lenis.scrollTo(a.hash, { offset: -90 }); } });
  }
  const lock = on => lenis && (on ? lenis.stop() : lenis.start());

  /* header, menus, language, search */
  $$('[data-lang]').forEach(a => a.addEventListener('click', () => { try { localStorage.setItem('lang', a.dataset.lang); } catch { } if (location.search) a.href = a.getAttribute('href') + location.search; }));
  const dd = $('.dd-b'), mega = $('.mega'), hdr = $('.hdr'); let tm;
  const setMega = on => { clearTimeout(tm); mega.classList.toggle('open', on); dd.setAttribute('aria-expanded', on); };
  dd.addEventListener('click', () => setMega(!mega.classList.contains('open')));
  if (matchMedia('(hover:hover)').matches) { dd.addEventListener('pointerenter', () => { tm = setTimeout(setMega, 140, true); }); hdr.addEventListener('pointerleave', () => { clearTimeout(tm); tm = setTimeout(setMega, 220, false); }); mega.addEventListener('pointerenter', () => clearTimeout(tm)); }
  document.addEventListener('click', e => { if (!hdr.contains(e.target)) setMega(false); });
  hdr.addEventListener('focusout', e => { if (e.relatedTarget && !hdr.contains(e.relatedTarget)) setMega(false); });
  const mnav = $('.mnav'), burger = $('.burger');
  const setNav = on => { mnav.classList.toggle('open', on); mnav.inert = !on; burger.setAttribute('aria-expanded', on); lock(on); document.body.style.overflow = on ? 'hidden' : ''; (on ? $('.x', mnav) : burger).focus({ preventScroll: true }); };
  burger.addEventListener('click', () => setNav(true)); $('.x', mnav).addEventListener('click', () => setNav(false));
  mnav.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const f = $$('a,button', mnav), a = f[0], z = f.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
  const dlg = $('.srch'), q = $('#q'), out = $('[data-results]'), idx = MZ.index.map(r => [norm(r[3] || r[0]), r]);
  const find = () => { const w = norm(q.value.trim()).split(/\s+/).filter(Boolean); const hits = w.length ? idx.filter(([s]) => w.every(x => s.includes(x))).slice(0, 14) : idx.slice(0, 8); out.replaceChildren(...(hits.length ? hits.map(([, r]) => el('li', {}, el('a', { href: base + r[2] }, el('span', { textContent: r[0] }), el('small', { textContent: r[1] })))) : [el('li', { className: 'none', textContent: T.none })])); };
  const openS = () => { setMega(false); q.value = ''; find(); dlg.showModal(); lock(true); q.focus(); };
  $$('[data-search]').forEach(b => b.addEventListener('click', openS)); q.addEventListener('input', find); $('[data-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => lock(false)); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); return dlg.close(); } const l = $$('a', out); if (e.key === 'Enter' && e.target === q && l[0]) l[0].click(); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const i = l.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1); (l[i] || q).focus(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (mnav.classList.contains('open')) setNav(false); if (mega.classList.contains('open')) { setMega(false); dd.focus(); } } if (e.key === '/' && !dlg.open && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); openS(); } });

  /* live opening status, Riyadh time */
  const live = () => { const n = riyadh(), m = n.getUTCHours() * 60 + n.getUTCMinutes(), on = m >= 480; $$('[data-live]').forEach(s => { s.classList.toggle('on', on); s.textContent = (on ? T.openTill : T.opens) + (s.closest('[data-hours]') ? ` (${clock(m)})` : ''); }); $$('.now').forEach(l => { l.hidden = false; l.style.setProperty('--now', m / 14.4 + '%'); }); };
  live(); setInterval(live, 30000);

  /* department preview images */
  $$('[data-dx]').forEach(d => { const im = $$('.dx-v img', d); $$('.dx-l a', d).forEach((a, i) => ['pointerenter', 'focus'].forEach(ev => a.addEventListener(ev, () => im.forEach((x, j) => x.classList.toggle('on', i === j))))); });

  /* body finder */
  $$('[data-body]').forEach(b => {
    const o = $('[data-out]', b);
    const show = id => { const a = MZ.areas[id]; $$('[data-area]', b).forEach(x => x.setAttribute('aria-pressed', x.dataset.area === id));
      o.replaceChildren(el('h3', { textContent: a.n, style: 'font-size:1.7rem' }), ...(a.w ? [el('p', { className: 'warn', textContent: T.warn })] : []), el('p', { className: 'fine', textContent: T.signs }), el('ul', {}, ...a.s.map(s => el('li', { className: 'tick' }, use('u-check', 'i'), s))), el('p', { className: 'fine', textContent: T.goTo }), ...a.to.map(d => el('a', { className: 'go', href: `${base}department-${d}/` }, use('m-' + MZ.depts[d].i, 'mi'), MZ.depts[d].n, use('u-arrow-right', 'i flip'))), el('a', { className: 'btn', href: base + 'book/?dept=' + a.to[0], textContent: T.bookT }), el('p', { className: 'fine', textContent: T.notDx }));
      if (motion) G.from(o.children, { y: 16, opacity: 0, duration: .45, stagger: .035, ease: 'power3.out', clearProps: 'all' }); };
    b.addEventListener('click', e => { const x = e.target.closest('[data-area]'); if (x) show(x.dataset.area); }); show('kidney');
  });

  /* list filters */
  $$('[data-filter]').forEach(inp => { const list = $$(inp.dataset.filter), none = $('[data-none]'), chips = $$('[data-f]'); let dept = '';
    const run = () => { const w = norm(inp.value.trim()); let n = 0; list.forEach(x => { const ok = norm(x.dataset.name).includes(w) && (!dept || x.dataset.dept === dept); x.hidden = !ok; x.style.display = ok ? '' : 'none'; n += ok; }); none.hidden = n > 0; if (motion && ST) ST.refresh(); };
    inp.addEventListener('input', run); chips.forEach(c => c.addEventListener('click', () => { dept = c.dataset.f; chips.forEach(x => x.setAttribute('aria-pressed', x === c)); run(); })); });
  $$('[data-arrows]').forEach(a => { const rail = $('.rail', a.closest('section')); $$('button', a).forEach((b, i) => b.addEventListener('click', () => rail.scrollBy({ left: (i ? 1 : -1) * dir * 616, behavior: 'smooth' }))); });
  const qd = $('#q-dept'), qs = $('#q-doc');
  if (qd) { const all = $$('option', qs).slice(1); qd.addEventListener('change', () => { qs.replaceChildren(qs.options[0], ...all.filter(o => !qd.value || o.dataset.d === qd.value)); qs.value = ''; }); }

  /* lithotripsy demo */
  $$('[data-stone]').forEach(s => {
    const c = $('canvas', s), x = c.getContext('2d'), btn = $('.hold', s), lab = $('span', btn), li = $$('.li-s li', s), N = 420; c.width = c.height = N;
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const outline = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.2832, r = 102 + 13 * Math.sin(a * 2 + 1) + 9 * Math.sin(a * 3) + rnd() * 9; return [Math.cos(a) * r, Math.sin(a) * r * .84]; });
    const pts = []; while (pts.length < 40) { const p = [(rnd() - .5) * 220, (rnd() - .5) * 190]; if (pts.every(o => Math.hypot(o[0] - p[0], o[1] - p[1]) > 21)) pts.push(p); }
    const cells = pts.map((p, i) => { let poly = outline; pts.forEach((o, j) => { if (i === j || !poly.length) return; const nx = o[0] - p[0], ny = o[1] - p[1], k = (o[0] ** 2 + o[1] ** 2 - p[0] ** 2 - p[1] ** 2) / 2, d = v => v[0] * nx + v[1] * ny - k, r = []; poly.forEach((a, n) => { const b = poly[(n + 1) % poly.length], da = d(a), db = d(b); if (da <= 0) r.push(a); if (da * db < 0) { const t = da / (da - db); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); poly = r; });
      if (poly.length < 3) return null; const cx = poly.reduce((a, v) => a + v[0], 0) / poly.length, cy = poly.reduce((a, v) => a + v[1], 0) / poly.length; return { poly: poly.map(v => [v[0] - cx, v[1] - cy]), cx, cy, l: 50 - cx * .07 - cy * .11 + (rnd() - .5) * 13, sp: (rnd() - .5) * 4, f: .6 + rnd() * .9, dl: rnd() * .25 }; }).filter(Boolean);
    let p = 0, down = false, seen = false, last = 0, time = 0, done = false; const ease = v => v * v * (3 - 2 * v), cl = v => Math.max(0, Math.min(1, v));
    const draw = now => { if (!seen) return; const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt; if (down && !done) { p = Math.min(1, p + dt / 3.6); if (p === 1) { done = true; down = false; lab.textContent = T.again; } }
      btn.style.setProperty('--p', done ? 0 : p); const step = p === 0 ? 0 : p < .38 ? 1 : p < .74 ? 2 : 3; li.forEach((n, i) => n.classList.toggle('on', i === step));
      x.setTransform(1, 0, 0, 1, 0, 0); const g = x.createRadialGradient(210, 210, 30, 210, 210, 230); g.addColorStop(0, '#5b1d1f'); g.addColorStop(1, '#1d0b0c'); x.fillStyle = g; x.fillRect(0, 0, N, N);
      if (down) for (let i = 0; i < 4; i++) { const r = 330 - ((time * 300 + i * 82) % 330); x.beginPath(); x.arc(210, 210, r, -.35, 1.15); x.lineWidth = 2 + (330 - r) / 60; x.strokeStyle = `rgba(155,198,238,${.12 + .6 * (1 - r / 330)})`; x.stroke(); }
      const jit = down && p < .8 ? 2.4 : 0, crack = cl(p / .4), burst = cl((p - .36) / .4), fall = cl((p - .7) / .3), rot = motion ? Math.sin(time * .5) * .05 : 0; x.translate(210 + (Math.random() - .5) * jit * 2, 206 + (Math.random() - .5) * jit * 2); x.rotate(rot); x.scale(1.28, 1.28);
      cells.forEach(k => { const e = ease(cl((burst - k.dl) / (1 - k.dl))), sc = 1 - crack * .055 - e * .5, d = 1 + e * .62 * k.f; x.save(); x.translate(k.cx * d, k.cy * d + fall * fall * 300 * k.f); x.rotate(k.sp * e); x.scale(sc, sc); x.beginPath(); k.poly.forEach((v, i) => i ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1])); x.closePath(); x.fillStyle = `hsl(36 ${34 + k.l * .2}% ${k.l + 8}%)`; x.fill(); x.lineWidth = 1; x.strokeStyle = crack ? `hsl(36 40% ${k.l + 20}% / .8)` : x.fillStyle; x.stroke(); x.restore(); });
      requestAnimationFrame(draw); };
    new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { last = performance.now(); requestAnimationFrame(draw); } if (!seen) down = false; }).observe(c);
    const start = () => { if (done) { done = false; p = 0; lab.textContent = T.holdT; return; } down = true; }, stop = () => { if (down) p = Math.min(.99, p + .04); down = false; };
    btn.addEventListener('pointerdown', e => { if (e.button) return; btn.setPointerCapture(e.pointerId); start(); }); ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(v => btn.addEventListener(v, stop)); btn.addEventListener('contextmenu', e => e.preventDefault());
    btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } }); btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') stop(); });
  });

  /* booking request */
  const bk = $('[data-book]');
  if (bk) {
    const S = { step: 0, dept: '', doctor: '', day: '', slot: '' }, panes = $$('.pane', bk), steps = $$('.steps li', bk), back = $('[data-back]', bk), sum = $('[data-sum]'), P = n => $(`[data-p=${n}]`, bk), form = $('form', bk);
    const doc = () => MZ.docs.find(d => d.id === S.doctor), dayTxt = () => S.day && fmt(new Date(+S.day), { weekday: 'long', day: 'numeric', month: 'long' });
    const mark = n => $$('button', P(n)).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S[n]));
    const rows = () => [[T.dept, S.dept && MZ.depts[S.dept].n], [T.doctor, S.doctor && (S.doctor === 'any' ? T.any : doc().n)], [T.day, dayTxt()], [T.time, S.slot && clock(+S.slot)]];
    const docs = () => { P('doctor').replaceChildren(...[{ id: 'any', n: T.any, t: T.anyS }, ...MZ.docs.filter(d => d.d === S.dept || (S.dept === 'lithotripsy' && d.d === 'urology') || (S.dept === 'cosmetic' && d.d === 'dermatology'))].map(d => { const b = el('button', { type: 'button' }, use('m-' + MZ.depts[S.dept].i, 'mi'), el('span', {}, d.n, el('small', { textContent: d.t }))); b.dataset.v = d.id; return b; })); mark('doctor'); };
    const slotsFor = day => { const l = []; const r = (a, b) => { for (let m = a; m < b; m += 30) l.push(m); }; if (MZ.depts[S.dept].h === 'gp') r(480, 1440); else { r(540, 720); r(990, 1290); } const n = riyadh(); return new Date(+day).getUTCDate() === n.getUTCDate() && new Date(+day).getUTCMonth() === n.getUTCMonth() ? l.filter(m => m > n.getUTCHours() * 60 + n.getUTCMinutes() + 30) : l; };
    const days = () => { const n = riyadh(), l = []; for (let i = 0; l.length < 14; i++) { const d = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + i); if (slotsFor(d).length) l.push(d); } if (!l.includes(+S.day)) { S.day = String(l[0]); S.slot = ''; } P('day').replaceChildren(...l.map(d => { const D = new Date(d), b = el('button', { type: 'button' }, el('small', { textContent: fmt(D, { weekday: 'short' }) }), el('b', { textContent: fmt(D, { day: 'numeric' }) }), el('small', { textContent: fmt(D, { month: 'short' }) })); b.dataset.v = d; return b; })); mark('day'); slots(); };
    const slots = () => { P('slot').replaceChildren(...slotsFor(S.day).map(m => { const b = el('button', { type: 'button', textContent: clock(m) }); b.dataset.v = m; return b; })); mark('slot'); };
    const go = (n, focus = true) => { S.step = n; panes.forEach((p, i) => p.classList.toggle('on', i === n)); steps.forEach((s, i) => s.classList.toggle('on', i <= n)); back.hidden = !n; if (n === 1) docs(); if (n === 2) days(); sum.replaceChildren(...rows().map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b || T.notYet })))); if (focus) { const h = $('h2', panes[n]); h.tabIndex = -1; h.focus({ preventScroll: true }); const y = bk.getBoundingClientRect().top; if (y < 60) window.scrollBy({ top: y - 110 }); } if (motion) setTimeout(() => ST.refresh(), 60); };
    bk.addEventListener('click', e => { const b = e.target.closest('[data-p] button'); if (!b) return; const n = b.parentNode.dataset.p; S[n] = b.dataset.v; if (n === 'dept') { S.doctor = S.slot = ''; mark('dept'); go(1); } if (n === 'doctor') go(2); if (n === 'day') { S.slot = ''; mark('day'); slots(); go(2, false); } if (n === 'slot') go(3); });
    back.addEventListener('click', () => go(S.step - 1));
    form.addEventListener('submit', e => { e.preventDefault(); const f = form.elements, tel = norm(f.tel.value).replace(/[\s-]/g, ''), ok = f.name.value.trim().length > 1 && /^(\+?966|0)?5\d{8}$/.test(tel); $('[data-err]', form).textContent = ok ? '' : T.errName; f.name.setAttribute('aria-invalid', f.name.value.trim().length < 2); if (!ok) return; const txt = [T.hello, ...rows().map(r => r.join(': ')), `${T.name}: ${f.name.value.trim()}`, `${T.mobile}: ${tel}`, `${T.ins}: ${f.ins.value}`, ...(f.note.value.trim() ? [`${T.note}: ${f.note.value.trim()}`] : [])].join('\n'); $('[data-ok]', form).textContent = T.sent; window.open(`https://wa.me/${MZ.wa}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener'); });
    const u = new URLSearchParams(location.search), d0 = MZ.docs.find(d => d.id === u.get('doctor')), dp = u.get('dept');
    if (d0) { S.dept = d0.d; S.doctor = d0.id; mark('dept'); go(2, false); } else if (MZ.depts[dp] && dp !== 'pharmacy') { S.dept = dp; mark('dept'); go(1, false); } else go(0, false);
  }
  $$('[data-mail]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); const bad = $$('[required]', f).filter(i => { const b = !i.value.trim() || !i.checkValidity(); i.setAttribute('aria-invalid', b); return b; }); $('[data-err]', f).textContent = bad.length ? T.errFill : ''; if (bad.length) return bad[0].focus(); const body = [...new FormData(f)].map(r => r.join(': ')).join('\n'); $('[data-ok]', f).textContent = T.mailed; location.href = `mailto:${MZ.email}?subject=${encodeURIComponent(f.dataset.mail)}&body=${encodeURIComponent(body)}`; }));

  /* health tools */
  const tabs = $('[data-tabs]');
  if (tabs) {
    const bs = $$('button', tabs), ps = $$('.pane'); bs.forEach((b, i) => b.addEventListener('click', () => { bs.forEach((x, j) => { x.setAttribute('aria-pressed', i === j); ps[j].classList.toggle('on', i === j); }); motion && ST.refresh(); }));
    const meter = (parts, x) => { const m = el('div', { className: 'meter' }, ...parts.map(([f, c]) => { const i = el('i'); i.style.cssText = `--f:${f};--c:${c}`; return i; })), u = el('u'); u.style.setProperty('--x', Math.max(1, Math.min(99, x)) + '%'); m.append(u); return m; };
    const big = s => el('p', { className: 'big', textContent: s, style: 'color:#fff' }), p = (s, c = '') => el('p', { textContent: s, className: c }), btn = (s, d) => el('a', { className: 'btn', href: base + 'book/?dept=' + d, textContent: s });
    const calc = { bmi(f) { const h = +f.h.value / 100, w = +f.w.value; if (!(h >= 1.2 && h <= 2.2 && w >= 30 && w <= 250)) return [p(T.bad)]; const b = w / h / h, n = b < 18.5 ? 0 : b < 25 ? 1 : b < 30 ? 2 : 3; return [big(b.toFixed(1)), el('h3', { textContent: T['b' + n] }), meter([[3.5, '#5d89b8'], [6.5, '#3ca86a'], [5, '#e0a63a'], [10, '#d52027']], (b - 15) * 4), p(`${T.bR}: ${(18.5 * h * h).toFixed(0)}–${(24.9 * h * h).toFixed(0)} ${T.kg}`), ...(n > 1 ? [btn(T.bookIn, 'internal')] : [])]; },
      due(f) { if (!f.l.value) return [p(T.pickD)]; const l = Date.parse(f.l.value), c = +f.c.value || 28, n = riyadh(), today = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()), days = (today - l) / 864e5; if (days < 0 || days > 294 || c < 21 || c > 40) return [p(T.badD)]; const due = new Date(l + (280 + c - 28) * 864e5), g = Math.max(0, days - (c - 28)); return [p(T.dueT), big(fmt(due, { day: 'numeric', month: 'long', year: 'numeric' })), p(`${T.wk}: ${Math.floor(g / 7)}`), meter([[13, '#ead5a6'], [14, '#e58a7d'], [13, '#d52027']], g / 2.8), btn(T.bookOb, 'obgyn')]; },
      risk(f) { const v = n => +(f.elements[n].value || 0), s = ['age', 'bmi', 'waist', 'act', 'veg', 'bp', 'glu', 'fam'].reduce((a, n) => a + v(n), 0), r = s < 7 ? 0 : s < 12 ? 1 : s < 15 ? 2 : s <= 20 ? 3 : 4; return [big(String(s)), p(T.pts), meter([[7, '#3ca86a'], [5, '#b7b64a'], [3, '#e0a63a'], [6, '#e0662f'], [6, '#d52027']], s / 26 * 100), el('h3', { textContent: T['r' + r], style: 'line-height:1.5' }), ...(r > 1 ? [btn(T.bookIn, 'internal')] : [])]; } };
    const waist = f => { const m = f.elements.sex.value === 'm', a = m ? 94 : 80, b = m ? 102 : 88; $('[data-waist]', f).replaceChildren(...[[0, `${T.under} ${a}`], [3, `${a}–${b}`], [4, `${T.over} ${b}`]].map(([v, s], i) => el('label', {}, el('input', { type: 'radio', name: 'waist', value: v, defaultChecked: !i }), el('span', { textContent: s })))); };
    $$('[data-tool]').forEach(f => { const n = f.dataset.tool; if (n === 'risk') waist(f); const run = e => { if (n === 'risk' && e?.target.name === 'sex') waist(f); $('[data-res]', f).replaceChildren(...calc[n](f)); }; f.addEventListener('input', run); f.addEventListener('submit', e => e.preventDefault()); run(); });
  }

  if (!motion) return;
  /* motion */
  G.registerPlugin(ST); G.defaults({ ease: 'power3.out' });
  const split = (n, mask) => { const w = []; const walk = node => [...node.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(s => { if (!s.trim()) return f.append(s); const i = el('span', { textContent: s, className: mask ? '' : 'w' }); f.append(mask ? el('span', { className: 'w-l' }, i) : i); w.push(i); }); c.replaceWith(f); } else if (c.classList.contains('pic')) w.push(c); else walk(c); }); walk(n); return w; };
  const intro = $('.hero');
  if (intro) { const w = split($('[data-words]'), true), tl = G.timeline(); tl.from('.hero-b', { yPercent: 34, duration: 1.3, ease: 'expo.out', clearProps: 'transform' }, 0).from(w, { yPercent: 115, duration: 1, stagger: .055, ease: 'expo.out' }, .1).from('.hero-t>:not(h1)', { opacity: 0, y: 22, duration: .8, stagger: .1 }, .45).from('.hero-m svg', { rotate: -7 * dir, scale: .9, duration: 1.8, ease: 'expo.out' }, 0).from('.quick form', { y: 60, opacity: 0, duration: .9 }, .7);
    tl.eventCallback('onComplete', () => G.to('.hero-b img', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom top', scrub: true } }));
    G.to('.hero-m', { yPercent: 16, rotate: 4 * dir, ease: 'none', scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom top', scrub: true } }); }
  $$('[data-fill]').forEach(n => G.fromTo(split(n), { opacity: .15 }, { opacity: 1, stagger: .5, ease: 'none', scrollTrigger: { trigger: n, start: 'top 82%', end: 'bottom 48%', scrub: .4 } }));
  $$('[data-win]').forEach(w => { const cut = $('.cut path', w), tl = G.timeline({ scrollTrigger: { trigger: w, start: 'top top', end: 'bottom bottom', scrub: .5 } });
    tl.fromTo(cut, { scale: 1, svgOrigin: '53.8 37.5' }, { scale: 64, svgOrigin: '53.8 37.5', duration: 1, ease: 'power3.in' }, 0).fromTo($('.win>img', w), { scale: 1.18 }, { scale: 1, duration: 1.1, ease: 'none' }, 0).to($('.cut', w), { autoAlpha: 0, duration: .05 }, .96).fromTo($('.shade', w), { opacity: 0 }, { opacity: 1, duration: .3, ease: 'none' }, .9).from($('h2', w), { y: 50, opacity: 0, duration: .3 }, 1).from($$('.flow li', w), { y: 40, opacity: 0, stagger: .08, duration: .3 }, 1.08).to({}, { duration: .35 }); });
  $$('.head,.split .t,.li-t>*,.stage,.dx-l a,.bf,.vals>div,.leg').forEach(n => n.classList.add('rv'));
  ST.batch('.rv', { start: 'top 92%', once: true, onEnter: b => G.to(b, { opacity: 1, y: 0, duration: .7, stagger: .05, clearProps: 'transform', overwrite: true }) });
  $$('.leg img').forEach(i => G.fromTo(i, { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: i, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.bars').forEach(b => G.from($$('.bar i', b), { scaleX: 0, duration: 1.1, stagger: .16, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 80%', once: true } }));
  $$('.bgm').forEach(m => G.fromTo(m, { yPercent: -8, rotate: -5 * dir }, { yPercent: 12, rotate: 5 * dir, ease: 'none', scrollTrigger: { trigger: m.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));
  const rb = $('[data-read]'); if (rb) G.to(rb, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.prose', start: 'top 70%', end: 'bottom 70%', scrub: true } });
  addEventListener('load', () => ST.refresh()); document.fonts?.ready.then(() => ST.refresh());
})();
