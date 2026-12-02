// ========== NAVBAR: change style on scroll ==========
const navbar = document.getElementById('navbar');

function handleNavbarScroll() {
  // adds the "scrolled" class after scrolling 50px, removes it when back at the top
  navbar.classList.toggle('scrolled', window.scrollY > 50);
}

window.addEventListener('scroll', handleNavbarScroll);
handleNavbarScroll(); // run once on load, in case the page refreshes mid-scroll

// ========== TYPING EFFECT ==========
const roles = ['Frontend Web Developer', ' Canva Graphic Designer', 'Python Learner'];
const typedEl = document.getElementById('typed');

let roleIndex = 0;
let charIndex = 0;
let deleting = false;

function typeEffect() {
  const current = roles[roleIndex];
  typedEl.textContent = current.substring(0, charIndex);

  if (!deleting && charIndex < current.length) {
    charIndex++;                              // typing forward
    setTimeout(typeEffect, 100);
  } else if (!deleting) {
    deleting = true;                          // word finished: pause, then delete
    setTimeout(typeEffect, 1500);
  } else if (charIndex > 0) {
    charIndex--;                              // deleting backward
    setTimeout(typeEffect, 50);
  } else {
    deleting = false;                         // move on to the next role
    roleIndex = (roleIndex + 1) % roles.length;
    setTimeout(typeEffect, 400);
  }
}

// ========== NUMBER COUNTER ==========
const counterState = new Map(); // remembers each counter's timers so we can cancel them

function stopCounter(el) {
  const state = counterState.get(el);
  if (state) {
    clearTimeout(state.timeout);
    cancelAnimationFrame(state.raf);
  }
}

function startCounter(el) {
  stopCounter(el);

  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const delay = Number(el.dataset.delay || 0);
  const duration = 1400;
  const state = {};
  counterState.set(el, state);

  state.timeout = setTimeout(() => {
    const startTime = performance.now();

    const step = now => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // fast at first, slows near the end
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) state.raf = requestAnimationFrame(step);
    };

    state.raf = requestAnimationFrame(step);
  }, delay);
}

function resetCounter(el) {
  stopCounter(el);
  el.textContent = '0' + (el.dataset.suffix || '');
}

// ========== SCROLL REVEAL (replays every time) ==========
const revealEls = document.querySelectorAll('.reveal, .reveal-trigger');

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    const visible = entry.isIntersecting;
    entry.target.classList.toggle('visible', visible);

    // start or reset any counters inside this element
    entry.target.querySelectorAll('[data-count]').forEach(counter => {
      visible ? startCounter(counter) : resetCounter(counter);
    });
  });
}, {
  threshold: 0.15,
  rootMargin: '0px 0px -60px 0px'
});

revealEls.forEach(el => revealObserver.observe(el));

// ========== SERVICE CARD: glow follows the mouse ==========
document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--x', (e.clientX - rect.left) + 'px');
    card.style.setProperty('--y', (e.clientY - rect.top) + 'px');
  });
});

// ========== PROJECT FILTER ==========
const filterBtns = document.querySelectorAll('.filter-btn');
const projectItems = document.querySelectorAll('.project-item');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // move the "active" style to the clicked button
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;

    projectItems.forEach(item => {
      const match = filter === 'all' || item.dataset.category === filter;
      clearTimeout(item.hideTimer);

      if (match) {
        // show it again: the scroll-reveal animation plays by itself
        item.classList.remove('filter-out', 'is-hidden');
      } else if (!item.classList.contains('is-hidden')) {
        // shrink and fade out, then remove it from the layout
        item.classList.add('filter-out');
        item.hideTimer = setTimeout(() => {
          item.classList.add('is-hidden');
          item.classList.remove('filter-out');
        }, 300);
      }
    });
  });
});

// ========== TIMELINE: line fills while scrolling ==========
const timeline = document.querySelector('.timeline');
const timelineFill = document.querySelector('.timeline-fill');
const timelineItems = document.querySelectorAll('.timeline-item');

function updateTimeline() {
  const rect = timeline.getBoundingClientRect();
  const triggerY = window.innerHeight * 0.6; // the "reading line" at 60% of the screen

  // how far the reading line has travelled down the timeline (0 to 1)
  const progress = Math.min(Math.max((triggerY - rect.top) / rect.height, 0), 1);
  timelineFill.style.height = progress * 100 + '%';

  // light up each dot once the line has passed it (works scrolling up too)
  timelineItems.forEach(item => {
    const dot = item.querySelector('.timeline-dot').getBoundingClientRect();
    item.classList.toggle('reached', dot.top + dot.height / 2 < triggerY);
  });
}

window.addEventListener('scroll', updateTimeline, { passive: true });
window.addEventListener('resize', updateTimeline);
updateTimeline();

// ========== PRELOADER ==========
const preloader = document.getElementById('preloader');
const pageStart = performance.now();
let preloaderDone = false;

function hidePreloader() {
  if (preloaderDone) return;
  preloaderDone = true;

  // show the loader for at least 1.2s so the animation is seen
  const wait = Math.max(1200 - (performance.now() - pageStart), 0);

  setTimeout(() => {
    preloader.classList.add('hide');
    document.body.classList.add('loaded'); // unlocks scrolling and starts the hero animations
    typeEffect();                          // start the typing effect now
  }, wait);
}

if (document.readyState === 'complete') {
  hidePreloader();
} else {
  window.addEventListener('load', hidePreloader);
}
setTimeout(hidePreloader, 5000); // safety net: never get stuck on a slow connection

// build one dot per slide
slides.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.className = 'dot';
  dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
  dot.addEventListener('click', () => { goTo(i); startAutoplay(); });
  dotsWrap.appendChild(dot);
});
const dots = dotsWrap.querySelectorAll('.dot');

function goTo(index) {
  current = (index + slides.length) % slides.length; // loops from last back to first
  sliderTrack.style.transform = `translateX(-${current * 100}%)`;
  slides.forEach((s, i) => s.classList.toggle('active', i === current));
  dots.forEach((d, i) => d.classList.toggle('active', i === current));
}

document.getElementById('prevBtn').addEventListener('click', () => { goTo(current - 1); startAutoplay(); });
document.getElementById('nextBtn').addEventListener('click', () => { goTo(current + 1); startAutoplay(); });

// autoplay every 5 seconds, paused while the mouse is over the slider
function startAutoplay() {
  clearInterval(autoplay);
  autoplay = setInterval(() => {
    if (!paused) goTo(current + 1);
  }, 5000);
}
slider.addEventListener('mouseenter', () => { paused = true; });
slider.addEventListener('mouseleave', () => { paused = false; });

// swipe on touch screens
let touchStartX = 0;
slider.addEventListener('touchstart', e => {
  touchStartX = e.touches[0].clientX;
  paused = true;
}, { passive: true });
slider.addEventListener('touchend', e => {
  const diff = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(diff) > 50) goTo(current + (diff < 0 ? 1 : -1)); // swipe left = next
  paused = false;
  startAutoplay();
}, { passive: true });

goTo(0);
startAutoplay();

// ========== CONTACT FORM VALIDATION ==========
const contactForm = document.getElementById('contactForm');
const formInputs = contactForm.querySelectorAll('input, textarea');
const submitBtn = document.getElementById('submitBtn');
const btnText = document.getElementById('btnText');
const formSuccess = document.getElementById('formSuccess');
const charCount = document.getElementById('charCount');

// one rule per field: returns an error message, or '' when the value is fine
const validators = {
  name: v => v.length < 2 ? 'Please enter your name (at least 2 characters).' : '',
  email: v => {
    if (!v) return 'Please enter your email.';
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : "That email doesn't look right.";
  },
  subject: v => v.length < 3 ? 'Please add a short subject.' : '',
  message: v => v.length < 10 ? 'Your message needs at least 10 characters.' : ''
};

function validateField(input) {
  const group = input.closest('.form-group');
  const errorEl = group.querySelector('.error-msg');
  const message = validators[input.id](input.value.trim());

  if (message) errorEl.textContent = message; // keep the old text while it fades out
  group.classList.toggle('error', Boolean(message));
  input.setAttribute('aria-invalid', Boolean(message));
  return !message;
}

// check a field when you leave it, then re-check live while you type
formInputs.forEach(input => {
  input.addEventListener('blur', () => {
    input.dataset.touched = 'true';
    validateField(input);
  });
  input.addEventListener('input', () => {
    if (input.dataset.touched) validateField(input);
  });
});

// character counter for the message box
document.getElementById('message').addEventListener('input', e => {
  charCount.textContent = e.target.value.length + ' / 500';
});

contactForm.addEventListener('submit', e => {
  e.preventDefault();

  let firstInvalid = null;

  formInputs.forEach(input => {
    input.dataset.touched = 'true';
    if (!validateField(input)) {
      if (!firstInvalid) firstInvalid = input;
      const group = input.closest('.form-group');
      group.classList.remove('shake');
      void group.offsetWidth;          // forces a reflow so the shake can replay
      group.classList.add('shake');
    }
  });

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  // all fields are valid: show the "sending" state
  submitBtn.disabled = true;
  submitBtn.classList.add('sending');
  btnText.textContent = 'Sending...';

  // TODO: replace this setTimeout with a real request when you go live
  setTimeout(() => {
    contactForm.reset();
    formInputs.forEach(input => {
      delete input.dataset.touched;
      input.closest('.form-group').classList.remove('error');
    });
    charCount.textContent = '0 / 500';

    submitBtn.disabled = false;
    submitBtn.classList.remove('sending');
    btnText.textContent = 'Send Message';

    formSuccess.classList.add('show');
    setTimeout(() => formSuccess.classList.remove('show'), 6000);
  }, 1500);
});

// close the menu when a link is clicked or Escape is pressed
navMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenu();
});

// ========== ACTIVE LINK ON SCROLL (scroll-spy) ==========
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

const spy = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + (entry.target.dataset.nav || entry.target.id));  
      });
    }
  });
}, { rootMargin: '-50% 0px -50% 0px' }); // only counts a section when it crosses the middle of the screen

sections.forEach(section => spy.observe(section));

// ========== SCROLL PROGRESS BAR + BACK TO TOP ==========
const scrollProgress = document.getElementById('scrollProgress');
const backToTop = document.getElementById('backToTop');

function updateScrollUI() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;

  scrollProgress.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + '%';
  backToTop.classList.toggle('show', scrollTop > 500); // appears after 500px
}

window.addEventListener('scroll', updateScrollUI, { passive: true });
window.addEventListener('resize', updateScrollUI);
updateScrollUI();

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ========== FOOTER YEAR ==========
document.getElementById('year').textContent = new Date().getFullYear();
