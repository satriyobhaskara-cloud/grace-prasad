// Small touches: gentle reveal on scroll, and a gold confetti burst after an RSVP.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  // Reveal cards and tiles as they scroll into view (content is visible without JS).
  const els = document.querySelectorAll('.card, .tile, .timeline li, .wall li, .facts > div');
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    els.forEach((el, i) => { el.classList.add('reveal'); el.style.setProperty('--d', (i % 6) * 60 + 'ms'); io.observe(el); });
  }

  // Gold confetti, used when an RSVP is sent.
  function celebrate() {
    if (still) return;
    const c = document.createElement('canvas'), x = c.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
    c.className = 'confetti'; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
    const W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr;
    const cols = ['#fbe7a8', '#e3bf72', '#a87a2c', '#c98d86', '#ffffff'];
    const bits = Array.from({ length: 140 }, () => ({
      x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, r: (2 + Math.random() * 4) * dpr,
      vx: (Math.random() - .5) * 14 * dpr, vy: (-6 - Math.random() * 10) * dpr, a: Math.random() * 6, va: (Math.random() - .5) * .3,
      c: cols[(Math.random() * cols.length) | 0], s: Math.random() < .35
    }));
    let t = 0;
    (function frame() {
      x.clearRect(0, 0, W, H); t++;
      bits.forEach(b => {
        b.vy += .28 * dpr; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.a += b.va;
        x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.globalAlpha = Math.max(0, 1 - t / 170); x.fillStyle = b.c;
        if (b.s) { x.beginPath(); x.arc(0, 0, b.r * .7, 0, 7); x.fill(); } else x.fillRect(-b.r, -b.r / 2.5, b.r * 2, b.r / 1.25);
        x.restore();
      });
      if (t < 170) requestAnimationFrame(frame); else c.remove();
    })();
  }
  document.addEventListener('rsvp:sent', celebrate);
})();
