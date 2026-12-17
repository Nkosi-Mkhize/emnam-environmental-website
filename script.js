(() => {
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const slides = [...document.querySelectorAll('.hero-slide')];
  const currentSlide = document.querySelector('#current-slide');
  const pauseButton = document.querySelector('.slider-pause');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = 0;
  let timer;
  let paused = reducedMotion.matches || document.hidden;
  let startX = null;

  const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 30);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    navMenu.classList.toggle('is-open', !isOpen);
  });

  navMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    navMenu.classList.remove('is-open');
  }));

  const showSlide = (nextIndex) => {
    activeIndex = (nextIndex + slides.length) % slides.length;
    slides.forEach((slide, index) => {
      slide.classList.toggle('is-active', index === activeIndex);
      slide.setAttribute('aria-hidden', String(index !== activeIndex));
    });
    currentSlide.textContent = String(activeIndex + 1).padStart(2, '0');
  };

  const stopTimer = () => {
    window.clearInterval(timer);
    timer = undefined;
  };
  const startTimer = () => {
    stopTimer();
    if (!paused && !document.hidden && slides.length > 1) {
      timer = window.setInterval(() => showSlide(activeIndex + 1), 7000);
    }
  };
  const setPaused = (value) => {
    paused = value;
    pauseButton.textContent = paused ? '▶' : 'Ⅱ';
    pauseButton.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    startTimer();
  };

  showSlide(0);
  if (reducedMotion.matches) setPaused(true);
  else startTimer();

  document.querySelectorAll('.slider-arrow').forEach((button) => button.addEventListener('click', () => {
    showSlide(activeIndex + (button.dataset.direction === 'next' ? 1 : -1));
    setPaused(true);
  }));
  pauseButton.addEventListener('click', () => setPaused(!paused));
  document.addEventListener('visibilitychange', () => startTimer());
  reducedMotion.addEventListener?.('change', (event) => setPaused(event.matches));

  const hero = document.querySelector('.hero');
  hero.addEventListener('pointerdown', (event) => { startX = event.clientX; }, { passive: true });
  hero.addEventListener('pointerup', (event) => {
    if (startX === null || Math.abs(event.clientX - startX) < 55) return;
    showSlide(activeIndex + (event.clientX < startX ? 1 : -1));
    setPaused(true);
    startX = null;
  }, { passive: true });
  hero.addEventListener('pointercancel', () => { startX = null; }, { passive: true });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
  } else {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
  }

  document.querySelector('#year').textContent = new Date().getFullYear();
})();
