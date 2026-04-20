/* =============================================
   GBANDJA SOURCE — APP LOGIC ENRICHI
   ============================================= */

// ── SCROLL PROGRESS BAR ──
const progressBar = document.createElement('div');
progressBar.id = 'scroll-progress';
document.body.prepend(progressBar);

window.addEventListener('scroll', () => {
  const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
  progressBar.style.width = Math.min(pct, 100) + '%';
}, { passive: true });

// ── NAVBAR ──
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('solid', window.scrollY > 40);
}, { passive: true });

// ── HAMBURGER / DRAWER ──
const burger = document.getElementById('burger');
const drawer = document.getElementById('drawer');
burger.addEventListener('click', () => drawer.classList.toggle('open'));
function closeDrawer() { drawer.classList.remove('open'); }

// ── FLOATING BUBBLES CANVAS (Hero) ──
(function initBubbles() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'hero-canvas';
  hero.querySelector('.hero-media').appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let W, H, bubbles = [];

  function resize() {
    W = canvas.width  = hero.offsetWidth;
    H = canvas.height = hero.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  function makeBubble(randomY) {
    return {
      x:      Math.random() * W,
      y:      randomY ? Math.random() * H : H + Math.random() * 60,
      r:      1.2 + Math.random() * 5.5,
      vy:     0.25 + Math.random() * 0.7,
      vx:     (Math.random() - 0.5) * 0.35,
      alpha:  0.04 + Math.random() * 0.16,
      phase:  Math.random() * Math.PI * 2,
    };
  }

  for (let i = 0; i < 65; i++) bubbles.push(makeBubble(true));

  (function draw() {
    ctx.clearRect(0, 0, W, H);
    bubbles.forEach(b => {
      b.phase += 0.022;
      const a = b.alpha * (0.8 + 0.2 * Math.sin(b.phase));
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(110,240,195,${a})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      b.y -= b.vy;
      b.x += b.vx;
      if (b.y + b.r < 0 || b.x < -30 || b.x > W + 30)
        Object.assign(b, makeBubble(false));
    });
    requestAnimationFrame(draw);
  })();
})();

// ── SCROLL REVEAL ──
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    setTimeout(() => el.classList.add('visible'), parseInt(el.dataset.delay || 0));
    revealObs.unobserve(el);
  });
}, { threshold: 0.08, rootMargin: '0px 0px -44px 0px' });

document.querySelectorAll('[data-reveal]').forEach(el => revealObs.observe(el));

// ── STAGGER GRID CHILDREN (specs, process numbers) ──
document.querySelectorAll('.specs-list').forEach(grid => {
  Array.from(grid.children).forEach((child, i) => {
    if (!child.hasAttribute('data-reveal')) {
      child.setAttribute('data-reveal', '');
      child.setAttribute('data-delay', String(i * 90));
      revealObs.observe(child);
    }
  });
});

// ── ANIMATED COUNTER (eased) ──
function easeOutExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }

function runCounter(el, target) {
  const dur = 2200;
  const start = performance.now();
  const suffix = target >= 100 ? '+' : '';
  (function step(now) {
    const t = Math.min((now - start) / dur, 1);
    el.textContent = Math.floor(easeOutExpo(t) * target) + suffix;
    if (t < 1) requestAnimationFrame(step);
  })(start);
}

const counterObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.querySelectorAll('.count[data-to]').forEach(el => {
      const target = parseInt(el.dataset.to);
      delete el.dataset.to;
      runCounter(el, target);
    });
    counterObs.unobserve(e.target);
  });
}, { threshold: 0.5 });

const statsBar = document.querySelector('.hero-stats-bar');
if (statsBar) counterObs.observe(statsBar);

// ── SPECIES BAR FILL ──
const barObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.querySelectorAll('.sp-fill[data-w]').forEach(bar => {
      setTimeout(() => { bar.style.width = bar.dataset.w + '%'; }, 300);
    });
    barObs.unobserve(e.target);
  });
}, { threshold: 0.4 });

document.querySelectorAll('.sp-item').forEach(el => barObs.observe(el));

// ── TILT EFFECT on photos ──
document.querySelectorAll('.sp-photo, .bassin-photo').forEach(el => {
  el.addEventListener('mousemove', e => {
    const r  = el.getBoundingClientRect();
    const x  = ((e.clientX - r.left) / r.width  - 0.5) * 7;
    const y  = ((e.clientY - r.top)  / r.height - 0.5) * 7;
    el.style.transform    = `perspective(900px) rotateY(${x}deg) rotateX(${-y}deg) translateZ(8px)`;
    el.style.transition   = 'transform .1s linear, box-shadow .1s linear';
    el.style.boxShadow    = `${-x * 2}px ${y * 2}px 40px rgba(23,168,124,.18)`;
  });
  el.addEventListener('mouseleave', () => {
    el.style.transform  = '';
    el.style.boxShadow  = '';
    el.style.transition = 'transform .6s cubic-bezier(.25,.46,.45,.94), box-shadow .6s';
    setTimeout(() => { el.style.transition = ''; }, 600);
  });
});

// ── MAGNETIC BUTTONS ──
document.querySelectorAll('.btn-main, .btn-submit, .nav-cta').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const r = btn.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width  / 2) * 0.18;
    const y = (e.clientY - r.top  - r.height / 2) * 0.18;
    btn.style.transform = `translate(${x}px, ${y}px) scale(1.04)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
});

// ── GALLERY LIGHTBOX ──
const images = Array.from(document.querySelectorAll('.gm-item img'));
let current = 0;

function lbOpen(idx) {
  current = idx;
  renderLb();
  document.getElementById('lb').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function lbClose() {
  document.getElementById('lb').classList.remove('open');
  document.body.style.overflow = '';
}
function lbNav(dir) {
  current = (current + dir + images.length) % images.length;
  renderLb();
}
function renderLb() {
  const img   = images[current];
  const lbImg = document.getElementById('lbImg');
  lbImg.style.opacity = '0';
  lbImg.innerHTML = `<img src="${img.src.replace(/w=\d+/, 'w=1400')}" alt="${img.alt}" />`;
  requestAnimationFrame(() => {
    lbImg.style.transition = 'opacity .3s';
    lbImg.style.opacity = '1';
  });
}

document.querySelectorAll('.gm-item').forEach((item, i) => {
  item.addEventListener('click', () => lbOpen(i));
});
document.addEventListener('keydown', e => {
  const lb = document.getElementById('lb');
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape')     lbClose();
  if (e.key === 'ArrowRight') lbNav(1);
  if (e.key === 'ArrowLeft')  lbNav(-1);
});

// ── CONTACT FORM ──
function handleForm(e) {
  e.preventDefault();
  const btn = e.target.querySelector('.btn-submit');
  btn.textContent = 'Envoi en cours…';
  btn.disabled = true;
  setTimeout(() => {
    document.getElementById('formOk').style.display = 'block';
    btn.innerHTML = 'Envoyé avec succès ✓';
    btn.disabled = false;
    e.target.reset();
    setTimeout(() => {
      document.getElementById('formOk').style.display = 'none';
      btn.innerHTML = 'Envoyer le message <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>';
    }, 5000);
  }, 1200);
}

// ── PARALLAX HERO IMAGE ──
window.addEventListener('scroll', () => {
  const img = document.getElementById('heroImg');
  if (!img) return;
  const y = window.scrollY;
  if (y < window.innerHeight * 1.3) {
    img.style.transform = `scale(1.06) translateY(${y * 0.17}px)`;
  }
}, { passive: true });
