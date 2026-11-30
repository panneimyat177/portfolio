// ====== Loader ======
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('loader').classList.add('hide'), 900);
});

// ====== Year ======
document.getElementById('year').textContent = new Date().getFullYear();

// ====== Theme toggle (remembers choice) ======
const themeBtn = document.getElementById('themeToggle');
const root = document.documentElement;
const savedTheme = localStorage.getItem('theme');
if (savedTheme) setTheme(savedTheme);
themeBtn.addEventListener('click', () => {
  setTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
});
function setTheme(t) {
  root.dataset.theme = t;
  localStorage.setItem('theme', t);
  themeBtn.innerHTML = t === 'light' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
}

// ====== Mobile menu ======
const navLinks = document.getElementById('navLinks');
document.getElementById('menuBtn').addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

// ====== Typing effect ======
const words = ['Web Developer', 'UI Designer', 'Creative Thinker', 'Problem Solver'];
const typingEl = document.getElementById('typing');
let w = 0, c = 0, deleting = false;
(function type() {
  const word = words[w];
  typingEl.textContent = word.substring(0, c);
  if (!deleting && c < word.length) { c++; setTimeout(type, 110); }
  else if (!deleting) { deleting = true; setTimeout(type, 1400); }
  else if (c > 0) { c--; setTimeout(type, 55); }
  else { deleting = false; w = (w + 1) % words.length; setTimeout(type, 300); }
})();

// ====== Scroll: progress bar, navbar, back-to-top, active link ======
const progress = document.getElementById('progressBar');
const toTop = document.getElementById('toTop');
const navWrap = document.querySelector('.nav-wrap');
const sections = document.querySelectorAll('main section');
const links = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  const h = document.documentElement;
  progress.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
  toTop.classList.toggle('show', h.scrollTop > 500);
  navWrap.classList.toggle('scrolled', h.scrollTop > 40);

  let current = 'home';
  sections.forEach(s => { if (h.scrollTop >= s.offsetTop - 200) current = s.id; });
  links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
});
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ====== Reveal on scroll + skill bars + counters ======
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll?.('.fill').forEach(f => f.style.width = f.dataset.width + '%');
    e.target.querySelectorAll?.('.count').forEach(runCounter);
    io.unobserve(e.target);
  });
}, { threshold: 0.15 });
function observeAll() {
  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((el, i) => {
    if (!el.dataset.obs) { el.dataset.obs = 1; el.style.transitionDelay = (i % 4) * 0.08 + 's'; io.observe(el); }
  });
}
observeAll();

function runCounter(el) {
  const target = +el.dataset.target;
  let n = 0;
  const step = Math.max(1, Math.ceil(target / 60));
  const t = setInterval(() => {
    n += step;
    if (n >= target) { n = target; clearInterval(t); }
    el.textContent = n;
  }, 25);
}

// ====== 3D tilt on glass cards ======
function initTilt() {
  document.querySelectorAll('.tilt').forEach(card => {
    if (card.dataset.tilt) return;
    card.dataset.tilt = 1;
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}
initTilt();

// ====== Cursor glow ======
const glow = document.getElementById('cursorGlow');
window.addEventListener('mousemove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });
if ('ontouchstart' in window) glow.style.display = 'none';

// ====== Projects: load live from GitHub ======
const grid = document.getElementById('projectsGrid');
const USER = 'panneimyat177';
const fallback = [
  { name: 'portfolio-website', description: 'My personal glassmorphism portfolio built with HTML, CSS and JavaScript.', language: 'JavaScript', html_url: `https://github.com/${USER}`, homepage: '' },
  { name: 'landing-page', description: 'A responsive landing page with smooth animations.', language: 'CSS', html_url: `https://github.com/${USER}`, homepage: '' },
  { name: 'todo-app', description: 'A simple to-do app using vanilla JavaScript and local storage.', language: 'JavaScript', html_url: `https://github.com/${USER}`, homepage: '' }
];
const icons = ['fa-laptop-code', 'fa-palette', 'fa-wand-magic-sparkles', 'fa-rocket', 'fa-gem', 'fa-cube'];

function renderProjects(repos) {
  grid.innerHTML = repos.map((r, i) => `
    <article class="glass card project reveal tilt">
      <div class="p-icon"><i class="fa-solid ${icons[i % icons.length]}"></i></div>
      <h4>${(r.name || '').replace(/[-_]/g, ' ')}</h4>
      <p>${r.description || 'A project I built while learning and growing as a developer.'}</p>
      <div class="tags">
        ${r.language ? `<span>${r.language}</span>` : ''}
        ${r.stargazers_count ? `<span>★ ${r.stargazers_count}</span>` : ''}
      </div>
      <div class="p-links">
        <a href="${r.html_url}" target="_blank" rel="noopener"><i class="fa-brands fa-github"></i> Code</a>
        ${r.homepage ? `<a href="${r.homepage}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> Live</a>` : ''}
      </div>
    </article>`).join('');
  observeAll();
  initTilt();
}

fetch(`https://api.github.com/users/${USER}/repos?sort=updated&per_page=6`)
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(repos => {
    const list = repos.filter(r => !r.fork);
    renderProjects(list.length ? list : fallback);
  })
  .catch(() => renderProjects(fallback));

// ====== Contact form (demo) ======
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const note = document.getElementById('formNote');
  note.textContent = '✨ Thank you! Your message is ready — connect a form service (e.g. Formspree) to receive it.';
  e.target.reset();
});
