(() => {
  const STORAGE_KEY = 'aura_lang';

  function currentPage() {
    const path = window.location.pathname || '';
    const parts = path.split('/');
    return parts[parts.length - 1] || 'index.html';
  }

  function detectLangFromFilename(filename) {
    return filename.endsWith('-en.html') ? 'en' : 'el';
  }

  function preferredLang() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'el' || saved === 'en') return saved;
    const nav = (navigator.language || '').toLowerCase();
    return nav.startsWith('el') ? 'el' : 'en';
  }

  function filenameFor(pageKey, lang) {
    const base = pageKey === 'home' ? 'index.html' : `${pageKey}.html`;
    if (lang === 'en') return base.replace('.html', '-en.html');
    return base;
  }

  function getPageKeyFromFilename(filename) {
    const normalized = filename.replace('-en.html', '.html');
    if (normalized === 'index.html') return 'home';
    return normalized.replace('.html', '');
  }

  function updateNavHrefs(lang) {
    document.querySelectorAll('[data-nav]').forEach(a => {
      const key = a.getAttribute('data-nav');
      if (!key) return;
      const href = filenameFor(key, lang);
      a.setAttribute('href', href + (a.getAttribute('data-nav-hash') || ''));
    });
  }

  function setLangUi(lang) {
    const root = document.documentElement;
    root.setAttribute('lang', lang === 'en' ? 'en' : 'el');

    const elButtons = Array.from(document.querySelectorAll('[data-lang="el"]'));
    const enButtons = Array.from(document.querySelectorAll('[data-lang="en"]'));
    [...elButtons, ...enButtons].forEach(b => {
      if (!b) return;
      b.classList.remove('bg-aura-neon', 'text-black', 'border-aura-neon');
      b.classList.add('border-white/20', 'text-aura-muted');
      b.setAttribute('aria-pressed', 'false');
    });
    const actives = lang === 'en' ? enButtons : elButtons;
    actives.forEach(active => {
      active.classList.add('bg-aura-neon', 'text-black', 'border-aura-neon');
      active.classList.remove('border-white/20', 'text-aura-muted');
      active.setAttribute('aria-pressed', 'true');
    });
  }

  function wireLangSwitch() {
    const elButtons = Array.from(document.querySelectorAll('[data-lang="el"]'));
    const enButtons = Array.from(document.querySelectorAll('[data-lang="en"]'));
    const page = currentPage();
    const pageKey = getPageKeyFromFilename(page);

    function go(lang) {
      localStorage.setItem(STORAGE_KEY, lang);
      const target = filenameFor(pageKey, lang);
      if (target !== page) window.location.href = target + (window.location.hash || '');
      setLangUi(lang);
      updateNavHrefs(lang);
    }

    elButtons.forEach(b => b.addEventListener('click', () => go('el')));
    enButtons.forEach(b => b.addEventListener('click', () => go('en')));
  }


  function mobileMenu() {
    const toggle = document.getElementById('mobile-menu-toggle');
    const menu = document.getElementById('mobile-menu');
    if (!toggle || !menu) return;
    toggle.addEventListener('click', function () {
      const expanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', String(!expanded));
      menu.classList.toggle('hidden');
    });
  }

  function revealOnScroll() {
    const animatedSections = document.querySelectorAll('[data-animate]');
    if (!animatedSections.length) return;
    if (!('IntersectionObserver' in window)) {
      animatedSections.forEach(section => section.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    animatedSections.forEach(section => observer.observe(section));
  }

  function statsCountUp() {
    const statsSection = document.getElementById('stats-section');
    const statElements = document.querySelectorAll('.js-stat');
    if (!statElements.length) return;
    let animated = false;

    function animate() {
      if (animated) return;
      animated = true;
      statElements.forEach(el => {
        const target = parseInt(el.getAttribute('data-target') || '0', 10);
        const duration = 1200;
        const start = performance.now();
        function update(now) {
          const progress = Math.min((now - start) / duration, 1);
          el.textContent = String(Math.floor(progress * target));
          if (progress < 1) requestAnimationFrame(update);
          else el.textContent = String(target);
        }
        requestAnimationFrame(update);
      });
    }

    if (statsSection && 'IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              animate();
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );
      obs.observe(statsSection);
    } else {
      animate();
    }
  }

  function bookingMock() {
    const dateButtons = document.querySelectorAll('.date-btn');
    const timeButtons = document.querySelectorAll('.time-btn');
    const playersSelect = document.getElementById('players-select');
    const bookingConfirm = document.getElementById('booking-confirm');
    const bookingError = document.getElementById('booking-error');
    const bookingModal = document.getElementById('booking-success-modal');
    const bookingClose = document.getElementById('booking-success-close');
    const bookingDetails = document.getElementById('booking-success-details');
    if (!bookingConfirm) return;

    let selectedDate = 'today';
    let selectedTime = null;

    dateButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        selectedDate = btn.getAttribute('data-date');
        dateButtons.forEach(b => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
      });
    });

    timeButtons.forEach(btn => {
      if (btn.getAttribute('data-status') === 'sold-out') return;
      btn.addEventListener('click', () => {
        selectedTime = btn.getAttribute('data-time');
        timeButtons.forEach(b => {
          if (b.getAttribute('data-status') === 'available') {
            b.setAttribute('aria-pressed', 'false');
            b.classList.remove('ring-2', 'ring-aura-neon');
          }
        });
        btn.setAttribute('aria-pressed', 'true');
        btn.classList.add('ring-2', 'ring-aura-neon');
      });
    });

    function openModal(summary) {
      if (!bookingModal || !bookingDetails || !bookingClose) return;
      bookingDetails.textContent = summary;
      bookingModal.classList.remove('hidden');
      bookingModal.classList.add('flex');
      bookingClose.focus();
    }
    function closeModal() {
      if (!bookingModal) return;
      bookingModal.classList.add('hidden');
      bookingModal.classList.remove('flex');
    }

    bookingConfirm.addEventListener('click', () => {
      const players = playersSelect ? playersSelect.value : '';
      if (!selectedDate || !selectedTime || !players) {
        if (bookingError) bookingError.classList.remove('hidden');
        return;
      }
      if (bookingError) bookingError.classList.add('hidden');
      const dateLabelEl = { today: 'Σήμερα', tomorrow: 'Αύριο', weekend: 'Σαββατοκύριακο', 'next-week': 'Επόμενη εβδομάδα' };
      const dateLabelEn = { today: 'Today', tomorrow: 'Tomorrow', weekend: 'Weekend', 'next-week': 'Next week' };
      const lang = preferredLang();
      const labelMap = lang === 'en' ? dateLabelEn : dateLabelEl;
      const summary =
        (lang === 'en' ? 'Booking for ' : 'Κράτηση για ') +
        (labelMap[selectedDate] || selectedDate) +
        (lang === 'en' ? ' at ' : ' στις ') +
        selectedTime +
        (lang === 'en' ? ' for ' : ' για ') +
        players +
        (lang === 'en' ? ' players. We will contact you to confirm.' : ' παίκτες. Θα επικοινωνήσουμε μαζί σου για επιβεβαίωση.');
      openModal(summary);
    });

    if (bookingClose && bookingModal) {
      bookingClose.addEventListener('click', closeModal);
      bookingModal.addEventListener('click', e => {
        if (e.target === bookingModal) closeModal();
      });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeModal();
      });
    }
  }

  function countdown() {
    const cdDays = document.getElementById('countdown-days');
    const cdHours = document.getElementById('countdown-hours');
    const cdMinutes = document.getElementById('countdown-minutes');
    const cdSeconds = document.getElementById('countdown-seconds');
    if (!cdDays || !cdHours || !cdMinutes || !cdSeconds) return;
    const targetDate = new Date('2026-04-15T18:00:00+03:00').getTime();

    function update() {
      const now = Date.now();
      const d = targetDate - now;
      if (d <= 0) {
        cdDays.textContent = '00';
        cdHours.textContent = '00';
        cdMinutes.textContent = '00';
        cdSeconds.textContent = '00';
        return;
      }
      const days = Math.floor(d / (1000 * 60 * 60 * 24));
      const hours = Math.floor((d / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((d / (1000 * 60)) % 60);
      const secs = Math.floor((d / 1000) % 60);
      cdDays.textContent = String(days).padStart(2, '0');
      cdHours.textContent = String(hours).padStart(2, '0');
      cdMinutes.textContent = String(mins).padStart(2, '0');
      cdSeconds.textContent = String(secs).padStart(2, '0');
    }
    update();
    setInterval(update, 1000);
  }

  function pricingToggle() {
    const toggle = document.getElementById('pricing-toggle');
    const thumb = document.getElementById('pricing-toggle-thumb');
    const label = document.getElementById('pricing-mode-label');
    const vipCard = document.getElementById('vip-card');
    if (!toggle || !thumb || !label || !vipCard) return;
    const lang = detectLangFromFilename(currentPage());
    let vipActive = true;
    toggle.addEventListener('click', () => {
      vipActive = !vipActive;
      if (vipActive) {
        thumb.style.transform = 'translateX(0)';
        label.textContent = lang === 'en' ? 'AURA VIP Members' : 'AURA VIP Μέλη';
        vipCard.classList.add('shadow-glow', 'border-aura-neon/60');
      } else {
        thumb.style.transform = 'translateX(150%)';
        label.textContent = lang === 'en' ? 'Pay-as-you-play' : 'Απλή Χρέωση';
        vipCard.classList.remove('shadow-glow', 'border-aura-neon/60');
      }
    });
  }

  function init() {
    const file = currentPage();
    const fileLang = detectLangFromFilename(file);
    localStorage.setItem(STORAGE_KEY, fileLang);
    setLangUi(fileLang);
    updateNavHrefs(fileLang);
    wireLangSwitch();
    mobileMenu();
    revealOnScroll();
    statsCountUp();
    bookingMock();
    countdown();
    pricingToggle();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

