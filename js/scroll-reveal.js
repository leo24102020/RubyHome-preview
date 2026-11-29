// Reveal owns its observer, animations and listeners; other effects are independent.
(() => {
  if (!('IntersectionObserver' in window) || typeof Element.prototype.animate !== 'function') return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const elements = [...document.querySelectorAll([
    '.hero__content > *', '.hero__visual', '.partners__title', '.partners__item',
    '.properties__title', '.properties__item', '.featured__title', '.featured__description',
    '.featured__card', '.featured__photo', '.reviews__eyebrow', '.reviews__title', '.reviews__slider',
    '.subscribe__title', '.subscribe__description', '.subscribe__form', '.footer__copyright',
    '.privacy__title', '.privacy__text > *',
  ].join(','))];
  const animations = new Map();
  const delays = new WeakMap();
  const opacities = new WeakMap();
  const groups = new Map();
  let observer = null;
  let previousScroll = window.scrollY;
  let scrollingDown = true;

  elements.forEach((element) => {
    const index = groups.get(element.parentElement) || 0;
    groups.set(element.parentElement, index + 1);
    delays.set(element, Math.min(index % 6, 3) * 90);
    opacities.set(element, getComputedStyle(element).opacity);
  });

  const reveal = (element, immediate = false) => {
    if (!element.classList.contains('scroll-reveal--pending')) return;
    element.classList.remove('scroll-reveal--pending');
    if (immediate || motion.matches || !observer) return;
    animations.get(element)?.cancel();
    const animation = element.animate([
      { opacity: 0, translate: '0 48px' },
      { opacity: opacities.get(element), translate: '0 0' },
    ], { duration: 800, delay: delays.get(element) || 0, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    animations.set(element, animation);
    const cleanup = () => { if (animations.get(element) === animation) animations.delete(element); };
    animation.finished.then(cleanup).catch(cleanup);
  };
  const handleDirection = () => {
    const position = window.scrollY;
    if (position !== previousScroll) scrollingDown = position > previousScroll;
    previousScroll = position;
  };
  const handleFocus = (event) => {
    const pending = event.target.closest('.scroll-reveal--pending');
    if (pending) reveal(pending, true);
    animations.forEach((animation, element) => { if (element.contains(event.target)) animation.finish(); });
  };
  const stopReveal = () => {
    observer?.disconnect();
    observer = null;
    window.removeEventListener('scroll', handleDirection);
    document.removeEventListener('focusin', handleFocus);
    animations.forEach((animation) => animation.cancel());
    animations.clear();
    elements.forEach((element) => element.classList.remove('scroll-reveal--pending'));
  };
  const startReveal = (animateVisible = false) => {
    if (observer || motion.matches) return;
    previousScroll = window.scrollY;
    scrollingDown = true;
    observer = new IntersectionObserver((entries) => {
      if (!observer || motion.matches) return;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          reveal(entry.target, !scrollingDown);
        } else if (entry.boundingClientRect.top >= window.innerHeight && !entry.target.contains(document.activeElement)) {
          animations.get(entry.target)?.cancel();
          entry.target.classList.add('scroll-reveal--pending');
        }
      });
    }, { threshold: 0, rootMargin: '0px' });
    window.addEventListener('scroll', handleDirection, { passive: true });
    document.addEventListener('focusin', handleFocus);
    elements.forEach((element) => {
      const belowViewport = element.getBoundingClientRect().top >= window.innerHeight;
      if ((animateVisible || belowViewport) && !element.contains(document.activeElement)) {
        element.classList.add('scroll-reveal--pending');
      }
      observer.observe(element);
    });
  };
  const handleMotionChange = () => { if (motion.matches) stopReveal(); else startReveal(); };
  motion.addEventListener('change', handleMotionChange);
  startReveal(true);
})();
