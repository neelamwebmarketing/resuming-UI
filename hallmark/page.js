// The one reveal: sections settle in once as they arrive.
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

// The story: four chapters drive one mirror. Sample states only; the scoring method is not final.
const stage = document.querySelector('.stage');
if (stage && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  document.querySelector('.story').classList.add('is-live');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => stage.querySelector(s);
  const states = [
    { score: 48, gap: ['gap', 'Not started'], project: ['No project yet', 'quiet', 'Add a GitHub link'], job: ['quiet', 'Apply on Resuming'], feedback: 'Nothing yet', next: 'Start REST APIs', lit: 'score' },
    { score: 55, gap: ['done', 'Done'], project: ['No project yet', 'quiet', 'Add a GitHub link'], job: ['quiet', 'Apply on Resuming'], feedback: 'Nothing yet', next: 'Build a project with an API', lit: 'gaps' },
    { score: 63, gap: ['done', 'Done'], project: ['github.com/example/drive-tracker', 'done', 'Reviewed'], job: ['quiet', 'Apply on Resuming'], feedback: 'Reviewer: add tests for the booking routes.', next: 'Apply to matched jobs', lit: 'project' },
    { score: 66, gap: ['done', 'Done'], project: ['github.com/example/drive-tracker', 'done', 'Reviewed'], job: ['now', 'Shortlisted'], feedback: 'Recruiter: strong project. Brush up SQL joins.', next: 'Finish SQL joins', lit: 'job' },
  ];
  const num = $('[data-score]'), bar = $('[data-scorebar]');
  const counter = { v: 48 };
  let current = -1;
  const setTag = (el, kind, text) => { el.className = 'tag tag--' + kind; el.textContent = text; };
  const show = (i) => {
    if (i === current) return;
    current = i;
    const s = states[i];
    stage.dataset.stage = i;
    if (reduce) { counter.v = s.score; num.textContent = s.score; }
    else gsap.to(counter, { v: s.score, duration: 0.6, ease: 'power3.out', overwrite: true, onUpdate: () => { num.textContent = Math.round(counter.v); } });
    bar.style.setProperty('--w', (s.score / 100).toFixed(2));
    setTag($('[data-gap-tag]'), s.gap[0], s.gap[1]);
    $('[data-project]').textContent = s.project[0];
    setTag($('[data-project-tag]'), s.project[1], s.project[2]);
    setTag($('[data-job-tag]'), s.job[0], s.job[1]);
    $('[data-feedback]').textContent = s.feedback;
    $('[data-next]').textContent = s.next;
    stage.querySelectorAll('[data-zone]').forEach((z) => z.classList.toggle('is-lit', z.dataset.zone === s.lit || (s.lit === 'job' && z.dataset.zone === 'feedback')));
    document.querySelectorAll('.chapter').forEach((c) => c.classList.toggle('is-active', Number(c.dataset.chapter) === i));
  };
  document.querySelectorAll('.chapter').forEach((c) => {
    ScrollTrigger.create({ trigger: c, start: 'top 55%', end: 'bottom 55%', onToggle: (self) => { if (self.isActive) show(Number(c.dataset.chapter)); } });
  });
  show(0);
}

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
