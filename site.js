// Design preview behaviour only. No form data leaves the browser.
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
});
// one open section at a time in the phone menu
document.querySelectorAll('.mm details').forEach(d => d.addEventListener('toggle', () => {
  if (d.open) document.querySelectorAll('.mm details[open]').forEach(o => { if (o !== d) o.open = false; });
}));

document.querySelectorAll('.fm').forEach(form => {
  form.noValidate = true;
  form.addEventListener('submit', e => {
    e.preventDefault();
    form.querySelectorAll('.err, .msg').forEach(x => x.remove());
    let first;
    form.querySelectorAll('input, textarea').forEach(i => {
      const label = i.closest('div').querySelector('label').textContent;
      const optional = /optional/i.test(label) || i.type === 'file' || i.type === 'tel';
      let text = '';
      if (!optional && !i.value.trim()) text = 'Please fill this in.';
      else if (i.type === 'email' && !i.checkValidity()) text = 'Enter an email address like name@company.com.';
      i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby');
      if (!text) return;
      const p = document.createElement('div');
      p.className = 'err'; p.id = i.id + '-err'; p.textContent = text;
      i.after(p); i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', p.id);
      first = first || i;
    });
    if (first) { first.focus(); return; }
    const m = document.createElement('p');
    m.className = 'msg'; m.setAttribute('role', 'status');
    m.textContent = 'This is a design preview, so nothing was sent. On the live site, the message goes to the PTS team and a confirmation appears here.';
    form.append(m); m.scrollIntoView({ block: 'nearest' });
  });
});

// sample items that have no file or page behind them yet
let timer;
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-sample]');
  if (!a) return;
  e.preventDefault();
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = 'Sample item. The real content will be added on the live site.';
  document.body.append(t); clearTimeout(timer); timer = setTimeout(() => t.remove(), 4000);
});
