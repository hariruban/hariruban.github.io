(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
    }));
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  if (reduceMotion) return;
  document.documentElement.classList.add('js-motion');

  const revealTargets = [
    '.section-kicker', '.about-copy', '.portrait-wrap', '.section-heading',
    '.skill-card', '.project-card', '.timeline-item', '.education-panel',
    '.contact-panel', '.footer'
  ];
  const nodes = [...document.querySelectorAll(revealTargets.join(','))];
  nodes.forEach((node, index) => {
    node.classList.add('reveal');
    if (node.matches('.skill-card,.project-card')) {
      node.classList.add('stagger-item');
      node.style.setProperty('--reveal-delay', (index % 4) * 85 + 'ms');
    }
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    nodes.forEach(node => observer.observe(node));
  } else {
    nodes.forEach(node => node.classList.add('is-visible'));
  }

  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
  if ('IntersectionObserver' in window && navLinks.length) {
    const activeObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          const active = link.getAttribute('href') === '#' + entry.target.id;
          link.classList.toggle('active', active);
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(section => activeObserver.observe(section));
  }

  // Subtle pointer response on desktop only; no continuous animation loop.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const art = document.querySelector('.hero-art');
    const core = document.querySelector('.core');
    if (art && core) {
      art.addEventListener('pointermove', event => {
        const rect = art.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        core.style.transform = 'translate(' + (x * 10) + 'px,' + (y * 10) + 'px)';
      });
      art.addEventListener('pointerleave', () => { core.style.transform = ''; });
    }
  }
})();