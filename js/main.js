// Sample data only. The readiness scoring method is not final.
(() => {
  const ROLES = [
    { name: 'Full Stack Developer', skills: [
      ['HTML and CSS', 85, 70], ['JavaScript', 70, 80], ['React', 60, 70],
      ['REST APIs', 25, 75], ['Databases', 45, 65], ['Testing', 15, 55] ] },
    { name: 'Data Analyst', skills: [
      ['Excel', 80, 70], ['SQL', 45, 85], ['Python', 55, 65],
      ['Statistics', 35, 70], ['Dashboards', 50, 60], ['Storytelling', 40, 55] ] },
    { name: 'ML Engineer', skills: [
      ['Python', 70, 85], ['Maths for ML', 40, 75], ['Pandas', 60, 65],
      ['Model training', 35, 75], ['Evaluation', 20, 65], ['Deployment', 10, 50] ] }
  ];
  const GAP_THRESHOLD = 25; // illustrative: a gap is when the role expects 25+ points more

  const BATCH = [
    ['Aarav Sharma', 'Full Stack', 'REST APIs', 68],
    ['Diya Kapoor', 'Data Analyst', 'SQL window functions', 54],
    ['Rohan Mehta', 'ML Engineer', 'Model evaluation', 41],
    ['Sana Patel', 'Full Stack', 'Testing', 73]
  ];

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  // Mirror
  const rolesEl = $('roles');
  const rowsEl = $('mirror-rows');
  const buttons = ROLES.map((r, i) => {
    const b = el('button', null, r.name);
    b.type = 'button';
    b.id = `role-${i}`;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => show(i));
    rolesEl.append(b);
    return b;
  });

  const rows = ROLES[0].skills.map(() => {
    const row = el('div', 'mirror__row');
    const have = el('div', 'mirror__track mirror__track--have'); have.append(el('i'));
    const skill = el('div', 'mirror__skill'); skill.append(el('span'), el('small'));
    const need = el('div', 'mirror__track mirror__track--need'); need.append(el('i'));
    row.append(have, skill, need);
    rowsEl.append(row);
    return row;
  });

  function show(i) {
    const role = ROLES[i];
    let gaps = 0;
    role.skills.forEach(([name, has, needs], j) => {
      const row = rows[j];
      const gap = needs - has >= GAP_THRESHOLD;
      if (gap) gaps++;
      row.classList.toggle('is-gap', gap);
      row.querySelector('.mirror__skill span').textContent = name;
      row.querySelector('.mirror__skill small').textContent = gap ? 'gap' : '';
      row.querySelector('.mirror__track--have i').style.width = `${has}%`;
      row.querySelector('.mirror__track--need i').style.width = `${needs}%`;
      row.setAttribute('aria-label', `${name}: you ${has} of 100, role expects ${needs}${gap ? ', gap' : ''}`);
    });
    $('role-name').textContent = role.name;
    $('gap-count').textContent = `${gaps} ${gaps === 1 ? 'gap' : 'gaps'}`;
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
  }
  requestAnimationFrame(() => requestAnimationFrame(() => show(0)));

  // Batch table
  const tbody = $('batch-rows');
  BATCH.forEach(([name, role, gap, score]) => {
    const tr = el('tr');
    tr.append(el('td', null, name), el('td', null, role), el('td', 'hide-sm', gap));
    const td = el('td', 'num');
    const meter = el('span', 'meter'); const fill = el('i'); fill.style.width = `${score}%`; meter.append(fill);
    td.append(meter, document.createTextNode(String(score)));
    tr.append(td);
    tbody.append(tr);
  });
})();
