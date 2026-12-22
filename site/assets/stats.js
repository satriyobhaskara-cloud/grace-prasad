// Live RSVP total: fills every [data-stats] element, refreshes every 30s. Hidden until there is a number.
(() => {
  const els = document.querySelectorAll('[data-stats]');
  if (!els.length) return;
  const say = s => {
    const p = s.people, h = s.coming;
    return `<b>${p}</b> ${p === 1 ? 'person is' : 'people are'} coming so far` +
      (h ? ` <span>${h} ${h === 1 ? 'family has' : 'families have'} replied yes</span>` : '');
  };
  const load = () => fetch('/api/stats', { cache: 'no-store' }).then(r => r.json()).then(s => {
    if (!s.ok || !s.people) return;
    els.forEach(el => { el.innerHTML = say(s); el.hidden = false; });
  }).catch(() => {});
  load();
  setInterval(() => { if (!document.hidden) load(); }, 30000);
  document.addEventListener('rsvp:sent', () => setTimeout(load, 1500));
})();
