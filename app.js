// ----- Tab switching -----
const tabs = document.querySelector('.tabs');
const tabButtons = document.querySelectorAll('.tab');
const forms = document.querySelectorAll('.form');
const statusEl = document.querySelector('[data-status]');

function switchTo(target) {
  tabButtons.forEach(b => {
    const active = b.dataset.target === target;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });
  forms.forEach(f => f.classList.toggle('is-active', f.id === target));
  tabs.dataset.pos = target;
  statusEl.textContent = '';
  statusEl.className = 'status';
}

tabButtons.forEach(b => b.addEventListener('click', () => switchTo(b.dataset.target)));

// ----- Show / hide password -----
document.querySelectorAll('[data-toggle-password]').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = btn.parentElement.querySelector('input');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
});

// ----- Validation helpers -----
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setError(input, message) {
  const error = input.closest('.field')?.querySelector('[data-error]');
  if (error) error.textContent = message || '';
  input.classList.toggle('invalid', Boolean(message));
}

function validateField(input) {
  const { name, value } = input;
  let msg = '';

  if (input.required && !value.trim()) {
    msg = 'This field is required.';
  } else if (name === 'email' && value && !emailRe.test(value)) {
    msg = 'Enter a valid email address.';
  } else if (name === 'password' && value && value.length < 8) {
    msg = 'Password must be at least 8 characters.';
  }

  setError(input, msg);
  return !msg;
}

// Live validation on blur
document.querySelectorAll('input').forEach(input => {
  if (input.type === 'checkbox') return;
  input.addEventListener('blur', () => validateField(input));
  input.addEventListener('input', () => {
    if (input.classList.contains('invalid')) validateField(input);
  });
});

// ----- Password strength meter (signup) -----
const signupPwd = document.querySelector('#signup input[name="password"]');
const meter = document.querySelector('[data-meter]');

function strength(pwd) {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
  if (/\d/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score; // 0..4
}

if (signupPwd && meter) {
  const colors = ['#dc2626', '#f59e0b', '#eab308', '#16a34a'];
  signupPwd.addEventListener('input', () => {
    const s = strength(signupPwd.value);
    meter.style.width = (s / 4) * 100 + '%';
    meter.style.background = colors[Math.max(0, s - 1)] || colors[0];
  });
}

// ----- Submit handling -----
function handleSubmit(form, label) {
  form.addEventListener('submit', e => {
    e.preventDefault();

    const inputs = [...form.querySelectorAll('input')].filter(i => i.type !== 'checkbox');
    let valid = inputs.map(validateField).every(Boolean);

    // Required checkboxes (e.g. terms)
    form.querySelectorAll('input[type="checkbox"][required]').forEach(cb => {
      if (!cb.checked) valid = false;
    });

    if (!valid) {
      statusEl.textContent = 'Please fix the errors above.';
      statusEl.className = 'status err';
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    const btn = form.querySelector('.btn');
    const original = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Please wait…';

    // Simulated async request — replace with a real fetch() to your API.
    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = original;
      statusEl.textContent = `${label} successful for ${data.email}.`;
      statusEl.className = 'status ok';
      console.log(`${label} payload:`, data);

      // Example of a real call:
      // const res = await fetch('/api/login', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(data)
      // });
    }, 900);
  });
}

handleSubmit(document.getElementById('login'), 'Sign in');
handleSubmit(document.getElementById('signup'), 'Sign up');
