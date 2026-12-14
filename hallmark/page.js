// The one reveal: sections settle in once as they arrive.
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

// Roadmap: count done topics, move the bar and the level.
const topics = document.querySelector('[data-topics]');
if (topics) {
  const total = topics.querySelectorAll('.topic').length;
  const doneEl = document.querySelector('[data-done]');
  const bar = document.querySelector('[data-bar]');
  const level = document.querySelector('[data-level]');
  const sync = () => {
    const done = topics.querySelectorAll('input[value="done"]:checked').length;
    doneEl.textContent = done;
    bar.style.setProperty('--w', (done / total).toFixed(3));
    level.textContent = 1 + Math.floor(done / 2);
  };
  topics.addEventListener('change', sync);
  sync();
}

// Enquiry: validates, and says plainly that nothing is sent until it is wired.
document.querySelectorAll('form[data-endpoint]').forEach((form) => {
  const help = form.querySelector('[aria-live]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = [...form.querySelectorAll('input[required]')];
    fields.forEach((f) => f.toggleAttribute('aria-invalid', !f.checkValidity()));
    const bad = fields.find((f) => !f.checkValidity());
    if (bad) {
      bad.setAttribute('aria-describedby', help.id);
      help.textContent = bad.type === 'email' ? 'That email looks incomplete. Write it as name@college.edu.' : 'Add your college name so we know who to reply to.';
      bad.focus();
      return;
    }
    if (!form.dataset.endpoint) { help.textContent = 'Nothing was sent: this form is not connected yet.'; return; }
    const btn = form.querySelector('button[type="submit"]');
    btn.setAttribute('aria-busy', 'true');
    fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form) })
      .then((r) => { help.textContent = r.ok ? 'Thanks. We will write to ' + form.email.value.trim() + '.' : 'That did not go through. Try again in a minute.'; })
      .catch(() => { help.textContent = 'That did not go through. Try again in a minute.'; })
      .finally(() => btn.removeAttribute('aria-busy'));
  });
});
