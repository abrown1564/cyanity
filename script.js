/* ═══════════════════════════════════════════════════════
   CYANITY — site JS
   Theme toggle · Mobile nav · Sticky header · Review form
═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ── THEME TOGGLE ──────────────────────────────────
  const html        = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const THEME_KEY   = 'cyanity-theme';

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  // Restore saved preference
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'party') applyTheme('party');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = html.getAttribute('data-theme');
      applyTheme(current === 'party' ? 'dark' : 'party');
    });
  }

  // ── MOBILE NAV ────────────────────────────────────
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close nav on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  // Close nav on outside click
  document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && !hamburger.contains(e.target)) {
      navLinks.classList.remove('open');
    }
  });

  // ── NAV: transparent over hero, dark once scrolled ──
  const header = document.getElementById('site-header');
  const hero   = document.getElementById('hero');

  const onScroll = () => {
    const threshold = hero ? hero.offsetHeight * 0.85 : 100;
    header.classList.toggle('scrolled', window.scrollY > threshold);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load

  // ── REVIEW FORM TOGGLE ────────────────────────────
  const toggleBtn  = document.getElementById('toggleReviewForm');
  const reviewForm = document.getElementById('reviewForm');

  if (toggleBtn && reviewForm) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = reviewForm.classList.toggle('open');
      reviewForm.setAttribute('aria-hidden', !isOpen);
      toggleBtn.textContent = isOpen ? 'Never mind' : 'Leave a review';
      if (isOpen) {
        reviewForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  // ── FORM — SET _replyto TO SUBMITTER'S EMAIL ──────
  // (handled in the AJAX submission block below)

  // ── SMOOTH ANCHOR OFFSET (compensate for fixed nav) ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = header.offsetHeight + 16;
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ── VIBE SELECTOR ────────────────────────────────
  const vibeBtns        = document.querySelectorAll('.vibe-btn');
  const vibePlayerWrap  = document.getElementById('vibePlayerWrap');
  const vibeNowPlaying  = document.getElementById('vibeNowPlaying');
  const vibeContainer   = document.getElementById('vibePlayerContainer');

  vibeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const feed    = btn.dataset.feed;
      const title   = btn.dataset.title;
      const isActive = btn.classList.contains('active');

      vibeBtns.forEach(b => b.classList.remove('active'));
      vibeContainer.innerHTML = '';

      if (isActive) {
        vibePlayerWrap.classList.remove('open');
      } else {
        btn.classList.add('active');
        vibeNowPlaying.textContent = `press play ▶  ${title}`;
        vibePlayerWrap.classList.add('open');

        // Fresh iframe created in click handler — browser allows autoplay
        const iframe = document.createElement('iframe');
        iframe.title = title;
        iframe.className = 'vibe-player';
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('allow', 'autoplay');
        iframe.src = `https://www.mixcloud.com/widget/iframe/?hide_cover=1&autoplay=1&feed=${feed}`;
        vibeContainer.appendChild(iframe);

        // Flip label to "now playing" once the track actually starts
        if (window.Mixcloud) {
          const widget = window.Mixcloud.PlayerWidget(iframe);
          widget.ready.then(() => {
            widget.events.play.on(() => {
              vibeNowPlaying.textContent = `now playing ♪  ${title}`;
            });
          });
        }
      }
    });
  });

  // ── PORTAL VIDEO CAROUSEL ─────────────────────────
  const portalVideos = [
    'spinning phoenix rising.mp4',
    'blackhole3.mp4',
    'blackhole6.mp4'
  ];

  const portalVideo = document.getElementById('portalVideo');
  const portalDots  = document.querySelectorAll('.portal-dot');
  let portalIndex   = 0;

  function setPortalVideo(index, dir) {
    portalIndex = (index + portalVideos.length) % portalVideos.length;

    // Slide out
    portalVideo.style.opacity   = '0';
    portalVideo.style.transform = `translateX(${dir > 0 ? '-40px' : '40px'})`;

    setTimeout(() => {
      portalVideo.src = portalVideos[portalIndex];
      portalVideo.play();
      portalDots.forEach((d, i) => d.classList.toggle('active', i === portalIndex));

      // Start from opposite side then slide to centre
      portalVideo.style.transition = 'none';
      portalVideo.style.transform  = `translateX(${dir > 0 ? '40px' : '-40px'})`;
      portalVideo.style.opacity    = '0';

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          portalVideo.style.transition = '';
          portalVideo.style.opacity    = '1';
          portalVideo.style.transform  = 'translateX(0)';
        });
      });
    }, 380);
  }

  document.getElementById('portalPrev')
    ?.addEventListener('click', () => setPortalVideo(portalIndex - 1, -1));
  document.getElementById('portalNext')
    ?.addEventListener('click', () => setPortalVideo(portalIndex + 1, 1));

  // ── VIDEO COVER TOGGLE ────────────────────────────
  document.querySelectorAll('.video-toggle').forEach(btn => {
    const video = btn.closest('.mix-grid-cover').querySelector('video');
    if (!video) return;

    btn.addEventListener('click', () => {
      if (video.paused) {
        video.play();
        btn.textContent = '⏸';
        btn.setAttribute('aria-label', 'Pause video');
      } else {
        video.pause();
        btn.textContent = '▶';
        btn.setAttribute('aria-label', 'Play video');
      }
    });
  });

  // ── AJAX FORM SUBMISSION ──────────────────────────
  async function handleFormSubmit(form, successMsg) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('[type="submit"]');
      btn.textContent = 'Sending…';
      btn.disabled = true;

      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        });

        if (res.ok) {
          form.innerHTML = `<p class="form-success">${successMsg}</p>`;
        } else {
          btn.textContent = 'Something went wrong — try again';
          btn.disabled = false;
        }
      } catch {
        btn.textContent = 'Something went wrong — try again';
        btn.disabled = false;
      }
    });
  }

  const bookingForm = document.querySelector('.booking-form');
  const reviewForm2 = document.getElementById('reviewForm');

  if (bookingForm) handleFormSubmit(bookingForm,
    '✔ Got it! I\'ll be in touch within 48 hours.');
  if (reviewForm2) handleFormSubmit(reviewForm2,
    '✔ Thanks for the review!');

  // ── REVIEWS — render static reviews from array ────
  // Add reviews here once you receive them (name, event, rating, text)
  const reviews = [
    // Example (uncomment and fill in when you get reviews):
    // {
    //   name: 'Sam T.',
    //   event: 'Garden party, Bristol — May 2025',
    //   rating: 5,
    //   text: 'Absolutely smashed it. Perfect read of the crowd all night.'
    // },
  ];

  const grid = document.getElementById('reviewsGrid');
  if (grid && reviews.length > 0) {
    grid.innerHTML = reviews.map(r => `
      <div class="review-card">
        <div class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
        <p class="review-text">"${r.text}"</p>
        <p class="review-author">${r.name}${r.event ? ` &nbsp;·&nbsp; ${r.event}` : ''}</p>
      </div>
    `).join('');
  }

})();
