// Menus
const menu = document.querySelector('.bg');
document.addEventListener('click', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  document.querySelectorAll('.ni').forEach(n => n.classList.add('shut'));
});
document.querySelectorAll('.ni').forEach(n => {
  n.addEventListener('mouseenter', () => n.classList.remove('shut'));
  n.addEventListener('focusin', e => { if (!n.contains(e.relatedTarget)) n.classList.remove('shut'); });
  // On a touch screen wide enough for the full menu, the first tap opens it and the second follows the link.
  const a = n.querySelector(':scope > a');
  if (!n.querySelector('.dd, .mg')) return;
  let touch = false;
  a.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; });
  a.addEventListener('click', e => {
    if (!touch || n.classList.contains('open')) return;
    e.preventDefault();
    document.querySelectorAll('.ni.open').forEach(o => o.classList.remove('open'));
    n.classList.remove('shut'); n.classList.add('open');
  });
});
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('.ni')) document.querySelectorAll('.ni.open').forEach(o => o.classList.remove('open'));
});
document.querySelectorAll('.mm details').forEach(d => d.addEventListener('toggle', () => {
  if (d.open) document.querySelectorAll('.mm details[open]').forEach(o => { if (o !== d) o.open = false; });
}));

// Solution explorer: hover or keyboard focus selects a solution
document.querySelectorAll('.ex').forEach(ex => {
  const items = [...ex.querySelectorAll('li')], pics = [...ex.querySelectorAll('.st img')], go = ex.querySelector('.exb');
  const pick = n => {
    items.forEach((x, i) => x.classList.toggle('on', i === n));
    pics.forEach((x, i) => x.classList.toggle('on', i === n));
    const a = items[n].querySelector('a');
    go.href = a.getAttribute('href');
    go.setAttribute('aria-label', 'Explore solution: ' + a.querySelector('h3').textContent);
  };
  ex.classList.add('js');
  pics.forEach(p => { p.loading = 'eager'; });
  items.forEach((x, i) => ['mouseenter', 'focusin'].forEach(t => x.addEventListener(t, () => pick(i))));
  pick(0);
});

// Campaign source: kept for this tab only and added to form submissions
const query = new URLSearchParams(location.search);
const utm = [...query].filter(([k]) => k.startsWith('utm_'));
try {
  if (utm.length) sessionStorage.setItem('utm', JSON.stringify(utm));
} catch {}
const source = () => { try { return JSON.parse(sessionStorage.getItem('utm')) || utm; } catch { return utm; } };
if (source().length) document.querySelectorAll('a[href*="docs.google.com/forms"], a[href*="forms.gle"]').forEach(a => {
  const u = new URL(a.href); source().forEach(([k, v]) => u.searchParams.set(k, v)); a.href = u;
});

// Forms
document.querySelectorAll('.fm').forEach(form => {
  const type = form.querySelector('[name=type]');
  if (type && [...type.options].some(o => o.value === query.get('type'))) type.value = query.get('type');
  const say = (text, bad) => {
    const m = document.createElement('p');
    m.className = 'msg' + (bad ? ' bad' : ''); m.setAttribute('role', bad ? 'alert' : 'status'); m.textContent = text;
    form.append(m); m.scrollIntoView({ block: 'nearest' });
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    form.querySelectorAll('.err, .msg').forEach(x => x.remove());
    let first;
    form.querySelectorAll('input, textarea, select').forEach(i => {
      if (i.name === 'website') return;
      i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby');
      let text = '';
      if (i.required && !i.value.trim()) text = i.tagName === 'SELECT' ? 'Please choose one.' : i.type === 'file' ? 'Please attach your CV.' : 'Please fill this in.';
      else if (i.type === 'email' && !i.checkValidity()) text = 'Enter an email address like name@company.com.';
      else if (i.type === 'file' && i.files[0] && (i.files[0].size > 5242880 || !/\.(pdf|docx?)$/i.test(i.files[0].name))) text = 'Attach a PDF or Word file of up to 5 MB.';
      if (!text) return;
      const p = document.createElement('div');
      p.className = 'err'; p.id = i.id + '-err'; p.textContent = text;
      i.after(p); i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', p.id);
      first = first || i;
    });
    if (first) { first.focus(); return; }
    if (form.elements.website.value) return;
    if (!form.dataset.endpoint) { say('Staging site: the form works, but nothing was sent. Delivery will be connected before launch.'); return; }
    const button = form.querySelector('button'), data = new FormData(form);
    data.delete('website'); data.append('form', form.dataset.kind); data.append('page', location.pathname);
    source().forEach(([k, v]) => data.append(k, v));
    button.disabled = true;
    try {
      const r = await fetch(form.dataset.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      form.reset(); say(form.dataset.ok);
    } catch {
      say('We could not send this just now. Please try again, or email info@phitech.com.pk.', true);
    }
    button.disabled = false;
  });
});
