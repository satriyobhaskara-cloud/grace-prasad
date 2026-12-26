// Auckland time on the sign-in page.
(() => {
  const f = new Intl.DateTimeFormat('en-NZ', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Pacific/Auckland' });
  const tick = () => { document.getElementById('time').textContent = f.format(new Date()).toUpperCase(); };
  tick(); setInterval(tick, 5000);
  document.getElementById('clock').hidden = false;
})();
