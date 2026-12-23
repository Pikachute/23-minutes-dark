/* engine.js: the interface. Dialogue, choices, investigation, case file, testimony, saves. */
{
  const $ = s => document.querySelector(s), body = document.body, esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('dark23.' + k)) ?? d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem('dark23.' + k, JSON.stringify(v)); } catch (e) { /* private mode: play on without saving */ } } };
  const opt = Object.assign({ music: .6, fx: .7, speed: 2, hq: 1 }, store.get('opt', {}));
  const TITLES = { harrow: 'Colm Harrow, on the telephone' }, RIM = { study: '#8fd6cf', office: '#ffbd7a', kitchen: '#ffd49a', cell: '#c9f0cf', gallery: '#ffcf94', workshop: '#9a78ff', street: '#8ccbe0', harbour: '#ffa765', court: '#ffdca0' };
  const por = Cast.mount($('#por')); let run = 0, over = false, log = [], place = '', sceneName = '', searching = false, fast = false, advance = null, avatarOf = '';

  /* ---------- input ---------- */
  const btn = (sel, fn) => $(sel).addEventListener('click', e => { e.stopPropagation(); Sound.play('click'); fn(e); });
  $('#dlg').addEventListener('click', () => advance && advance()); $('#stage').addEventListener('click', () => { if (!searching && advance) advance(); });
  addEventListener('keydown', e => {
    if (e.target.matches('input')) return; const modal = document.querySelector('.modal:not([hidden])');
    if (e.key === 'Escape') { if (!$('#file').hidden && fileDone) fileDone(null); else if (!$('#menu').hidden) closeMenu(); else if (!$('#title').hidden || !$('#ending').hidden) return; else openMenu(); return; }
    if (modal) return; const b = e.target.closest('button');
    if ((e.key === ' ' || e.key === 'Enter') && !b && advance) { e.preventDefault(); advance(); }
    if (/^[1-9]$/.test(e.key)) { const c = document.querySelectorAll('#choices button')[e.key - 1]; if (c) c.click(); }
    if (e.key === 'c' && !$('#hud').hidden) openFile(); if (searching && e.key.startsWith('Arrow')) { World.turn(e.key === 'ArrowLeft' ? .22 : e.key === 'ArrowRight' ? -.22 : 0, e.key === 'ArrowUp' ? .12 : e.key === 'ArrowDown' ? -.12 : 0); e.preventDefault(); }
    if ($('#tst') && !$('#tst').hidden) { if (e.key === 'ArrowLeft') $('#t-prev').click(); if (e.key === 'ArrowRight') $('#t-next').click(); }
  });

  /* ---------- dialogue ---------- */
  function avatar(w, ex) { const el = $('#ava'), k = w ? w + ex : ''; if (k === avatarOf) return; avatarOf = k; el.innerHTML = w ? Cast.mini(w, ex) : ''; el.hidden = !w; }
  const COURT = { judge: 'judge', crane: 'defence', julian: 'witness', greta: 'witness', clara: 'witness' };
  function blur() { World.setBlur(por.id && !searching ? 7 : 0); }
  const ui = me => ({
    halted: () => me !== run || over, ended: () => over, at: () => sceneName, music: m => Sound.music(m),
    show(w, ex) { if (!w || searching) por.clear(); else por.set(w, ex); blur(); },
    cam(n) { World.view(n); },
    async say(w, t, ex, still) {
      if (me !== run) return new Promise(() => { }); const P = Cast.P[w], own = P && w !== 'ines' && !searching;
      if (own) { por.set(w, ex || 'neutral'); if (sceneName === 'court' && COURT[w]) World.view(COURT[w]); } else if (w === 'ines' && por.id === 'ines') por.set('ines', ex || 'neutral'); blur();
      avatar(P && !own && por.id !== w ? w : null, ex || 'neutral'); const d = $('#dlg'), tx = $('#text'); d.hidden = false; d.className = w ? w === 'ines' ? 'mine' : 'theirs' : 'told'; $('#who').textContent = w ? TITLES[w] || Cast.name(w) : ''; $('#who').hidden = !w; log.push([w, t]); if (log.length > 400) log.shift();
      if (still) { tx.textContent = t; d.classList.add('ready'); return; } tx.textContent = ''; const a = document.createElement('span'), b = document.createElement('span'); b.className = 'yet'; b.textContent = t; tx.append(a, b); $('#live').textContent = (w ? $('#who').textContent + ': ' : '') + t; d.classList.remove('ready'); const talkers = own || (w === 'ines' && por.id === 'ines');
      await new Promise(done => {
        let i = 0, tm = 0; const stop = () => { clearTimeout(tm); a.textContent = t; b.textContent = ''; por.talk(false); d.classList.add('ready'); advance = finish; if (fast) tm = setTimeout(finish, 260); }, finish = () => { clearTimeout(tm); advance = null; if (me === run) done(); }; advance = stop; if (talkers) por.talk(true);
        const cps = [22, 38, 62, 9999][opt.speed]; if (fast || cps > 999) { stop(); return; } let last = performance.now(), acc = 0;
        (function type() { const now = performance.now(); acc += (now - last) / 1000 * cps; last = now; let hold = 0; while (acc >= 1 && i < t.length && !hold) { acc--; i++; if (/[.?!]/.test(t[i - 1]) && t[i] === ' ') hold = 190; else if (t[i - 1] === ',') hold = 80; if (i % 3 === 0 && w) Sound.play('blip', w); } a.textContent = t.slice(0, i); b.textContent = t.slice(i); if (i >= t.length) stop(); else tm = setTimeout(() => { if (hold) last = performance.now(); type(); }, hold || 16); })();
      });
    },
    async choose(q, opts) {
      if (me !== run) return new Promise(() => { }); setFast(false); const c = $('#choices'); c.innerHTML = `<h2>${esc(q)}</h2>` + opts.map((o, i) => `<button class="${o.kind === 'tool' ? 'tool' : ''}" data-id="${o.id}">${o.kind && o.kind !== 'tool' ? `<b>${esc(o.kind)}</b>` : ''}<span>${esc(o.t)}</span></button>`).join(''); c.hidden = false; body.classList.add('choosing');
      return new Promise(r => { c.onclick = e => { const b = e.target.closest('button'); if (!b || me !== run) return; Sound.play('click'); c.hidden = true; c.onclick = null; body.classList.remove('choosing'); r(b.dataset.id); }; });
    },
    trust(w, v, d) { const g = $('#trust'); if (!w) { g.hidden = true; return; } g.hidden = false; g.innerHTML = `<span>${esc(Story.NAMES[w])}'s trust</span><i>${[1, 2, 3, 4, 5].map(i => `<u class="${i <= v ? 'on' : ''}"></u>`).join('')}</i>`; g.setAttribute('aria-label', `${Story.NAMES[w]}'s trust: ${v} of 5`); if (d) { g.classList.remove('up', 'down'); void g.offsetWidth; g.classList.add(d > 0 ? 'up' : 'down'); Sound.play(d > 0 ? 'note' : 'step'); } },
    cred(v, d) { const g = $('#cred'); g.hidden = sceneName !== 'court'; g.innerHTML = `<span>Standing</span><i>${[1, 2, 3, 4, 5].map(i => `<u class="${i <= v ? 'on' : ''}"></u>`).join('')}</i>`; g.setAttribute('aria-label', `Standing with the judge: ${v} of 5`); if (d) { g.classList.remove('up', 'down'); void g.offsetWidth; g.classList.add(d > 0 ? 'up' : 'down'); Sound.play(d > 0 ? 'good' : 'bad'); if (d < 0) jolt(); } },
    async gain(id, e) {
      if (me !== run) return; Sound.play('gain'); $('#got-name').textContent = e[0]; $('#got-text').textContent = e[1]; const g = $('#got'); g.hidden = false; World.inspect(id); $('#got-ok').focus({ preventScroll: true });
      await new Promise(r => { $('#got-ok').onclick = () => { Sound.play('page'); g.hidden = true; World.stopInspect(); r(); }; if (fast) setTimeout(() => $('#got-ok').click(), 500); });
    },
    async note(id, s) { Sound.play('note'); toast('Statement recorded', `"${s[1]}"`); },
    async help(t) { toast('How this works', t, 9000); },
    async day(n, date, t) {
      if (me !== run) return; hideAll(); const c = $('#card'); c.innerHTML = `<p>Day ${n}</p><h2>${esc(t)}</h2><p>${esc(date)}</p>`; c.hidden = false; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); Sound.play('day'); Sound.music('');
      await new Promise(r => { const f = () => { c.onclick = null; clearTimeout(tm); r(); }; const tm = setTimeout(f, 3400); setTimeout(() => { c.onclick = f; }, 500); }); cardUp = true;
    },
    hot(k) { searching = true; por.clear(); blur(); World.focus(k); },
    async scene(n, o, mood, x = {}, quick) {
      if (me !== run) return new Promise(() => { }); hideAll(true); body.classList.add('cut'); if (!quick) await wait(cardUp ? 60 : 420); World.load(n, o); sceneName = n; place = x.place || (n === 'office' ? 'The district attorney\'s office' : place); $('#place').textContent = place; $('#hud').hidden = false; $('#cred').hidden = n !== 'court'; body.style.setProperty('--rim', RIM[n]); body.classList.toggle('night', !!o.night); Sound.music(mood); World.setBlur(0); if (!quick) await wait(180); body.classList.remove('cut'); if (cardUp) { $('#card').hidden = true; cardUp = false; } if (!quick) await wait(550);
    },
    async sfx(n) { Sound.play(n); await wait(n === 'phone' ? 700 : n === 'power' ? 600 : 250); },
    async shake() { jolt(); World.bolt(); Sound.play('thunder'); await wait(500); },
    async shout(t, w) { const s = $('#shout'); s.innerHTML = `<div class="band ${w === 'ines' ? '' : 'them'}">${Cast.svg(w, w === 'ines' ? 'stern' : 'smug', '170 205 260 100').replaceAll(`id="${w}`, `id="s${w}`).replaceAll(`url(#${w}`, `url(#s${w}`).replace('xMidYMax meet', 'xMidYMid slice')}</div><strong>${esc(t)}</strong>`; s.hidden = false; Sound.play('shout'); jolt(); await wait(1250); s.hidden = true; s.innerHTML = ''; },
    present: (q, cancel) => me === run ? openFile(q, cancel) : new Promise(() => { }),
    async investigate(o, seen = {}, mark = () => { }) {
      if (me !== run) return; searching = true; por.clear(); blur(); const need = () => o.need.filter(k => !seen[k]); const H = $('#hots'), T = $('#tools'); toast('Look around', o.intro, 6000);
      H.innerHTML = Object.entries(o.spots).map(([k, s]) => `<button data-k="${k}"><i></i><span>${esc(s.t)}</span></button>`).join(''); const els = Object.fromEntries([...H.children].map(b => [b.dataset.k, b])); for (const k in seen) els[k].classList.add('seen');
      let busy = false; const idle = v => { busy = !v; H.hidden = T.hidden = !v; $('#dlg').hidden = v; World.setFree(v); if (v) { const n = need().length; $('#left').textContent = n ? `${o.need.length - n} of ${o.need.length} key finds` : 'Everything important found'; $('#leave').textContent = o.done; $('#leave').classList.toggle('dim', n > 0); } };
      World.onFrame(() => { if (busy) return; const p = World.spots(); for (const k in els) { const q = p[k], b = els[k]; if (!q) continue; b.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; const vis = q.on && q.x > 0 && q.y > 0 && q.x < innerWidth && q.y < innerHeight; b.classList.toggle('off', !vis); b.tabIndex = vis ? 0 : -1; } });
      idle(true);
      await new Promise(done => {
        H.onclick = async e => { const b = e.target.closest('button'); if (!b || busy || me !== run) return; const k = b.dataset.k; Sound.play('step'); idle(false); $('#dlg').hidden = true; World.focus(k); await wait(700); mark(k); await o.spots[k].run(seen[k] || 0); if (me !== run) return; seen[k] = (seen[k] || 0) + 1; b.classList.add('seen'); World.unfocus(); idle(true); };
        $('#leave').onclick = async () => { if (busy) return; Sound.play('click'); if (need().length) { toast('Not finished here', `There ${need().length === 1 ? 'is 1 thing' : `are ${need().length} things`} left to find. Use the hint button if you are stuck.`); return; } mark(null); done(); };
        $('#hint').onclick = () => { if (busy) return; Sound.play('click'); const k = need()[0] || Object.keys(o.spots).find(x => !seen[x]); if (k) World.face(k); };
        $('#lookl').onclick = () => World.turn(.45); $('#lookr').onclick = () => World.turn(-.45);
      });
      World.onFrame(null); World.setFree(false); H.hidden = T.hidden = true; H.innerHTML = ''; searching = false; World.view('main');
    },
    testify(w, lines, i, o) {
      if (me !== run) return new Promise(() => { }); setFast(false); por.set(w, por.id === w ? $('#por').dataset.ex : 'neutral'); World.view('witness'); blur(); avatar(null); advance = null; const d = $('#dlg'); d.hidden = false; d.className = 'theirs ready still'; $('#who').hidden = false; $('#who').textContent = Cast.name(w); const T = $('#tst'); T.hidden = false; body.classList.add('testing'); $('#t-title').textContent = o.title || 'Testimony';
      const draw = () => { $('#text').textContent = lines[i]; $('#t-n').textContent = `${i + 1} of ${lines.length}`; $('#live').textContent = lines[i]; $('#t-prev').disabled = i === 0; $('#t-next').disabled = i === lines.length - 1; }; draw(); $('#t-rest').hidden = !o.rest; $('#t-rest').textContent = o.rest || '';
      return new Promise(r => {
        const out = v => { T.hidden = true; body.classList.remove('testing'); r(v); };
        $('#t-prev').onclick = () => { if (i) { i--; Sound.play('page'); draw(); } }; $('#t-next').onclick = () => { if (i < lines.length - 1) { i++; Sound.play('page'); draw(); } }; $('#t-press').onclick = () => { Sound.play('click'); out({ act: 'press', i }); }; $('#t-rest').onclick = () => { Sound.play('click'); out({ act: 'rest', i }); };
        $('#t-show').onclick = async () => { const e = await openFile('What contradicts this line? "' + lines[i] + '"', true); if (e && me === run) out({ act: 'present', i, ev: e }); };
      });
    },
    save(S) { store.set('save', S); const day = Story.CH[S.ch][0], d = store.get('days', {}); if (S.ch === 0 || Story.CH[S.ch - 1][0] !== day) { d[day] = JSON.parse(JSON.stringify(S)); for (const k in d) if (+k > day) delete d[k]; store.set('days', d); } },
    async end(e, s) {
      over = true; store.set('trace', null); hideAll(); Sound.music(e.good ? 'warm' : 'dark'); if (e.good) store.set('save', null); const seen = new Set(store.get('ends', [])); seen.add(e.id); store.set('ends', [...seen]); World.setBlur(5);
      $('#end-title').textContent = e.title; $('#end-text').textContent = e.text; const pct = s.marked ? `${s.right} of ${s.marked} judged correctly` : 'You never marked a statement'; $('#end-stats').innerHTML = [['Evidence found', `${s.ev} of ${s.evAll - 1}`], ['Statements taken', `${s.st} of ${s.stAll}`], ['Your read on witnesses', pct], ['Endings seen', `${seen.size} of 5`]].map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join(''); days($('#end-days')); $('#ending').hidden = false; $('#ending').classList.toggle('bad', !e.good);
    },
  });
  /* Exact resume. Every decision since the chapter began is written down; Continue replays them silently and stops where the player was.
     Phones close background tabs without warning, so this matters most on the move. */
  function keeper(u, q) {
    let trace = q.slice(), first = true, pend = [], at = null, hot = null; const put = (k, v) => { trace.push([k, v]); store.set('trace', { ch: Story.state.ch, t: trace }); };
    const flush = async () => { if (!pend.length) return; const p = pend; pend = []; at = null; for (const [k, a] of p) { const r = u[k](...a); if (k === 'scene') await r; } if (hot) u.hot(hot); };
    const take = (k, ok) => { if (!q.length) return; if (q[0][0] === k && ok(q[0][1])) return q.shift(); trace = trace.slice(0, trace.length - q.length); q = []; };
    const w = { halted: u.halted, ended: u.ended, at: () => at ?? u.at() };
    for (const k of ['show', 'cam', 'music', 'trust', 'cred']) w[k] = (...a) => { if (q.length || pend.length) pend.push([k, k === 'trust' ? a.slice(0, 2) : k === 'cred' ? a.slice(0, 1) : a]); else u[k](...a); };
    for (const k of ['gain', 'note', 'help', 'day', 'sfx', 'shake', 'shout', 'end']) w[k] = async (...a) => { if (q.length) return; await flush(); return u[k](...a); };
    w.say = async (...a) => { if (q.length) { pend.push(['say', [a[0], a[1], a[2], true]]); return; } await flush(); return u.say(...a); };
    w.scene = async (n, o, m, x) => { if (q.length) { pend = [['scene', [n, o, m, x, true]]]; at = n; return; } pend = []; at = null; return u.scene(n, o, m, x); };
    w.choose = async (t, o) => { const g = take('c', v => o.some(x => x.id === v)); if (g) return g[1]; await flush(); const r = await u.choose(t, o); put('c', r); return r; };
    w.present = async (...a) => { const g = take('p', v => v === null || Story.EV[v] || Story.ST[v]); if (g) return g[1]; await flush(); const r = await u.present(...a); put('p', r); return r; };
    w.testify = async (p, l, i, o) => { const g = take('t', v => v && v.i < l.length); if (g) return g[1]; await flush(); const r = await u.testify(p, l, i, o); put('t', r); return r; };
    w.investigate = async o => { const seen = {}; let g; while ((g = take('h', v => v === null || o.spots[v]))) { if (g[1] === null) return; hot = g[1]; await o.spots[hot].run(seen[hot] || 0); seen[hot] = (seen[hot] || 0) + 1; hot = null; } await flush(); return u.investigate(o, seen, k => put('h', k)); };
    w.save = S => { if (!first || !q.length) { trace = []; q = []; store.set('trace', null); } first = false; u.save(S); };
    return w;
  }
  let cardUp = false; const jolt = () => { const s = $('#stage'); s.classList.remove('jolt'); void s.offsetWidth; s.classList.add('jolt'); };
  function hideAll(keepCard) { for (const s of ['#dlg', '#choices', '#hots', '#tools', '#tst', '#trust', '#got', '#shout', '#file', '#toast', '#cred']) $(s).hidden = true; if (!keepCard) { $('#card').hidden = true; $('#hud').hidden = true; } body.classList.remove('choosing', 'testing'); por.clear(); avatar(null); World.stopInspect(); World.onFrame(null); World.setFree(false); searching = false; advance = null; }
  let toastT = 0; function toast(h, t, ms = 4600) { const e = $('#toast'); e.innerHTML = `<b>${esc(h)}</b><span>${esc(t)}</span>`; e.hidden = false; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, fast ? 1200 : ms); }
  $('#toast').onclick = () => { $('#toast').hidden = true; }; function setFast(v) { fast = v; $('#fast').setAttribute('aria-pressed', v); if (v && advance) advance(); } btn('#fast', () => setFast(!fast));

  /* ---------- case file ---------- */
  let fileDone = null, tab = 'ev', sel = null;
  function openFile(q, cancel) {
    const S = Story.state; if (fileDone) return Promise.resolve(null); const picking = q !== undefined; if (picking && tab !== 'ev' && tab !== 'st') tab = 'ev'; sel = null; $('#file').hidden = false; $('#file').classList.toggle('picking', picking); $('#file-q').textContent = picking ? q : 'Case file: the People v. Marsh'; $('#file-x').hidden = picking && !cancel; World.pause(true); Sound.play('page');
    const draw = () => {
      document.querySelectorAll('#tabs button').forEach(b => { b.setAttribute('aria-selected', b.dataset.t === tab); b.hidden = picking && !['ev', 'st'].includes(b.dataset.t); }); const L = $('#list'); let h = '';
      if (tab === 'ev') h = S.ev.map(id => `<button class="ev${sel === id ? ' on' : ''}" data-id="${id}"><img src="${World.thumb(id)}" alt=""><b>${esc(Story.EV[id][0])}</b></button>`).join('') || '<p>Nothing yet. Evidence you find is kept here.</p>';
      if (tab === 'st') h = S.st.map(id => { const s = Story.ST[id], m = S.mark[id]; return `<div class="st${sel === id ? ' on' : ''}" data-id="${id}"><button class="pick" data-id="${id}"><span class="mug">${Cast.mini(s[0], 'neutral').replaceAll(`m${s[0]}`, `f${id}`)}</span><span><b>${esc(Cast.name(s[0]))}</b>"${esc(s[1])}"</span></button>${picking ? '' : `<div class="mark"><button data-m="believe" aria-pressed="${m === 'believe'}">Believe</button><button data-m="doubt" aria-pressed="${m === 'doubt'}">Doubt</button></div>`}</div>`; }).join('') || '<p>Nothing yet. Important things people tell you are kept here.</p>';
      if (tab === 'pe') h = S.met.filter(w => Cast.P[w] && w !== 'ines').map(w => `<div class="pe"><span class="mug">${Cast.mini(w, 'neutral').replaceAll(`m${w}`, `p${w}`)}</span><p><b>${esc(Cast.name(w))}</b>${esc(Story.PEOPLE[w][0])}<em>${esc(Story.PEOPLE[w][1])}</em></p></div>`).join('');
      if (tab === 'tr') h = `<div class="tr">${log.slice(-140).map(([w, t]) => `<p>${w ? `<b>${esc(TITLES[w] ? 'Colm Harrow' : Cast.name(w))}</b> ` : ''}${esc(t)}</p>`).join('')}</div>`;
      L.className = 'l-' + tab; L.innerHTML = h; if (tab === 'tr') L.scrollTop = 1e6; detail();
    };
    const detail = () => { const D = $('#detail'), e = sel && (Story.EV[sel] || Story.ST[sel]); D.hidden = !(tab === 'ev' || picking); $('#d-go').hidden = !(picking && sel); if (!e) { $('#d-name').textContent = ''; $('#d-text').textContent = tab === 'ev' && S.ev.length ? 'Choose an exhibit to look at it closely.' : picking ? 'Choose what to present.' : ''; $('#d-pic').hidden = true; World.stopInspect(); return; } const isEv = !!Story.EV[sel]; $('#d-name').textContent = isEv ? e[0] : Cast.name(e[0]); $('#d-text').textContent = isEv ? e[1] : `"${e[1]}"`; $('#d-pic').hidden = !isEv; if (isEv) { $('#d-pic').append($('#evc')); World.inspect(sel); } };
    return new Promise(r => {
      fileDone = v => { fileDone = null; World.pause(false); $('#file').hidden = true; World.stopInspect(); $('#got-pic').append($('#evc')); $('#tabs').onclick = $('#list').onclick = null; Sound.play('page'); r(v); }; $('#file-x').onclick = () => fileDone(null); $('#d-go').onclick = () => fileDone(sel);
      $('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; sel = null; Sound.play('page'); draw(); } };
      $('#list').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { const id = b.closest('.st').dataset.id; S.mark[id] = S.mark[id] === b.dataset.m ? undefined : b.dataset.m; const sv = store.get('save', null); if (sv) { sv.mark = S.mark; store.set('save', sv); } } else sel = b.dataset.id; Sound.play('click'); const y = $('#list').scrollTop; draw(); $('#list').scrollTop = y; }; draw();
    });
  }
  btn('#b-file', () => openFile()); btn('#b-menu', () => openMenu());

  /* ---------- menu, title, saves ---------- */
  const days = el => { const d = store.get('days', {}); el.innerHTML = Object.keys(d).map(k => `<button data-d="${k}">Day ${k}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (b) { $('#ending').hidden = true; closeMenu(); start(store.get('days', {})[b.dataset.d]); } }; };
  function openMenu() { days($('#m-days')); $('#m-replay').hidden = !$('#m-days').children.length; $('#m-title').hidden = !$('#title').hidden; $('#menu').hidden = false; } function closeMenu() { $('#menu').hidden = true; }
  btn('#m-close', closeMenu); btn('#m-title', () => { closeMenu(); title(); });
  for (const [id, k] of [['#o-music', 'music'], ['#o-fx', 'fx'], ['#o-speed', 'speed']]) { const e = $(id); e.value = opt[k]; e.oninput = () => { opt[k] = +e.value; store.set('opt', opt); if (k !== 'speed') Sound.vol(k, opt[k]); }; Sound.vols[k] = opt[k]; }
  $('#o-hq').checked = !!opt.hq; $('#o-hq').onchange = e => { opt.hq = e.target.checked ? 1 : 0; store.set('opt', opt); World.setQuality(opt.hq); };
  $('#m-full').hidden = !document.fullscreenEnabled;
  btn('#m-full', () => { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => toast('Full screen', 'This window does not allow full screen.')); });
  function start(S, trace) { run++; World.pause(false); over = false; sceneName = ''; advance = null; setFast(false); fileDone = null; if (!S) log = []; $('#title').hidden = true; $('#ending').hidden = true; hideAll(); Sound.init(); World.setBlur(0); Story.run(keeper(ui(run), trace || []), S ? JSON.parse(JSON.stringify(S)) : null).catch(e => { console.error(e); toast('Something went wrong', 'Reload the page and choose Continue. Your progress is saved.', 20000); }); }
  const resume = () => { const s = store.get('save', null), t = store.get('trace', null); start(s, t && s && t.ch === s.ch ? t.t : []); };
  function title() { run++; over = false; if (fileDone) fileDone(null); hideAll(); $('#ending').hidden = true; World.load('street', { title: true, cam: 'title' }); World.setBlur(0); sceneName = ''; $('#title').hidden = false; const s = store.get('save', null); $('#t-cont').hidden = !s; if (s) $('#t-cont').textContent = `Continue: day ${Story.CH[s.ch][0]}, ${Story.CH[s.ch][1].toLowerCase().replace(/greta pell|julian ferris/, m => m.replace(/\b./g, c => c.toUpperCase()))}`; Sound.music('title'); }
  btn('#t-new', () => { if (store.get('save', null) && !$('#t-new').dataset.sure) { $('#t-new').dataset.sure = 1; $('#t-new').textContent = 'Start over and erase progress?'; return; } $('#t-new').textContent = 'New case'; delete $('#t-new').dataset.sure; store.set('days', {}); start(null); }); btn('#t-cont', resume); btn('#t-opt', openMenu); btn('#e-title', title);
  addEventListener('pointerdown', () => Sound.init(), { once: true });

  /* ---------- install and offline (only on a hosted copy that has a manifest) ---------- */
  if (document.querySelector('link[rel=manifest]') && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone, ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); let ask = null;
    const ready = () => { $('#t-off').hidden = false; $('#t-off').textContent = 'Saved on this device. You can play with no signal.'; };
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(ready).catch(e => console.warn('Offline copy not available:', e.message));
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; $('#t-add').hidden = false; }); addEventListener('appinstalled', () => { $('#t-add').hidden = true; }); if (ios && !app) $('#t-add').hidden = false;
    btn('#t-add', () => { if (ask) { ask.prompt(); ask = null; $('#t-add').hidden = true; } else toast('Add to your Home Screen', 'In Safari, tap the Share button, then "Add to Home Screen". Open the game from its new icon once while you still have signal.', 14000); });
  }

  /* ---------- boot ---------- */
  const D = World.defModel, Pp = World.paper, Ph = World.photo;
  D('coroner', Pp('cor', 'Coroner\'s note', ['Edmund Hallow, aged 64', '*Cause: a single blow to the back of the head', '*Between 9:30 and 10:15 pm', 'Port Merrow Central Mortuary'], { stamp: 'HOMICIDE' })); D('phone', Pp('phn', 'Exchange record', ['Hallow House, study line', 'Thursday 12 November', '*9:31 pm to 9:33 pm', '*To: J. Ferris, private line', 'No other calls'])); D('refs', Pp('ref', 'Marsh, Daniel', ['Age 29. Restorer.', 'Arrests: none', 'Debts: none', 'Monthly transfer: A. Marsh, St. Brigid\'s School of Nursing'])); D('blackout', Pp('blk', 'Port Merrow Power', ['Hill Road substation', '*Lightning strike', '*Supply lost: 9:42 pm', '*Supply restored: 10:05 pm', 'Area: all of Hill Road'], { stamp: 'OUTAGE' })); D('lab', Pp('lab', 'Laboratory report', ['Item 1: bronze statuette', '*Base: prints, D. Marsh, both thumbs uppermost', '*Neck and body: wiped. No prints of any kind'])); D('pigment', Pp('pg2', 'Pigment analysis', ['Lot 88, "Verrin, 1780"', '*Sky: titanium white', '*Not before 1920', 'Conclusion: a modern copy', 'D. Marsh, 12 November'], { paper: '#dfe3dc' }));
  D('photo', Ph((g, w, h) => { g.fillStyle = '#1c211f'; g.fillRect(0, 0, w, h); for (const x of [70, 300]) { g.fillStyle = '#3d4541'; g.fillRect(x - 14, 34, 200, 300); g.fillStyle = '#7d8a83'; g.fillRect(x, 48, 172, 272); g.fillStyle = '#59655f'; for (let y = 54; y < 316; y += 13) g.fillRect(x + 8, y, 156, 6); g.fillStyle = '#2b312e'; g.fillRect(x + 83, 48, 6, 272); g.fillStyle = '#d9d5c4'; g.fillRect(x + 56, 172, 60, 9); } g.fillStyle = '#4a453c'; g.fillRect(0, 344, w, 60); g.fillStyle = '#f2efe4'; g.font = '700 22px Georgia'; g.fillText('10:31 PM', 420, 386); }, 1));
  try { World.init($('#stage')); World.evInit($('#evc')); World.setQuality(opt.hq); World.onThunder(() => Sound.play('thunder')); title(); $('#load').hidden = true; } catch (e) { console.error(e); $('#load').textContent = 'This game needs 3D graphics (WebGL), which this browser is not giving it. Try Chrome or Safari, or restart the browser.'; }
  window.Game = { start, ui, setFast, por, resume };
}
