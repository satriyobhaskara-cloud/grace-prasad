// Moments Wall: lists shared photos/videos from /api/moments, refreshes every minute,
// and has a full-screen slideshow for the big screen at the party.
(() => {
  const wall = document.getElementById('wall'), status = document.getElementById('status');
  const viewer = document.getElementById('viewer'), stage = document.getElementById('stage');
  let items = [], idx = 0, timer = null, slideshow = false;
  const img = (id, w) => `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${w}`;

  async function load() {
    try {
      const r = await fetch('/api/moments', { cache: 'no-store' });
      const j = await r.json();
      if (!r.ok || !Array.isArray(j.items)) throw 0;
      const fresh = j.items.map(i => i.id).join() !== items.map(i => i.id).join();
      items = j.items;
      if (fresh) render();
      status.textContent = items.length ? '' : 'No moments yet. Be the first to share one!'; status.classList.toggle('empty', !items.length);
    } catch {
      if (!items.length) status.textContent = 'Moments will appear here once guests start sharing.';
    }
  }

  function render() {
    wall.replaceChildren(...items.map((it, i) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', (it.video ? 'Video' : 'Photo') + (it.guest ? ' from ' + it.guest : ''));
      const im = new Image(); im.loading = 'lazy'; im.alt = ''; im.src = img(it.id, 600);
      im.onerror = () => { li.classList.add('pending'); };
      b.append(im);
      if (it.video) { const p = document.createElement('span'); p.className = 'play'; p.textContent = '▶'; b.append(p); }
      if (it.guest) { const g = document.createElement('span'); g.className = 'by'; g.textContent = it.guest; b.append(g); }
      b.addEventListener('click', () => open(i));
      li.append(b); return li;
    }));
  }

  function show(i) {
    idx = (i + items.length) % items.length;
    const it = items[idx];
    stage.replaceChildren();
    if (it.video) {
      const f = document.createElement('iframe');
      f.src = `https://drive.google.com/file/d/${encodeURIComponent(it.id)}/preview`;
      f.allow = 'autoplay; fullscreen'; f.title = 'Video';
      stage.append(f);
    } else {
      const im = new Image(); im.src = img(it.id, 2000); im.alt = it.guest ? 'Photo from ' + it.guest : 'Photo';
      stage.append(im);
    }
    if (it.guest) { const c = document.createElement('figcaption'); c.textContent = it.guest; stage.append(c); }
    // Preload the next photo
    const n = items[(idx + 1) % items.length]; if (n && !n.video) new Image().src = img(n.id, 2000);
  }

  function open(i) { show(i); if (!viewer.open) viewer.showModal(); }
  function close() { stopShow(); viewer.close(); }
  function stopShow() { slideshow = false; clearInterval(timer); document.body.classList.remove('showing'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }

  viewer.querySelector('.close').addEventListener('click', close);
  viewer.querySelector('.prev').addEventListener('click', () => show(idx - 1));
  viewer.querySelector('.next').addEventListener('click', () => show(idx + 1));
  viewer.addEventListener('close', stopShow);
  viewer.addEventListener('click', e => { if (e.target === viewer) close(); });
  addEventListener('keydown', e => {
    if (!viewer.open) return;
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
  let sx = 0;
  viewer.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); });

  document.getElementById('show').addEventListener('click', () => {
    const photos = items.filter(i => !i.video);
    if (!photos.length) { status.textContent = 'The slideshow starts once photos are shared.'; return; }
    slideshow = true; document.body.classList.add('showing');
    open(items.indexOf(photos[0]));
    viewer.requestFullscreen?.().catch(() => {});
    timer = setInterval(() => {
      let n = idx; do { n = (n + 1) % items.length; } while (items[n].video && n !== idx);
      show(n);
    }, 6000);
  });

  load(); setInterval(load, 60000);
  if (new URLSearchParams(location.search).has('show')) addEventListener('load', () => setTimeout(() => document.getElementById('show').click(), 1500));
})();
