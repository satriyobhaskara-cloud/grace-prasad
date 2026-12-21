// Share Moments: uploads photos/videos to /api/moments (→ Google Drive folder).
// Big photos are resized in the browser first so uploads are quick on mobile data.
(() => {
  const $ = id => document.getElementById(id);
  const picker = $('files'), queue = $('queue'), status = $('status'), meter = $('meter'), retry = $('retry'), zone = $('drop'), guest = $('guest');
  const MAX = 30 * 1024 * 1024;
  let sending = false, batch = [];
  try { guest.value = localStorage.getItem('grace70-guest') || (JSON.parse(localStorage.getItem('grace70-rsvp') || '{}').name || ''); } catch {}
  guest.addEventListener('input', () => { try { localStorage.setItem('grace70-guest', guest.value.trim()); } catch {} });

  const words = { size: 'Too big (max 30 MB)', type: 'Not a photo or video', error: 'Failed', offline: 'No connection', busy: 'Busy, try again' };

  async function shrink(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 2.5e6 || !window.createImageBitmap) return file;
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .88));
      return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
    } catch { return file; }
  }

  function b64(blob) {
    return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
  }

  async function send(file, progress) {
    if (file.type && !/^(image|video)\//.test(file.type)) return 'type';
    if (!navigator.onLine) return 'offline';
    file = await shrink(file);
    if (!file.size || file.size > MAX) return 'size';
    const body = await b64(file);
    return new Promise(resolve => {
      const x = new XMLHttpRequest();
      x.open('POST', '/api/moments'); x.timeout = 300000;
      x.setRequestHeader('Content-Type', 'text/plain');
      x.setRequestHeader('X-File-Name', encodeURIComponent(file.name || 'moment'));
      x.setRequestHeader('X-File-Type', file.type || 'application/octet-stream');
      x.setRequestHeader('X-Guest', encodeURIComponent(guest.value.trim().slice(0, 80)));
      x.upload.onprogress = e => e.lengthComputable && progress(e.loaded / e.total);
      x.onerror = x.onabort = x.ontimeout = () => resolve('error');
      x.onload = () => { try { const s = JSON.parse(x.responseText).status; resolve(x.status === 200 && s === 'saved' ? 'saved' : (s in words ? s : 'error')); } catch { resolve('error'); } };
      x.send(body);
    });
  }

  function choose(list) {
    const files = Array.from(list);
    if (sending || !files.length) return;
    if (files.length > 10) { status.textContent = 'Please choose up to 10 files at a time.'; return; }
    queue.replaceChildren();
    batch = files.map(file => {
      const li = document.createElement('li'), name = document.createElement('span'), state = document.createElement('b');
      name.textContent = file.name; state.textContent = 'Waiting';
      li.append(name, state); queue.append(li);
      return { file, state, result: 'waiting', again: true };
    });
    run();
  }

  async function run() {
    const todo = batch.filter(i => i.again);
    if (sending || !todo.length) return;
    sending = true; picker.disabled = true; retry.hidden = true; meter.hidden = false; meter.value = 0;
    $('pick-label').textContent = 'Uploading…';
    for (const [i, item] of todo.entries()) {
      status.className = 'status';
      status.textContent = `Uploading ${i + 1} of ${todo.length}. Please keep this page open.`;
      item.state.className = ''; item.state.textContent = 'Preparing…';
      try {
        item.result = await send(item.file, f => { meter.value = 100 * (i + f * .95) / todo.length; item.state.textContent = f >= 1 ? 'Saving…' : Math.round(f * 100) + '%'; });
      } catch { item.result = 'error'; }
      item.again = ['error', 'offline', 'busy'].includes(item.result);
      item.state.textContent = item.result === 'saved' ? '✓ Shared' : words[item.result] || words.error;
      item.state.className = item.result === 'saved' ? 'ok' : 'bad';
    }
    const ok = batch.filter(i => i.result === 'saved').length, again = batch.filter(i => i.again).length;
    meter.hidden = true; retry.hidden = !again; retry.textContent = `Try again (${again})`;
    status.textContent = ok === batch.length ? 'Thank you! Your moments are on the wall.' : `${ok} of ${batch.length} shared.` + (again ? ' Tap “Try again” for the rest.' : '');
    status.className = ok === batch.length ? 'status' : 'status err';
    $('pick-label').textContent = 'Add more';
    picker.disabled = false; sending = false;
  }

  picker.addEventListener('change', () => { const f = Array.from(picker.files); picker.value = ''; choose(f); });
  retry.addEventListener('click', run);
  for (const t of ['dragenter', 'dragover', 'dragleave', 'drop']) zone.addEventListener(t, e => {
    e.preventDefault();
    zone.classList.toggle('drag', t === 'dragenter' || t === 'dragover');
    if (t === 'drop') choose(e.dataTransfer.files);
  });
})();
