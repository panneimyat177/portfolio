// ====== Year ======
document.getElementById('year').textContent = new Date().getFullYear();

// ====== Theme (remembers choice, respects system preference) ======
const root = document.documentElement;
const themeBtn = document.getElementById('themeToggle');
function setTheme(t, save = true) {
  root.dataset.theme = t;
  if (save) { try { localStorage.setItem('theme', t); } catch (e) {} }
  themeBtn.innerHTML = t === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
}
let saved = null;
try { saved = localStorage.getItem('theme'); } catch (e) {}
setTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), false);
themeBtn.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

// ====== Mobile menu ======
const navLinks = document.getElementById('navLinks');
const menuBtn = document.getElementById('menuBtn');
menuBtn.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false);
}));

// ====== Typing effect ======
const words = ['Frontend Developer', 'Data Analytics Enthusiast', 'Computer Science Student'];
const typingEl = document.getElementById('typing');
let w = 0, c = 0, del = false;
(function type() {
  const word = words[w];
  typingEl.textContent = word.slice(0, c);
  if (!del && c < word.length) { c++; setTimeout(type, 85); }
  else if (!del) { del = true; setTimeout(type, 1600); }
  else if (c > 0) { c--; setTimeout(type, 40); }
  else { del = false; w = (w + 1) % words.length; setTimeout(type, 300); }
})();

// ====== Scroll: progress, navbar, to-top, active link ======
const progress = document.getElementById('progress');
const toTop = document.getElementById('toTop');
const navWrap = document.getElementById('navWrap');
const sections = [...document.querySelectorAll('main section')];
const links = document.querySelectorAll('.nav-links a');
function onScroll() {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  progress.style.width = (max > 0 ? h.scrollTop / max * 100 : 0) + '%';
  toTop.classList.toggle('show', h.scrollTop > 500);
  navWrap.classList.toggle('scrolled', h.scrollTop > 30);
  let current = 'home';
  sections.forEach(s => { if (h.scrollTop >= s.offsetTop - 220) current = s.id; });
  links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ====== Reveal on scroll ======
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
function observeAll() {
  document.querySelectorAll('.reveal:not([data-obs])').forEach((el, i) => {
    el.dataset.obs = 1;
    el.style.transitionDelay = (i % 3) * 0.08 + 's';
    io.observe(el);
  });
}
observeAll();

// ====== Projects: live from GitHub ======
const grid = document.getElementById('projectsGrid');
const USER = 'panneimyat177';
const fallback = [
  { name: 'portfolio-website', description: 'My personal portfolio built with HTML, CSS and JavaScript.', language: 'JavaScript', html_url: `https://github.com/${USER}` },
  { name: 'landing-page', description: 'A responsive landing page with smooth animations.', language: 'CSS', html_url: `https://github.com/${USER}` },
  { name: 'data-dashboard', description: 'A small dashboard that turns raw data into clear charts.', language: 'JavaScript', html_url: `https://github.com/${USER}` }
];
const icons = ['fa-laptop-code', 'fa-chart-column', 'fa-palette', 'fa-rocket', 'fa-database', 'fa-cube'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

function renderProjects(repos) {
  grid.innerHTML = repos.map((r, i) => `
    <article class="project reveal">
      <div class="p-top">
        <div class="p-icon"><i class="fa-solid ${icons[i % icons.length]}"></i></div>
        <span class="p-num">${String(i + 1).padStart(2, '0')}</span>
      </div>
      <h3>${esc((r.name || '').replace(/[-_]/g, ' '))}</h3>
      <p>${esc(r.description || 'A project I built while learning and growing as a developer.')}</p>
      <div class="tags">
        ${r.language ? `<span>${esc(r.language)}</span>` : ''}
        ${r.stargazers_count ? `<span>★ ${r.stargazers_count}</span>` : ''}
      </div>
      <div class="p-links">
        <a href="${esc(r.html_url)}" target="_blank" rel="noopener"><i class="fa-brands fa-github"></i> Code</a>
        ${r.homepage ? `<a href="${esc(r.homepage)}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> Live</a>` : ''}
      </div>
    </article>`).join('');
  observeAll();
}
fetch(`https://api.github.com/users/${USER}/repos?sort=updated&per_page=6`)
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(repos => { const l = repos.filter(r => !r.fork); renderProjects(l.length ? l : fallback); })
  .catch(() => renderProjects(fallback));

// ====== Contact form: opens the visitor's email app (works without a backend) ======
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const n = document.getElementById('name').value.trim();
  const em = document.getElementById('email').value.trim();
  const m = document.getElementById('message').value.trim();
  const subject = encodeURIComponent(`Portfolio message from ${n}`);
  const body = encodeURIComponent(`${m}\n\n— ${n} (${em})`);
  window.location.href = `mailto:panneimyat177@gmail.com?subject=${subject}&body=${body}`;
  document.getElementById('formNote').textContent = 'Opening your email app… thank you for reaching out!';
  e.target.reset();
});
