// Gold glitter and bokeh that drift and twinkle behind the page, like the invitation.
(() => {
  const c = document.getElementById('glitter');
  if (!c || !c.getContext) return;
  const ctx = c.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, dpr, specks = [], running = false;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function make() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
    const area = innerWidth * innerHeight;
    const n = Math.min(260, Math.round(area / 5200));
    specks = Array.from({ length: n }, (_, i) => {
      const bokeh = i % 9 === 0;
      // Denser near the edges, like the printed card
      const edge = Math.random() < .6;
      const x = edge ? (Math.random() < .5 ? rnd(0, .22) : rnd(.78, 1)) : Math.random();
      return {
        x: x * w, y: Math.random() * h,
        r: (bokeh ? rnd(4, 11) : rnd(.4, 1.8)) * dpr,
        a: bokeh ? rnd(.12, .35) : rnd(.35, 1),
        tw: rnd(.6, 2.2), ph: rnd(0, 6.3),
        vy: rnd(-.06, -.22) * dpr, vx: rnd(-.04, .04) * dpr,
        hue: rnd(38, 48), bokeh
      };
    });
  }
  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    for (const s of specks) {
      const k = still ? .8 : .55 + .45 * Math.sin(t / 1000 * s.tw + s.ph);
      if (!still) {
        s.y += s.vy; s.x += s.vx;
        if (s.y < -20) { s.y = h + 20; s.x = Math.random() * w; }
      }
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * (s.bokeh ? 1 : 3));
      g.addColorStop(0, `hsla(${s.hue},95%,${s.bokeh ? 70 : 82}%,${s.a * k})`);
      g.addColorStop(1, `hsla(${s.hue},90%,55%,0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r * (s.bokeh ? 1 : 3), 0, 6.283); ctx.fill();
      if (!s.bokeh && s.r > 1.3 * dpr && k > .92) { // sparkle cross on the brightest flecks
        ctx.strokeStyle = `rgba(255,244,210,${(k - .92) * 8 * s.a})`; ctx.lineWidth = .6 * dpr;
        ctx.beginPath(); ctx.moveTo(s.x - s.r * 5, s.y); ctx.lineTo(s.x + s.r * 5, s.y);
        ctx.moveTo(s.x, s.y - s.r * 5); ctx.lineTo(s.x, s.y + s.r * 5); ctx.stroke();
      }
    }
    running = !still && !document.hidden;
    if (running) requestAnimationFrame(draw);
  }
  make(); requestAnimationFrame(draw);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(make, 150); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !still && !running) { running = true; requestAnimationFrame(draw); } });
})();
