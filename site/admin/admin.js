// Private dashboard: guest numbers, the RSVP list, food needs, photos (hide / show) and wishes.
// Guest text is only ever written with textContent, never as HTML.
(() => {
  const SEATS = 150, PARTY = Date.parse('2027-02-07T18:00:00+13:00');
  const DIETS = ['Vegetarian', 'Halal', 'No beef', 'No pork'];
  const $ = id => document.getElementById(id);
  let rsvps = [], moments = [], filter = 'all', pfilter = 'all', seated = 0, loaded = false;

  // "New" means: arrived since the last time the dashboard was opened on this device.
  let lastVisit = 0;
  try {
    lastVisit = Number(sessionStorage.lastVisit ?? localStorage.lastVisit) || 0;
    sessionStorage.lastVisit = lastVisit;
  } catch { /* private window: nothing is marked new */ }

  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids.filter(k => k != null && k !== ''));
    return n;
  };
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  const heads = r => r.attending === 'Yes' ? r.count || 1 : 0; // same rule as the public total
  const sum = list => list.reduce((n, r) => n + heads(r), 0);
  const day = t => t ? new Date(t).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', timeZone: 'Pacific/Auckland' }) : '';
  const diets = r => r.diet.split(',').map(s => s.trim()).filter(Boolean);
  const needsFood = r => r.attending === 'Yes' && (r.diet || r.allergies);
  const isNew = r => lastVisit > 0 && r.t > lastVisit;
  const noNames = r => heads(r) > 1 && !r.guests;
  const digits = s => s.replace(/\D/g, '').replace(/^(00)?64/, '0');

  /* ---------- data ---------- */
  function notice(text, retry) {
    $('notice').hidden = !text;
    $('notice').replaceChildren(text || '');
    if (retry) $('notice').append(' ', el('a', { href: text === 'You have been signed out.' ? '/enter' : '/', textContent: text === 'You have been signed out.' ? 'Sign in again' : 'Reload the page' }));
  }

  let latestLoad = 0;
  async function load() {
    const mine = ++latestLoad;
    try {
      const r = await fetch('/api/admin/data', { cache: 'no-store', redirect: 'manual' });
      if (r.status === 401 || r.type === 'opaqueredirect') return notice('You have been signed out.', true);
      const j = await r.json();
      if (!j.ok) throw 0;
      if (mine !== latestLoad || busy.size) return; // a newer load or a hide is in progress
      rsvps = j.rsvps.sort((a, b) => b.t - a.t);
      moments = j.moments;
      $('me').textContent = j.me; $('sheet').href = j.sheet; $('folder').href = j.folder;
      markDuplicates(); notice(''); loaded = true; document.body.classList.add('ready');
      try { localStorage.lastVisit = Date.now(); } catch { /* as above */ }
      drawOverview(); drawGuests(); drawPhotos(); drawWishes();
    } catch {
      notice(loaded ? 'The latest numbers did not load. What you see may be a few minutes old.' : 'The guest list did not load.', true);
    }
  }

  // Same phone or email used in two replies: probably the same family replying twice.
  function markDuplicates() {
    const seen = new Map();
    for (const r of rsvps) for (const k of [digits(r.phone), r.email.toLowerCase()]) {
      if (k.length < 6) continue;
      if (!seen.has(k)) seen.set(k, []);
      seen.get(k).push(r);
    }
    rsvps.forEach(r => { r.dupe = ''; });
    for (const group of seen.values()) if (group.length > 1)
      group.forEach(r => { r.dupe = [...new Set(group.filter(x => x !== r).map(x => x.name))].join(', '); });
  }

  /* ---------- overview ---------- */
  function drawOverview() {
    const yes = rsvps.filter(r => r.attending === 'Yes'), people = sum(yes);
    $('people').textContent = people;
    $('people-label').textContent = people === 1 ? 'person is coming' : 'people are coming';
    $('f-replies').textContent = rsvps.length;
    $('f-yes').textContent = yes.length;
    $('f-no').textContent = rsvps.filter(r => r.attending === 'No').length;
    $('f-days').textContent = Math.max(0, Math.ceil((PARTY - Date.now()) / 864e5));
    drawTables(yes);
    drawTodo(yes);

    const max = Math.max(1, ...DIETS.map(d => sum(yes.filter(r => diets(r).includes(d)))));
    $('food').replaceChildren(...DIETS.map(d => {
      const list = yes.filter(r => diets(r).includes(d)), bar = el('i');
      bar.style.setProperty('--w', sum(list) / max * 100 + '%');
      return el('li', {}, d, el('small', { textContent: list.length ? `${plural(list.length, 'reply', 'replies')}, up to ${plural(sum(list), 'person', 'people')}` : 'None yet' }), bar);
    }));
    const al = yes.filter(r => r.allergies);
    $('allergies').replaceChildren(...(al.length ? al.map(r => el('li', {}, r.allergies, el('span', { textContent: r.name })))
      : [el('li', { className: 'empty', textContent: 'Nobody has mentioned any yet.' })]));
    $('latest').replaceChildren(...(rsvps.length ? rsvps.slice(0, 6).map(r => el('li', {}, el('b', {}, r.name, isNew(r) ? el('em', { textContent: 'New' }) : null),
      el('span', { textContent: `${heads(r) ? plural(heads(r), 'person', 'people') : 'Not coming'}, ${day(r.t)}` })))
      : [el('li', { className: 'empty', textContent: 'Replies appear here as soon as guests RSVP.' })]));
  }

  // Ten seats to a table. Families sit together in the order they replied, in alternating colours.
  let seats = [], pinned = null;
  function drawTables(yes) {
    const NS = 'http://www.w3.org/2000/svg', box = $('tables');
    const circle = (cx, cy, r, cls) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', r); c.setAttribute('class', cls); return c; };
    const families = [...yes].reverse();
    seats = families.flatMap((r, f) => Array(heads(r)).fill([r, f % 3]));
    const tables = Math.ceil(Math.max(SEATS, seats.length) / 10);
    while (box.children.length > tables) box.lastChild.remove();
    while (box.children.length < tables) {
      const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 100 100');
      s.append(circle(50, 50, 25, 'top-t'));
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * Math.PI - Math.PI / 2; s.append(circle(50 + 40 * Math.cos(a), 50 + 40 * Math.sin(a), 8.5, 'seat')); }
      box.append(s);
    }
    box.querySelectorAll('.seat').forEach((s, i) => {
      const seat = seats[i], fresh = seat && i >= seated;
      s.dataset.i = i;
      s.setAttribute('class', 'seat' + (seat ? ' on c' + seat[1] : '') + (fresh ? ' new' : ''));
      s.style.animationDelay = fresh ? Math.min(900, (i - seated) * 12) + 'ms' : '';
    });
    seated = seats.length;
    if (pinned && !yes.includes(pinned)) pinned = null;
    box.setAttribute('aria-label', `${seats.length} people coming, out of ${SEATS} planned`);
    showSeat(pinned);
  }
  function showSeat(r) {
    const left = SEATS - seats.length;
    $('tables').classList.toggle('asking', !!r);
    $('tables').querySelectorAll('.seat').forEach((s, i) => s.classList.toggle('lit', !!r && seats[i]?.[0] === r));
    $('seat-note').replaceChildren(...(r
      ? [el('b', { textContent: r.name }), ` ${plural(heads(r), 'seat')} `, el('button', { type: 'button', className: 'link', textContent: 'See reply', onclick: () => openGuest(r) })]
      : [left >= 0 ? `${left} of ${SEATS} seats still free. ` : `${-left} more than the ${SEATS} you planned for. `, seats.length ? el('span', { textContent: 'Touch a dot to see whose seat it is.' }) : '']));
  }
  const seatOf = e => seats[e.target.closest?.('.seat')?.dataset.i]?.[0] || null;
  $('tables').addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && !pinned) showSeat(seatOf(e)); });
  $('tables').addEventListener('pointerleave', () => { if (!pinned) showSeat(null); });
  $('tables').addEventListener('click', e => { const r = seatOf(e); pinned = r === pinned ? null : r; showSeat(pinned); });

  function openGuest(r) {
    filter = 'all'; $('q').value = ''; location.hash = '#guests';
    drawGuests();
    setTimeout(() => {
      const d = [...document.querySelectorAll('#list details')].find(x => x.dataset.k === r.t + r.name);
      if (!d) return;
      d.open = true; d.scrollIntoView({ block: 'center' }); d.firstChild.focus({ preventScroll: true });
    }, 50);
  }

  // Short list of things a host may want to act on. Hidden when there is nothing.
  function drawTodo(yes) {
    const go = (text, action, k) => el('li', {}, el('span', { textContent: text }),
      el('button', { type: 'button', className: 'link', textContent: action, onclick: () => { filter = k; $('q').value = ''; drawGuests(); location.hash = '#guests'; } }));
    const fresh = rsvps.filter(isNew), dupes = rsvps.filter(r => r.dupe), names = yes.filter(noNames), items = [];
    if (fresh.length) items.push(go(`${plural(fresh.length, 'new reply', 'new replies')} since your last visit`, 'Read', 'fresh'));
    if (dupes.length) items.push(go(`${dupes.length} replies share a phone or email, so someone may be counted twice`, 'Compare', 'dupe'));
    if (names.length) items.push(go(`${plural(names.length, 'group has', 'groups have')} not said who is coming with them`, 'See who', 'names'));
    $('todo').hidden = !items.length;
    $('todo-list').replaceChildren(...items);
  }

  async function copy(text, done) {
    try { await navigator.clipboard.writeText(text); toast(done); }
    catch { toast('Copying did not work in this browser.'); }
  }
  $('copy-link').onclick = () => copy('https://graceprasad.com/rsvp/', 'RSVP link copied. Paste it into a message.');
  $('copy-food').onclick = () => {
    if (!loaded) return;
    const yes = rsvps.filter(r => r.attending === 'Yes'), al = yes.filter(r => r.allergies);
    copy(["Grace's 70th birthday, Sunday 7 February 2027, 6pm", `${sum(yes)} people so far`, '',
      ...DIETS.map(d => [d, yes.filter(r => diets(r).includes(d))]).filter(([, l]) => l.length).map(([d, l]) => `${d}: up to ${sum(l)} (${plural(l.length, 'group')})`),
      ...(al.length ? ['', 'Allergies and other needs:', ...al.map(r => `- ${r.allergies} (${r.name})`)] : [])].join('\n'), 'Food list copied. Paste it into a message.');
  };

  /* ---------- guests ---------- */
  const FILTERS = { all: ['Everyone', () => true], yes: ['Coming', r => r.attending === 'Yes'], no: ['Not coming', r => r.attending === 'No'], food: ['Food needs', needsFood], fresh: ['New', isNew], names: ['No names yet', noNames], dupe: ['Possible doubles', r => r.dupe] };
  const ONLY_IF_ANY = ['fresh', 'names', 'dupe'];
  const SORTS = { new: (a, b) => b.t - a.t, name: (a, b) => a.name.localeCompare(b.name), size: (a, b) => heads(b) - heads(a) || b.t - a.t };

  function chips(box, defs, list, current, pick) {
    const focused = box.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    box.replaceChildren(...Object.entries(defs).filter(([k, [, f]]) => !ONLY_IF_ANY.includes(k) || list.some(f)).map(([k, [label, f]]) => {
      const b = el('button', { type: 'button', textContent: `${label} ${list.filter(f).length}`, onclick: () => pick(k) });
      b.dataset.k = k; b.setAttribute('aria-pressed', k === current);
      return b;
    }));
    if (focused) box.querySelector(`[data-k="${focused}"]`)?.focus();
  }

  function matching() {
    const q = $('q').value.trim().toLowerCase(), qd = digits(q);
    return rsvps.filter(FILTERS[filter][1]).filter(r => !q
      || [r.name, r.guests, r.email, r.phone, r.allergies].join(' ').toLowerCase().includes(q)
      || (qd.length > 3 && digits(r.phone).includes(qd))).sort(SORTS[$('sort').value]);
  }

  function drawGuests() {
    if (ONLY_IF_ANY.includes(filter) && !rsvps.some(FILTERS[filter][1])) filter = 'all';
    chips($('chips'), FILTERS, rsvps, filter, k => { filter = k; drawGuests(); });
    const list = matching(), open = new Set([...document.querySelectorAll('#list details[open]')].map(d => d.dataset.k));
    $('shown').textContent = list.length ? `${plural(list.length, 'reply', 'replies')}, ${plural(sum(list), 'person', 'people')} coming`
      : rsvps.length ? 'No guest matches. Try another name or choose Everyone.' : 'No replies yet. They appear here as soon as guests RSVP.';
    $('list').replaceChildren(...list.map(r => {
      const yes = r.attending === 'Yes', key = r.t + r.name;
      const food = yes ? [r.diet, r.allergies].filter(Boolean).join(', ') : '';
      const row = (label, value) => value ? el('div', {}, el('dt', { textContent: label }), el('dd', { textContent: value })) : null;
      const contact = el('div', { className: 'contact' },
        r.phone ? el('a', { href: 'tel:' + r.phone.replace(/[^\d+]/g, ''), textContent: 'Call ' + r.phone }) : null,
        r.phone ? el('a', { href: 'sms:' + r.phone.replace(/[^\d+]/g, ''), textContent: 'Text' }) : null,
        r.email ? el('a', { href: 'mailto:' + encodeURIComponent(r.email).replace('%40', '@'), textContent: 'Email ' + r.email }) : null);
      const d = el('details', { open: open.has(key) },
        el('summary', {}, el('span', { className: 'num', textContent: yes ? heads(r) : 'No' }),
          el('span', { className: 'who' }, el('b', {}, r.name, isNew(r) ? el('em', { textContent: 'New' }) : null),
            food ? el('small', { className: 'food-tag', textContent: food }) : yes ? null : el('small', { textContent: 'Not coming' })),
          el('span', { className: 'when', textContent: day(r.t) })),
        el('dl', { className: 'detail' }, contact, row('Who is coming', yes && r.guests), row('Food needs', food), row('Message for Grace', r.message),
          r.dupe ? el('p', { className: 'dupe', textContent: `Same phone or email as another reply (${r.dupe}). If it is a double, delete one row in the Sheet.` }) : null));
      d.dataset.k = key;
      return el('li', { className: yes ? '' : 'no' }, d);
    }));
  }

  function download() {
    const cell = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    const rows = [['Received', 'Name', 'Coming', 'People', 'Guest names', 'Dietary', 'Allergies / other', 'Phone', 'Email', 'Message for Grace'],
      ...matching().map(r => [r.t ? new Date(r.t).toLocaleString('en-NZ', { timeZone: 'Pacific/Auckland' }) : '', r.name, r.attending, heads(r), r.guests, r.diet, r.allergies, r.phone, r.email, r.message])];
    const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
    el('a', { href: url, download: 'grace-70-guests.csv' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  /* ---------- photos ---------- */
  const PFILTERS = { all: ['All', () => true], on: ['On the wall', m => !m.hidden], off: ['Hidden', m => m.hidden] };
  const busy = new Set();
  const src = (m, w) => m.hidden ? `/api/admin/moment?id=${encodeURIComponent(m.id)}` : `https://drive.google.com/thumbnail?id=${encodeURIComponent(m.id)}&sz=w${w}`;

  function drawPhotos() {
    chips($('pchips'), PFILTERS, moments, pfilter, k => { pfilter = k; drawPhotos(); });
    const list = moments.filter(PFILTERS[pfilter][1]);
    const old = new Map([...$('grid').children].map(li => [li.dataset.k, li]));
    $('grid').replaceChildren(...(list.length ? list.map(m => {
      const key = m.id + m.hidden;
      if (old.has(key)) return old.get(key); // keep loaded pictures as they are
      const what = m.video ? 'video' : 'photo', from = m.guest || 'A guest';
      const im = new Image(); im.loading = 'lazy'; im.alt = ''; im.referrerPolicy = 'no-referrer';
      const pic = el('button', { type: 'button', className: 'pic', onclick: () => view(m) }, im,
        m.hidden ? el('span', { className: 'tag', textContent: 'Hidden' }) : m.video ? el('span', { className: 'tag', textContent: 'Video' }) : null);
      pic.setAttribute('aria-label', `Open ${what} from ${from}`);
      im.onerror = () => { im.remove(); pic.classList.add('noimg'); };
      im.src = src(m, 500);
      const b = el('button', { type: 'button', textContent: m.hidden ? 'Show' : 'Hide', onclick: () => setHidden(m, !m.hidden) });
      b.setAttribute('aria-label', `${m.hidden ? 'Show' : 'Hide'} ${what} from ${from}`);
      const li = el('li', { className: m.hidden ? 'off' : '' }, pic, el('div', { className: 'cap' }, el('p', {}, from, el('br'), el('small', { textContent: day(m.t) })), b));
      li.dataset.k = key;
      return li;
    }) : [el('li', { className: 'empty', textContent: pfilter === 'off' ? 'Nothing is hidden.' : 'Photos appear here as soon as guests share them.' })]));
  }

  async function setHidden(m, hidden) {
    if (busy.has(m.id)) return;
    busy.add(m.id);
    m = moments.find(x => x.id === m.id) || m;
    const what = m.video ? 'Video' : 'Photo';
    // Hidden previews come from the server only after the move, so the card is redrawn once it is saved.
    toast(hidden ? 'Hiding…' : 'Putting it back…');
    try {
      const r = await fetch('/api/admin/moment', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Dashboard': '1' }, body: JSON.stringify({ id: m.id, hidden }) });
      const j = await r.json();
      if (!j.ok) throw 0;
      m.hidden = hidden;
      toast(`${what} ${hidden ? 'hidden' : 'back on the wall'}`, () => setHidden(m, !hidden));
      drawPhotos();
    } catch {
      toast(`${what} did not change. Check your connection and try again.`);
    } finally {
      busy.delete(m.id);
    }
  }

  // Full-screen viewer: moves through the photos in the current filter, and can hide or show from there.
  let current = null;
  const shownPhotos = () => moments.filter(PFILTERS[pfilter][1]);
  function view(m) {
    m = moments.find(x => x.id === m.id) || m;
    current = m;
    const key = m.id + m.hidden;
    if ($('stage').dataset.k !== key) {
      $('stage').dataset.k = key;
      $('stage').replaceChildren(m.video && !m.hidden ? el('iframe', { src: `https://drive.google.com/file/d/${encodeURIComponent(m.id)}/preview`, allow: 'fullscreen', title: 'Video' })
        : el('img', { className: m.hidden ? 'small' : '', src: src(m, 1600), alt: m.guest ? 'Photo from ' + m.guest : 'Photo from a guest', referrerPolicy: 'no-referrer' }));
    }
    $('view-cap').textContent = `${m.guest || 'A guest'}, ${day(m.t)}${m.hidden ? '. Hidden from the wall.' : ''}`;
    $('v-hide').textContent = m.hidden ? 'Show' : 'Hide';
    $('v-prev').disabled = $('v-next').disabled = moments.length < 2;
    if (!$('viewer').open) $('viewer').showModal();
  }
  function step(n) {
    let list = shownPhotos(), i = list.findIndex(x => x.id === current.id);
    if (i < 0) { list = moments; i = list.findIndex(x => x.id === current.id); } // it just left this filter
    if (list.length) view(list[(i + n + list.length) % list.length]);
  }
  $('v-prev').onclick = () => step(-1);
  $('v-next').onclick = () => step(1);
  $('v-hide').onclick = async () => { const m = current; await setHidden(m, !m.hidden); if ($('viewer').open && current.id === m.id) view(m); };
  $('close').onclick = () => $('viewer').close();
  $('viewer').onclick = e => { if (e.target.id === 'stage') $('viewer').close(); };
  $('viewer').onclose = () => { $('stage').replaceChildren(); delete $('stage').dataset.k; };
  function keysAndSwipes(dialog, move) {
    let x = null;
    dialog.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); });
    dialog.addEventListener('touchstart', e => { x = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    dialog.addEventListener('touchend', e => { if (x === null) return; const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 60) move(d < 0 ? 1 : -1); });
  }
  keysAndSwipes($('viewer'), step);

  let hideToast;
  function toast(text, undo) {
    const t = $('toast'), top = document.querySelector('dialog[open]') || document.body, b = t.querySelector('button');
    if (t.parentNode !== top) top.append(t); // stay visible above an open photo
    t.querySelector('span').textContent = text;
    b.hidden = !undo; b.onclick = undo || null; t.hidden = false;
    clearTimeout(hideToast); hideToast = setTimeout(() => { t.hidden = true; }, undo ? 8000 : 5000);
  }

  /* ---------- wishes ---------- */
  let wishes = [], at = 0, playing = true, turn;
  function drawWishes() {
    const list = wishes = rsvps.filter(r => r.message);
    $('read').hidden = !list.length;
    $('wall').replaceChildren(...(list.length ? list.map(r => el('figure', {}, el('blockquote', { textContent: r.message }), el('figcaption', { textContent: r.name })))
      : [el('p', { className: 'empty', textContent: 'Birthday messages from the RSVP form appear here.' })]));
  }

  // One wish at a time, for reading aloud or a big screen. Longer wishes stay up longer.
  function showWish(n) {
    clearTimeout(turn);
    if (!wishes.length) return $('reader').close();
    at = (n + wishes.length) % wishes.length;
    const r = wishes[at], q = el('blockquote', { textContent: r.message });
    q.className = r.message.length > 420 ? 'long' : r.message.length > 160 ? 'mid' : '';
    $('wish').replaceChildren(q, el('figcaption', { textContent: r.name }));
    $('wish').scrollTop = 0;
    $('r-play').textContent = playing ? 'Pause' : 'Play';
    if (playing && wishes.length > 1) turn = setTimeout(() => showWish(at + 1), Math.min(40000, 6000 + r.message.length * 65));
  }
  $('read').onclick = () => { playing = true; $('reader').showModal(); showWish(0); $('reader').requestFullscreen?.().catch(() => {}); };
  $('r-prev').onclick = () => showWish(at - 1);
  $('r-next').onclick = () => showWish(at + 1);
  $('r-play').onclick = () => { playing = !playing; showWish(at); };
  $('r-close').onclick = () => $('reader').close();
  $('reader').onclose = () => { clearTimeout(turn); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  keysAndSwipes($('reader'), n => showWish(at + n));

  /* ---------- sections ---------- */
  function go() {
    const id = ['overview', 'guests', 'photos', 'wishes'].find(s => '#' + s === location.hash) || 'overview';
    document.querySelectorAll('main > section').forEach(s => { s.hidden = s.id !== 's-' + id; });
    document.querySelectorAll('nav a').forEach(a => { a.hash === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    scrollTo(0, 0);
  }
  addEventListener('hashchange', go);
  $('q').oninput = drawGuests;
  $('sort').onchange = drawGuests;
  $('csv').onclick = download;
  $('print').onclick = () => { document.querySelectorAll('#list details').forEach(d => { d.open = true; }); print(); };

  go(); load();
  setInterval(() => { if (!document.hidden) load(); }, 60000);
  addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
})();
