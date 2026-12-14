(() => {
  const menuToggle = document.querySelector('#menu-toggle');
  const navLinks = document.querySelector('#nav-links');

  function closeMenu() {
    if (!menuToggle || !navLinks) return;
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') !== 'true';
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      navLinks.classList.toggle('open', open);
    });
    navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
    document.addEventListener('click', event => {
      if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });
  }

  // Reveal content as it enters the viewport; keep everything visible without observer support.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // Small type rotation in the hero.
  const role = document.querySelector('#rotating-role');
  const roles = ['mobile applications.', 'web experiences.', 'useful products.'];
  if (role && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let index = 0;
    window.setInterval(() => {
      role.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(7px)' }], { duration: 180, fill: 'forwards' }).onfinish = () => {
        index = (index + 1) % roles.length;
        role.textContent = roles[index];
        role.animate([{ opacity: 0, transform: 'translateY(-7px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 220, fill: 'forwards' });
      };
    }, 2800);
  }

  // Reading progress indicator.
  const progress = document.querySelector('#scroll-progress');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!progress || ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
      ticking = false;
    });
  }, { passive: true });

  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Contact API uses a same-origin relative path so it works after deployment.
  const contactForm = document.querySelector('#contact-form');
  const formStatus = document.querySelector('#form-status');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async event => {
      event.preventDefault();
      const submitButton = contactForm.querySelector('button[type="submit"]');
      const formData = new FormData(contactForm);
      const payload = Object.fromEntries(formData.entries());
      if (!payload.name.trim() || !payload.email.trim() || !payload.message.trim()) {
        formStatus.textContent = 'Please complete all fields.';
        formStatus.className = 'form-status error';
        return;
      }
      submitButton.disabled = true;
      submitButton.querySelector('span').textContent = 'Sending...';
      formStatus.textContent = 'Sending your message...';
      formStatus.className = 'form-status';
      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Unable to send your message.');
        formStatus.textContent = result.message || 'Thanks! Your message has been sent.';
        formStatus.className = 'form-status success';
        contactForm.reset();
      } catch (error) {
        console.error('Contact form error:', error);
        formStatus.textContent = error.message === 'Failed to fetch'
          ? 'The contact service is unavailable right now. Please try again later.'
          : (error.message || 'Unable to send your message. Please try again.');
        formStatus.className = 'form-status error';
      } finally {
        submitButton.disabled = false;
        submitButton.querySelector('span').textContent = 'Send message';
      }
    });
  }
})();
