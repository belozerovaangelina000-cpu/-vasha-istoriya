(() => {
  const form = document.querySelector('#story-form');
  if (!form) return;
  const steps = [...form.querySelectorAll('.form-step')];
  const prev = document.querySelector('#prev-btn');
  const next = document.querySelector('#next-btn');
  const submit = document.querySelector('#submit-btn');
  const counter = document.querySelector('#step-counter');
  const progress = document.querySelector('#progress-fill');
  const error = document.querySelector('#form-error');
  const success = document.querySelector('#form-success');
  const storageKey = 'vasha-istoriya-draft-v1';
  let current = 0;
  let sending = false;
  const fields = [...form.querySelectorAll('input[name], textarea[name], select[name]')];
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    fields.forEach(field => {
      if (!(field.name in saved)) return;
      if (field.type === 'checkbox') field.checked = Boolean(saved[field.name]);
      else field.value = saved[field.name];
    });
  } catch (_) { /* Ignore damaged or unavailable local drafts. */ }
  function save() {
    const data = {};
    fields.forEach(field => data[field.name] = field.type === 'checkbox' ? field.checked : field.value);
    try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch (_) {}
  }
  fields.forEach(field => {
    field.addEventListener('input', save);
    field.addEventListener('change', save);
  });
  function showStep(index) {
    current = Math.max(0, Math.min(steps.length - 1, index));
    steps.forEach((step, i) => step.classList.toggle('active', i === current));
    counter.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(steps.length).padStart(2, '0');
    progress.style.width = ((current + 1) / steps.length * 100) + '%';
    prev.disabled = current === 0;
    next.hidden = current === steps.length - 1;
    submit.hidden = current !== steps.length - 1;
    error.textContent = '';
  }
  function validateStep() {
    const required = [...steps[current].querySelectorAll('[required]')];
    for (const field of required) {
      if (field.type === 'checkbox' ? !field.checked : !field.value.trim()) {
        field.focus();
        error.textContent = field.type === 'checkbox' ? 'Пожалуйста, подтвердите согласие.' : 'Пожалуйста, заполните обязательное поле.';
        return false;
      }
    }
    return true;
  }
  prev.addEventListener('click', () => showStep(current - 1));
  next.addEventListener('click', () => { if (validateStep()) { save(); showStep(current + 1); } });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (sending || !validateStep()) return;
    sending = true;
    save();
    success.hidden = false;
    [...form.querySelectorAll('.form-step,.form-actions,.form-error,.form-top,.progress-track')].forEach(el => el.hidden = true);
  });
  document.querySelector('#download-btn').addEventListener('click', () => {
    const data = {};
    fields.forEach(field => data[field.name] = field.type === 'checkbox' ? field.checked : field.value);
    const lines = ['АНКЕТА «ВАША ИСТОРИЯ»', '', ...Object.entries(data).map(([key, value]) => key + ': ' + (value || '—'))];
    const blob = new Blob([lines.join('\n')], {type:'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'vasha-istoriya-anketa.txt';
    document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  });
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.desktop-nav');
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? '×' : '☰';
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open'); menu.setAttribute('aria-expanded','false'); menu.textContent = '☰';
  }));
  showStep(0);
})();