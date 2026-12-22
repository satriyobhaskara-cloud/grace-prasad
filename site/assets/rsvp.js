// RSVP form: sends to /api/rsvp (Cloudflare Pages Function → Google Sheet).
(() => {
  const form = document.getElementById('rsvp');
  const status = document.getElementById('status');
  const yesPart = document.getElementById('yes-part');
  const send = document.getElementById('send');
  const KEY = 'grace70-rsvp';

  const showYes = () => {
    // Family count etc. show from the start; hidden only once someone declines.
    yesPart.hidden = form.elements.attending.value === 'no';
  };
  form.addEventListener('change', e => { if (e.target.name === 'attending') showYes(); });

  // Keep a half-filled form if the page is reloaded
  try {
    const saved = JSON.parse(localStorage.getItem(KEY + '-draft') || 'null');
    if (saved) for (const [k, v] of Object.entries(saved)) {
      const el = form.elements[k];
      if (!el || k === 'website') continue;
      if (el instanceof RadioNodeList) {
        for (const r of el) r.checked = Array.isArray(v) ? v.includes(r.value) : r.value === v;
      } else if (el.type === 'checkbox') el.checked = !!v; else el.value = v;
    }
    showYes();
  } catch {}

  const data = () => {
    const f = new FormData(form);
    return {
      name: (f.get('name') || '').trim(), phone: (f.get('phone') || '').trim(), email: (f.get('email') || '').trim(),
      attending: f.get('attending') || '', count: f.get('count') || '1',
      guests: (f.get('guests') || '').trim(), diet: f.getAll('diet'), allergies: (f.get('allergies') || '').trim(),
      message: (f.get('message') || '').trim(), website: f.get('website') || ''
    };
  };
  form.addEventListener('input', () => { if (status.classList.contains('err')) { status.textContent = ''; status.className = 'status'; } try { localStorage.setItem(KEY + '-draft', JSON.stringify(data())); } catch {} });

  const fail = (msg, el) => {
    status.textContent = msg; status.className = 'status err';
    if (el) el.focus();
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = data();
    if (!d.name) return fail('Please enter your name.', form.elements.name);
    if (!d.phone && !d.email) return fail('Please add a mobile number or an email.', form.elements.phone);
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return fail('Please check your email address.', form.elements.email);
    if (!d.attending) return fail('Please choose whether you can come.', form.querySelector('[name=attending]'));
    if (d.attending === 'no') { d.count = '0'; d.guests = ''; d.diet = []; d.allergies = ''; }

    send.disabled = true; status.className = 'status'; status.textContent = 'Sending…';
    try {
      const r = await fetch('/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || 'failed');
      try { localStorage.removeItem(KEY + '-draft'); localStorage.setItem(KEY, JSON.stringify({ name: d.name, attending: d.attending, at: Date.now() })); } catch {}
      done(d);
    } catch (err) {
      fail('Sorry, that did not send. Please check your connection and try again.');
      send.disabled = false;
    }
  });

  function done(d) {
    const first = d.name.split(/\s+/)[0];
    document.getElementById('thanks-text').textContent = d.attending === 'yes'
      ? `Thank you, ${first}! We can't wait to celebrate with you on Sunday 7 February. Remember: glitz & glam!`
      : `Thank you, ${first}. We'll miss you, and we'll pass your love on to Grace.`;
    document.getElementById('rsvp-card').hidden = true;
    const t = document.getElementById('thanks'); t.hidden = false; t.focus();
    document.dispatchEvent(new Event('rsvp:sent'));
    scrollTo({ top: 0, behavior: 'smooth' });
  }
})();
