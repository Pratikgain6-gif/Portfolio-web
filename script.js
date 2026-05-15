(function () {
  'use strict';

  const ROLES = [
    '3D Visualizer',
    'Motion Graphics Artist',
    'VFX Compositor',
    'CGI Specialist',
  ];

  const loader = document.getElementById('loader');
  const mainNav = document.getElementById('mainNav');
  const scrollTopBtn = document.getElementById('scrollTop');
  const typedEl = document.getElementById('typed-text');
  const projectModal = document.getElementById('projectModal');
  const contactForm = document.getElementById('contactForm');
  const navLinks = document.querySelectorAll('#navMenu .nav-link');
  const sections = document.querySelectorAll('section[id]');
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const counters = document.querySelectorAll('.count[data-target]');
  const barFills = document.querySelectorAll('.bar-fill[data-width]');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectItems = document.querySelectorAll('.project-item');

  let skillsAnimated = false;
  let countersAnimated = false;

  /* ---------- Loader ---------- */
  function hideLoader() {
    if (!loader) return;
    loader.classList.add('hidden');
    setTimeout(() => loader.remove(), 700);
  }

  window.addEventListener('load', () => {
    setTimeout(hideLoader, 1200);
  });

  /* ---------- Typed hero role ---------- */
  function initTypedText() {
    if (!typedEl) return;

    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function tick() {
      const current = ROLES[roleIndex];

      if (!deleting) {
        typedEl.textContent = current.slice(0, charIndex + 1);
        charIndex++;
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(tick, 2200);
          return;
        }
        setTimeout(tick, 80);
      } else {
        typedEl.textContent = current.slice(0, charIndex - 1);
        charIndex--;
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % ROLES.length;
          setTimeout(tick, 400);
          return;
        }
        setTimeout(tick, 45);
      }
    }

    tick();
  }

  /* ---------- Scroll: navbar & back-to-top ---------- */
  function onScroll() {
    const y = window.scrollY;

    mainNav?.classList.toggle('scrolled', y > 60);
    scrollTopBtn?.classList.toggle('show', y > 400);

    let current = '';
    sections.forEach((section) => {
      const top = section.offsetTop - 120;
      if (y >= top) current = section.getAttribute('id');
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${current}`);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    if (!revealEls.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el, i) => {
      if (el.closest('#home')) {
        el.style.transitionDelay = `${i * 0.08}s`;
      }
      observer.observe(el);
    });
  }

  /* ---------- Stat counters ---------- */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }

    requestAnimationFrame(step);
  }

  function initCounters() {
    if (!counters.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (countersAnimated) return;
        const visible = entries.some((e) => e.isIntersecting);
        if (!visible) return;

        countersAnimated = true;
        counters.forEach(animateCounter);
        observer.disconnect();
      },
      { threshold: 0.3 }
    );

    const aboutSection = document.getElementById('about');
    if (aboutSection) observer.observe(aboutSection);
  }

  /* ---------- Skill bars ---------- */
  function animateSkillBars() {
    if (skillsAnimated) return;
    skillsAnimated = true;

    barFills.forEach((bar) => {
      const width = bar.dataset.width;
      requestAnimationFrame(() => {
        bar.style.width = `${width}%`;
      });
    });
  }

  function initSkillBars() {
    if (!barFills.length) return;

    const skillsSection = document.getElementById('skills');
    if (!skillsSection) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          animateSkillBars();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(skillsSection);
  }

  /* ---------- Portfolio filter ---------- */
  function initPortfolioFilter() {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;

        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        projectItems.forEach((item) => {
          const category = item.dataset.category;
          const show = filter === 'all' || category === filter;
          item.classList.toggle('hidden', !show);
        });
      });
    });
  }

  /* ---------- Project modal ---------- */
  window.openModal = function (title, desc, imgSrc) {
    const titleEl = document.getElementById('modal-title');
    const descEl = document.getElementById('modal-desc');
    const imgEl = document.getElementById('modal-img');

    if (titleEl) titleEl.textContent = title;
    if (descEl) descEl.textContent = desc;
    if (imgEl) {
      imgEl.src = imgSrc;
      imgEl.alt = title;
    }

    projectModal?.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  window.closeModal = function (event) {
    if (event && event.target !== projectModal && !event.target.closest('.modal-close')) {
      return;
    }

    projectModal?.classList.remove('open');
    document.body.style.overflow = '';
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && projectModal?.classList.contains('open')) {
      closeModal();
    }
  });

  /* ---------- Contact form ---------- */
  function initContactForm() {
    if (!contactForm) return;

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const btn = contactForm.querySelector('button[type="submit"]');
      const original = btn.innerHTML;

      btn.disabled = true;
      btn.innerHTML = '<i class="bi bi-check2-circle me-2"></i>Message Sent!';

      setTimeout(() => {
        contactForm.reset();
        btn.disabled = false;
        btn.innerHTML = original;
      }, 3000);
    });
  }

  /* ---------- Mobile nav: close on link click ---------- */
  function initMobileNav() {
    const navCollapse = document.getElementById('navMenu');
    if (!navCollapse || typeof bootstrap === 'undefined') return;

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (window.innerWidth < 992 && navCollapse.classList.contains('show')) {
          const instance = bootstrap.Collapse.getOrCreateInstance(navCollapse);
          instance.hide();
        }
      });
    });
  }

  /* ---------- Init ---------- */
  initTypedText();
  initReveal();
  initCounters();
  initSkillBars();
  initPortfolioFilter();
  initContactForm();
  initMobileNav();
})();
