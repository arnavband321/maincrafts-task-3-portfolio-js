/**
 * Arnav Band — Portfolio Website (Task 3)
 * Modular vanilla JavaScript for navigation, theme, validation & animations.
 */

(function () {
  'use strict';

  /* ============================================
     DOM References
     ============================================ */
  const DOM = {
    header: document.getElementById('header'),
    navMenu: document.getElementById('nav-menu'),
    navToggle: document.getElementById('nav-toggle'),
    navOverlay: document.getElementById('nav-overlay'),
    navLinks: document.querySelectorAll('.nav__link'),
    themeToggle: document.getElementById('theme-toggle'),
    backToTop: document.getElementById('back-to-top'),
    contactForm: document.getElementById('contact-form'),
    formStatus: document.getElementById('form-status'),
    pageLoader: document.getElementById('page-loader'),
    scrollProgress: document.getElementById('scroll-progress'),
    submitBtn: document.getElementById('submit-btn'),
    cursorGlow: document.querySelector('.cursor-glow'),
    revealElements: document.querySelectorAll('.reveal'),
    statNumbers: document.querySelectorAll('.stat__number'),
    skillBars: document.querySelectorAll('.skill-bar__fill'),
    sections: document.querySelectorAll('section[id]'),
  };

  const THEME_KEY = 'arnav-portfolio-theme';

  /* ============================================
     Page Loader
     Hides loader after page assets are ready.
     ============================================ */
  function initPageLoader() {
    document.body.classList.add('loading');

    function hideLoader() {
      DOM.pageLoader?.classList.add('hidden');
      document.body.classList.remove('loading');
    }

    window.addEventListener('load', () => {
      setTimeout(hideLoader, 800);
    });

    setTimeout(hideLoader, 3000);
  }

  /* ============================================
     Theme Toggle (Light / Dark Mode)
     Persists preference in localStorage.
     ============================================ */
  function getPreferredTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.content = theme === 'light' ? '#f8fafc' : '#0f172a';
    }
  }

  function initTheme() {
    setTheme(getPreferredTheme());

    DOM.themeToggle?.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      setTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ============================================
     Dynamic Navigation Bar
     Transparent at top, glass effect on scroll,
     active section highlighting.
     ============================================ */
  function closeMenu() {
    DOM.navMenu?.classList.remove('show');
    DOM.navToggle?.classList.remove('active');
    DOM.navToggle?.setAttribute('aria-expanded', 'false');
    DOM.navOverlay?.classList.remove('visible');
    DOM.navOverlay?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function openMenu() {
    DOM.navMenu?.classList.add('show');
    DOM.navToggle?.classList.add('active');
    DOM.navToggle?.setAttribute('aria-expanded', 'true');
    DOM.navOverlay?.classList.add('visible');
    DOM.navOverlay?.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function updateActiveNavLink() {
    const scrollY = window.scrollY + 150;
    let currentSection = 'home';

    /* Highlight last section when user reaches page bottom */
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) {
      currentSection = 'contact';
    } else {
      DOM.sections.forEach((section) => {
        const top = section.offsetTop;
        const height = section.offsetHeight;

        if (scrollY >= top && scrollY < top + height) {
          currentSection = section.getAttribute('id');
        }
      });
    }

    DOM.navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${currentSection}`;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  /** Updates navbar scroll state, back-to-top visibility, and progress bar */
  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (DOM.scrollProgress) {
      DOM.scrollProgress.style.width = `${progress}%`;
    }
  }

  function handleHeaderScroll() {
    const scrolled = window.scrollY > 50;
    DOM.header?.classList.toggle('scrolled', scrolled);
    DOM.backToTop?.classList.toggle('visible', window.scrollY > 400);
    updateActiveNavLink();
    updateScrollProgress();
  }

  function initNavigation() {
    DOM.navToggle?.addEventListener('click', () => {
      if (DOM.navMenu?.classList.contains('show')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    DOM.navLinks.forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    DOM.navOverlay?.addEventListener('click', closeMenu);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });

    window.addEventListener('scroll', handleHeaderScroll, { passive: true });
    handleHeaderScroll();
  }

  /* ============================================
     Smooth Scrolling
     Handles all anchor links with offset fix.
     ============================================ */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;

        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        closeMenu();
        target.scrollIntoView({ behavior: 'smooth' });
        history.pushState(null, '', href);
      });
    });

    DOM.backToTop?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ============================================
     Scroll Reveal Animations
     Fade-in elements as they enter viewport.
     ============================================ */
  function initScrollReveal() {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    DOM.revealElements.forEach((el) => revealObserver.observe(el));

    const heroVisual = document.querySelector('.hero__visual.reveal');
    if (heroVisual) {
      setTimeout(() => heroVisual.classList.add('visible'), 400);
    }
  }

  /* ============================================
     Animated Skill Progress Bars
     Animates width when skills section is visible.
     ============================================ */
  function initSkillBars() {
    const skillObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const fill = entry.target;
            const progress = fill.getAttribute('data-progress');
            fill.style.setProperty('--progress', `${progress}%`);
            fill.classList.add('animated');
            skillObserver.unobserve(fill);
          }
        });
      },
      { threshold: 0.4 }
    );

    DOM.skillBars.forEach((bar) => skillObserver.observe(bar));
  }

  /* ============================================
     Counter Animation (Hero Stats)
     ============================================ */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    if (Number.isNaN(target)) return;

    const duration = 1500;
    const start = performance.now();

    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target;
    }

    requestAnimationFrame(update);
  }

  function initCounters() {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            statsObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    DOM.statNumbers.forEach((stat) => statsObserver.observe(stat));
  }

  /* ============================================
     Contact Form Validation
     Inline errors, prevents invalid submission.
     ============================================ */
  const validationRules = {
    name: {
      validate: (value) => value.trim().length > 0,
      message: 'Name cannot be empty.',
    },
    email: {
      validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
      message: 'Please enter a valid email address.',
    },
    message: {
      validate: (value) => value.trim().length > 0,
      message: 'Message cannot be empty.',
    },
  };

  function showFieldError(fieldName, message) {
    const group = DOM.contactForm?.querySelector(`[data-field="${fieldName}"]`);
    const input = group?.querySelector('input, textarea');
    const errorEl = document.getElementById(`${fieldName}-error`);

    input?.classList.add('error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    }
  }

  function clearFieldError(fieldName) {
    const group = DOM.contactForm?.querySelector(`[data-field="${fieldName}"]`);
    const input = group?.querySelector('input, textarea');
    const errorEl = document.getElementById(`${fieldName}-error`);

    input?.classList.remove('error');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.remove('visible');
    }
  }

  function clearAllErrors() {
    Object.keys(validationRules).forEach(clearFieldError);
    if (DOM.formStatus) {
      DOM.formStatus.textContent = '';
      DOM.formStatus.className = 'form-status';
    }
  }

  function validateField(fieldName, value) {
    const rule = validationRules[fieldName];
    if (!rule) return true;

    if (rule.validate(value)) {
      clearFieldError(fieldName);
      return true;
    }

    showFieldError(fieldName, rule.message);
    return false;
  }

  function validateForm(formData) {
    let isValid = true;

    Object.keys(validationRules).forEach((field) => {
      const value = formData[field] || '';
      if (!validateField(field, value)) {
        isValid = false;
      }
    });

    return isValid;
  }

  function showFormStatus(text, type) {
    if (!DOM.formStatus) return;
    DOM.formStatus.textContent = text;
    DOM.formStatus.className = `form-status ${type}`;
  }

  function initContactForm() {
    if (!DOM.contactForm) return;

    Object.keys(validationRules).forEach((fieldName) => {
      const input = DOM.contactForm.querySelector(`[name="${fieldName}"]`);
      input?.addEventListener('blur', () => {
        validateField(fieldName, input.value);
      });
      input?.addEventListener('input', () => {
        if (input.classList.contains('error')) {
          validateField(fieldName, input.value);
        }
      });
    });

    DOM.contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearAllErrors();

      const formData = {
        name: DOM.contactForm.name.value,
        email: DOM.contactForm.email.value,
        message: DOM.contactForm.message.value,
      };

      if (!validateForm(formData)) {
        showFormStatus('Please fix the errors above before submitting.', 'error');
        return;
      }

      /* Simulate brief submit feedback before showing success */
      DOM.submitBtn?.classList.add('is-loading');
      DOM.submitBtn?.setAttribute('disabled', 'true');

      setTimeout(() => {
        DOM.submitBtn?.classList.remove('is-loading');
        DOM.submitBtn?.removeAttribute('disabled');

        showFormStatus('Message sent successfully! Thank you for reaching out.', 'success');
        DOM.contactForm.reset();

        setTimeout(() => {
          if (DOM.formStatus) {
            DOM.formStatus.textContent = '';
            DOM.formStatus.className = 'form-status';
          }
        }, 6000);
      }, 900);
    });
  }

  /* ============================================
     Cursor Glow Effect (Desktop)
     ============================================ */
  function initCursorGlow() {
    if (!DOM.cursorGlow || !window.matchMedia('(pointer: fine)').matches) {
      if (DOM.cursorGlow) DOM.cursorGlow.style.display = 'none';
      return;
    }

    let glowX = 0;
    let glowY = 0;
    let targetX = 0;
    let targetY = 0;

    document.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    });

    function animateGlow() {
      glowX += (targetX - glowX) * 0.08;
      glowY += (targetY - glowY) * 0.08;
      DOM.cursorGlow.style.left = `${glowX}px`;
      DOM.cursorGlow.style.top = `${glowY}px`;
      requestAnimationFrame(animateGlow);
    }

    animateGlow();
  }

  /* ============================================
     Initialize All Modules
     ============================================ */
  function init() {
    initPageLoader();
    initTheme();
    initNavigation();
    initSmoothScroll();
    initScrollReveal();
    initSkillBars();
    initCounters();
    initContactForm();
    initCursorGlow();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
