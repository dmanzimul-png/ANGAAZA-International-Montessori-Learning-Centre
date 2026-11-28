/* ════════════════════════════════════════
   Mobile Menu
════════════════════════════════════════ */
const menuToggle = document.querySelector('.menu-toggle');
const siteNav    = document.querySelector('.site-nav');

menuToggle?.addEventListener('click', () => {
  const open = siteNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});

siteNav?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    siteNav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    // close any open dropdowns
    document.querySelectorAll('.nav-dropdown-menu.open').forEach(m => m.classList.remove('open'));
    document.querySelectorAll('.nav-dropdown-toggle').forEach(b => b.setAttribute('aria-expanded','false'));
  });
});

/* ════════════════════════════════════════
   Dropdown Menus
════════════════════════════════════════ */
document.querySelectorAll('.nav-dropdown-toggle').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const menu   = btn.nextElementSibling;
    const isOpen = menu.classList.contains('open');
    // close all
    document.querySelectorAll('.nav-dropdown-menu').forEach(m => m.classList.remove('open'));
    document.querySelectorAll('.nav-dropdown-toggle').forEach(b => b.setAttribute('aria-expanded','false'));
    if (!isOpen) {
      menu.classList.add('open');
      btn.setAttribute('aria-expanded','true');
    }
  });
});

document.addEventListener('click', () => {
  document.querySelectorAll('.nav-dropdown-menu').forEach(m => m.classList.remove('open'));
  document.querySelectorAll('.nav-dropdown-toggle').forEach(b => b.setAttribute('aria-expanded','false'));
});

/* ════════════════════════════════════════
   Active nav link on scroll
════════════════════════════════════════ */
const sections = document.querySelectorAll('section[id], main[id]');
const navLinks  = document.querySelectorAll('.site-nav a[href^="#"]');

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(l => l.classList.remove('active'));
      const active = document.querySelector(`.site-nav a[href="#${entry.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(s => observer.observe(s));

/* ════════════════════════════════════════
   Slideshow
════════════════════════════════════════ */
(function () {
  const INTERVAL = 5000;
  const slideshow    = document.getElementById('slideshow');
  const track        = document.getElementById('slidesTrack');
  const dotsWrap     = document.getElementById('slideDots');
  const playPauseBtn = document.getElementById('slidePlayPause');
  const prevBtn      = slideshow?.querySelector('.slide-prev');
  const nextBtn      = slideshow?.querySelector('.slide-next');
  if (!slideshow || !track) return;

  const slides = Array.from(track.querySelectorAll('.slide'));
  const total  = slides.length;
  let current  = 0, timer = null, paused = false;
  const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slide-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('role','tab');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.setAttribute('aria-selected', String(i === 0));
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const dots = Array.from(dotsWrap.querySelectorAll('.slide-dot'));

  function goTo(idx) {
    dots[current].classList.remove('active');
    dots[current].setAttribute('aria-selected','false');
    slides[current].removeAttribute('aria-current');
    current = (idx + total) % total;
    if (noMotion) track.style.transition = 'none';
    track.style.transform = `translateX(-${current * 100}%)`;
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-selected','true');
    slides[current].setAttribute('aria-current','true');
  }

  function start() { if (!noMotion) timer = setInterval(() => goTo(current + 1), INTERVAL); }
  function stop()  { clearInterval(timer); timer = null; }

  function setPaused(state) {
    paused = state;
    if (paused) { stop(); playPauseBtn.classList.add('paused'); playPauseBtn.setAttribute('aria-label','Play slideshow'); }
    else        { start(); playPauseBtn.classList.remove('paused'); playPauseBtn.setAttribute('aria-label','Pause slideshow'); }
  }

  prevBtn?.addEventListener('click', () => { goTo(current - 1); if (!paused) { stop(); start(); } });
  nextBtn?.addEventListener('click', () => { goTo(current + 1); if (!paused) { stop(); start(); } });
  playPauseBtn?.addEventListener('click', () => setPaused(!paused));
  slideshow.addEventListener('mouseenter', () => { if (!paused) stop(); });
  slideshow.addEventListener('mouseleave', () => { if (!paused) start(); });
  slideshow.addEventListener('focusin',    () => { if (!paused) stop(); });
  slideshow.addEventListener('focusout',   () => { if (!paused) start(); });
  slideshow.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { goTo(current - 1); if (!paused) { stop(); start(); } }
    if (e.key === 'ArrowRight') { goTo(current + 1); if (!paused) { stop(); start(); } }
  });

  goTo(0);
  start();
})();

/* ════════════════════════════════════════
   Scroll Reveal
════════════════════════════════════════ */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); } });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* ════════════════════════════════════════
   Animated Counters
════════════════════════════════════════ */
const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const counterObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el     = entry.target;
    const target = parseInt(el.dataset.target, 10);
    if (noMotion) { el.textContent = target.toLocaleString(); counterObs.unobserve(el); return; }
    const duration = 1600;
    const start    = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const ease     = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(ease * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(step);
    counterObs.unobserve(el);
  });
}, { threshold: 0.5 });

document.querySelectorAll('.number-value[data-target]').forEach(el => counterObs.observe(el));

/* ════════════════════════════════════════
   Academic Card Expand/Collapse
════════════════════════════════════════ */
document.querySelectorAll('.academic-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const card   = btn.closest('.academic-card');
    const detail = card.querySelector('.academic-detail');
    const open   = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    if (open) { detail.hidden = true; }
    else      { detail.hidden = false; }
  });
});

/* ════════════════════════════════════════
   FAQ Accordion
════════════════════════════════════════ */
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item   = btn.closest('.faq-item');
    const answer = item.querySelector('.faq-answer');
    const open   = btn.getAttribute('aria-expanded') === 'true';
    // close all others
    document.querySelectorAll('.faq-question[aria-expanded="true"]').forEach(other => {
      if (other !== btn) {
        other.setAttribute('aria-expanded','false');
        other.closest('.faq-item').querySelector('.faq-answer').hidden = true;
      }
    });
    btn.setAttribute('aria-expanded', String(!open));
    answer.hidden = open;
  });
});

/* ════════════════════════════════════════
   Form Validation
════════════════════════════════════════ */
function validateForm(formEl) {
  let valid = true;

  formEl.querySelectorAll('[required]').forEach(field => {
    const errorEl = formEl.querySelector(`#${field.id}Error`);
    const empty   = field.type === 'checkbox' ? !field.checked : !field.value.trim();
    if (empty) {
      field.classList.add('error');
      if (errorEl) errorEl.textContent = field.type === 'checkbox' ? 'Please accept to continue.' : 'This field is required.';
      valid = false;
    } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
      field.classList.add('error');
      if (errorEl) errorEl.textContent = 'Please enter a valid email address.';
      valid = false;
    } else {
      field.classList.remove('error');
      if (errorEl) errorEl.textContent = '';
    }
  });

  return valid;
}

function handleFormSubmit(formId, submitId, statusId, endpoint) {
  const form   = document.getElementById(formId);
  const submit = document.getElementById(submitId);
  const status = document.getElementById(statusId);
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validateForm(form)) return;

    submit.querySelector('.btn-text').hidden   = true;
    submit.querySelector('.btn-loading').hidden = false;
    submit.disabled = true;

    try {
      const res = await fetch(endpoint, {
        method:  'POST',
        headers: { 'Accept': 'application/json' },
        body:    new FormData(form)
      });

      if (res.ok) {
        status.className   = 'form-status success';
        status.textContent = 'Thank you! Your message has been sent. We will be in touch shortly.';
        form.reset();
      } else {
        const data = await res.json();
        throw new Error(data?.errors?.map(err => err.message).join(', ') || 'Submission failed.');
      }
    } catch (err) {
      status.className   = 'form-status error';
      status.textContent = err.message || 'Something went wrong. Please try again or contact us directly.';
    } finally {
      submit.querySelector('.btn-text').hidden   = false;
      submit.querySelector('.btn-loading').hidden = true;
      submit.disabled = false;
    }
  });

  form.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('input', () => {
      field.classList.remove('error');
      const errorEl = form.querySelector(`#${field.id}Error`);
      if (errorEl) errorEl.textContent = '';
    });
  });
}

handleFormSubmit('admissionsForm', 'admissionsSubmit', 'formStatus',          'https://formspree.io/f/xyewajyo');
handleFormSubmit('contactForm',    'contactSubmit',    'contactFormStatus',   'https://formspree.io/f/xeagwkqw');

/* ════════════════════════════════════════
   Back to Top
════════════════════════════════════════ */
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: noMotion ? 'auto' : 'smooth' }));
