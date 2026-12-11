/* LeadPilot public carousels:
   Autoplay + touch swipe + tap pause
*/

(() => {

  const init = () => {

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const configs = [
      {
        selector: '.public-feature-grid',
        label: 'LeadPilot platform features'
      },
      {
        selector: '.workflow-steps',
        label: 'LeadPilot sales workflow'
      }
    ];

    configs.forEach((cfg) => {

      const host = document.querySelector(cfg.selector);

      if (!host || host.dataset.lpCarousel === 'ready') {
        return;
      }

      const cards = Array.from(host.children);

      if (cards.length < 2) {
        return;
      }

      host.dataset.lpCarousel = 'ready';

      const viewport = document.createElement('div');
      viewport.className = 'lp-carousel';
      viewport.setAttribute('role', 'region');
      viewport.setAttribute('aria-label', cfg.label);

      const track = document.createElement('div');
      track.className = 'lp-carousel-track';

      cards.forEach((card, i) => {

        card.classList.add('lp-carousel-card');

        card.setAttribute('tabindex', '0');

        card.setAttribute(
          'aria-label',
          `Card ${i + 1} of ${cards.length}`
        );

        track.appendChild(card);

      });

      host.appendChild(viewport);
      viewport.appendChild(track);

      const dots = document.createElement('div');

      dots.className = 'lp-carousel-dots';
      dots.setAttribute('aria-label', 'Choose a card');

      const dotButtons = cards.map((_, i) => {

        const b = document.createElement('button');

        b.type = 'button';

        b.setAttribute(
          'aria-label',
          `Show card ${i + 1}`
        );

        b.addEventListener('click', () => {
          pauseFor(7000);
          go(i);
        });

        dots.appendChild(b);

        return b;

      });

      host.appendChild(dots);

      let index = 0;
      let timer = null;
      let resumeTimer = null;
      let paused = false;
      let startX = 0;
      let dragging = false;

      const visible = () => {
        return window.innerWidth <= 600
          ? 1
          : window.innerWidth <= 900
          ? 2
          : 3;
      };

      const maxIndex = () => {
        return Math.max(0, cards.length - visible());
      };

      const update = () => {

        index = Math.min(index, maxIndex());

        const card = cards[index];

        if (!card) return;

        const offset = card.offsetLeft - track.offsetLeft;

        track.style.transform =
          `translate3d(${-offset}px,0,0)`;

        dotButtons.forEach((b, i) => {

          b.setAttribute(
            'aria-current',
            i === index ? 'true' : 'false'
          );

        });

      };

      const go = (n) => {

        index = n > maxIndex()
          ? 0
          : Math.max(0, n);

        update();

      };

      const pauseFor = (ms = 6500) => {

        paused = true;

        clearTimeout(resumeTimer);

        resumeTimer = setTimeout(() => {
          paused = false;
        }, ms);

      };

      const stop = () => {
        clearInterval(timer);
      };

      const start = () => {

        stop();

        if (prefersReduced) return;

        timer = setInterval(() => {

          if (!paused && !document.hidden) {
            go(index + 1);
          }

        }, 3600);

      };

      dotButtons.forEach((b, i) => {

        b.addEventListener('keydown', e => {

          if (e.key === 'Enter' || e.key === ' ') {

            e.preventDefault();

            pauseFor();

            go(i);

          }

        });

      });

      cards.forEach((card, i) => {

        card.addEventListener('click', () => {
          pauseFor(8000);
          go(i);
        });

        card.addEventListener('focusin', () => {
          pauseFor(8000);
        });

      });

      /* TOUCH SWIPE */

      viewport.addEventListener('touchstart', e => {

        startX = e.touches[0].clientX;

        dragging = true;

        pauseFor(6500);

      }, { passive: true });

      viewport.addEventListener('touchend', e => {

        if (!dragging) return;

        const dx =
          e.changedTouches[0].clientX - startX;

        if (Math.abs(dx) > 35) {
          go(index + (dx < 0 ? 1 : -1));
        }

        dragging = false;

      }, { passive: true });

      /* MOUSE DRAG */

      let pointerDown = false;

      viewport.addEventListener('pointerdown', e => {

        if (e.pointerType === 'mouse') {

          pointerDown = true;

          startX = e.clientX;

          pauseFor(6500);

        }

      });

      viewport.addEventListener('pointerup', e => {

        if (pointerDown) {

          const dx = e.clientX - startX;

          if (Math.abs(dx) > 45) {
            go(index + (dx < 0 ? 1 : -1));
          }

          pointerDown = false;

        }

      });

      /* PAUSE ON HOVER */

      viewport.addEventListener('mouseenter', () => {
        paused = true;
      });

      viewport.addEventListener('mouseleave', () => {
        paused = false;
      });

      window.addEventListener('resize', update);

      document.addEventListener(
        'visibilitychange',
        () => {
          if (!document.hidden) update();
        }
      );

      update();

      start();

    });

    /* PUBLIC THEME TOGGLE CONNECTION */

    const publicThemeToggle =
      document.getElementById('publicThemeToggle');

    const dashboardThemeToggle =
      document.getElementById('themeToggleBtn');

    if (
      publicThemeToggle &&
      !publicThemeToggle.dataset.lpThemeBound
    ) {

      publicThemeToggle.dataset.lpThemeBound = 'yes';

      publicThemeToggle.addEventListener('click', () => {

        if (dashboardThemeToggle) {
          dashboardThemeToggle.click();
        }

      });

    }

    /* CONTACT FORM — UI ONLY */

    const form =
      document.getElementById('publicEnquiryForm');

    if (form && !form.dataset.lpHandled) {

      form.dataset.lpHandled = 'yes';

      form.addEventListener('submit', event => {

        event.preventDefault();

        const note =
          document.getElementById('publicEnquiryFeedback');

        if (note) {

          note.textContent =
            'Thanks for your interest. This enquiry is not sent or saved yet because email/backend delivery is not connected. You can create an account to explore LeadPilot.';

          note.style.display = 'block';

        }

      });

    }

  };

  if (document.readyState === 'loading') {

    document.addEventListener('DOMContentLoaded', init);

  } else {

    init();

  }

})();
