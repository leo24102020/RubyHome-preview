(() => {
// Measure the stationary wrapper so movement never feeds back into the pointer offset.
const initHeroMagnet = () => {
  const heroMagnet = document.querySelector('.hero__magnet');
  if (!heroMagnet) return;
  const magneticButton = heroMagnet.querySelector('.hero__button');
  const magneticMedia = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const resetMagneticButton = () => {
    magneticButton.style.removeProperty('--magnet-x');
    magneticButton.style.removeProperty('--magnet-y');
  };
  const handleMagneticMove = (event) => {
    if (!magneticMedia.matches || event.pointerType !== 'mouse' || magneticButton.disabled) return;
    const bounds = heroMagnet.getBoundingClientRect();
    const x = Math.max(-14, Math.min(14, (event.clientX - bounds.left - bounds.width / 2) * .22));
    const y = Math.max(-10, Math.min(10, (event.clientY - bounds.top - bounds.height / 2) * .22));
    magneticButton.style.setProperty('--magnet-x', `${x}px`);
    magneticButton.style.setProperty('--magnet-y', `${y}px`);
  };
  heroMagnet.addEventListener('pointermove', handleMagneticMove);
  heroMagnet.addEventListener('pointerleave', resetMagneticButton);
  heroMagnet.addEventListener('pointercancel', resetMagneticButton);
  magneticButton.addEventListener('click', resetMagneticButton);
  magneticButton.addEventListener('blur', resetMagneticButton);
  magneticMedia.addEventListener('change', resetMagneticButton);
  window.addEventListener('blur', resetMagneticButton);
};

const initHeroTilt = () => {
  const heroVisual = document.querySelector('.hero__visual');
  if (!heroVisual) return;
  const heroImage = heroVisual.querySelector('.hero__image');
  const tiltMedia = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const resetHeroTilt = () => {
    heroImage.style.removeProperty('--hero-tilt-x');
    heroImage.style.removeProperty('--hero-tilt-y');
  };
  const handleHeroTilt = (event) => {
    if (!tiltMedia.matches || event.pointerType !== 'mouse') return;
    const bounds = heroVisual.getBoundingClientRect();
    const horizontal = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
    const vertical = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
    heroImage.style.setProperty('--hero-tilt-x', `${-vertical * 6}deg`);
    heroImage.style.setProperty('--hero-tilt-y', `${horizontal * 6}deg`);
  };
  heroVisual.addEventListener('pointermove', handleHeroTilt);
  heroVisual.addEventListener('pointerleave', resetHeroTilt);
  heroVisual.addEventListener('pointercancel', resetHeroTilt);
  tiltMedia.addEventListener('change', resetHeroTilt);
  window.addEventListener('blur', resetHeroTilt);
};

const initFeaturedParallax = () => {
  const featuredPhoto = document.querySelector('.featured__photo');
  if (!featuredPhoto) return;
  const parallaxImage = featuredPhoto.querySelector('img');
  const parallaxMedia = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const supportsObserver = 'IntersectionObserver' in window;
  let nearViewport = !supportsObserver;
  let active = false;
  let parallaxFrame = 0;
  const updateFeaturedParallax = () => {
    parallaxFrame = 0;
    if (!active) return;
    const bounds = featuredPhoto.getBoundingClientRect();
    const distanceFromCenter = window.innerHeight / 2 - bounds.top - bounds.height / 2;
    const offset = Math.max(-36, Math.min(36, distanceFromCenter * .12));
    parallaxImage.style.setProperty('--featured-parallax', `${offset.toFixed(2)}px`);
  };
  const handleFeaturedParallax = () => {
    if (active && !parallaxFrame) parallaxFrame = window.requestAnimationFrame(updateFeaturedParallax);
  };
  const syncParallaxActivity = () => {
    const enabled = nearViewport && parallaxMedia.matches;
    if (enabled === active) return;
    active = enabled;
    if (active) {
      window.addEventListener('scroll', handleFeaturedParallax, { passive: true });
      updateFeaturedParallax();
    } else {
      window.removeEventListener('scroll', handleFeaturedParallax);
      window.cancelAnimationFrame(parallaxFrame);
      parallaxFrame = 0;
    }
  };
  const handleParallaxMotionChange = () => {
    syncParallaxActivity();
    if (!parallaxMedia.matches) parallaxImage.style.removeProperty('--featured-parallax');
  };
  if (supportsObserver) {
    const observer = new IntersectionObserver(([entry]) => {
      nearViewport = entry.isIntersecting;
      syncParallaxActivity();
    }, { rootMargin: '200px 0px', threshold: 0 });
    observer.observe(featuredPhoto);
  }
  window.addEventListener('resize', handleFeaturedParallax);
  parallaxMedia.addEventListener('change', handleParallaxMotionChange);
  syncParallaxActivity();
};

// Touch feedback complements hover without intercepting clicks or page scrolling.
const initTouchFeedback = () => {
let touchPressedControl = null;
let touchPressedPointer = null;
let touchReleaseTimer = 0;
const clearTouchFeedback = () => {
  window.clearTimeout(touchReleaseTimer);
  touchPressedControl?.classList.remove('is-touch-pressed');
  touchPressedControl?.style.removeProperty('--touch-magnet-x');
  touchPressedControl?.style.removeProperty('--touch-magnet-y');
  touchPressedControl = null;
  touchPressedPointer = null;
};
const updateTouchMagnet = (event) => {
  if (!touchPressedControl?.matches('.hero__button')) return;
  const bounds = touchPressedControl.closest('.hero__magnet').getBoundingClientRect();
  const x = Math.max(-14, Math.min(14, (event.clientX - bounds.left - bounds.width / 2) * .22));
  const y = Math.max(-10, Math.min(10, (event.clientY - bounds.top - bounds.height / 2) * .22));
  touchPressedControl.style.setProperty('--touch-magnet-x', `${x}px`);
  touchPressedControl.style.setProperty('--touch-magnet-y', `${y - 3}px`);
};
const handleTouchPress = (event) => {
  if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
  const control = event.target.closest('button, .request-form__options label');
  if (!control || control.matches(':disabled')) return;
  clearTouchFeedback();
  touchPressedControl = control;
  touchPressedPointer = event.pointerId;
  control.classList.add('is-touch-pressed');
  updateTouchMagnet(event);
};
const handleTouchMove = (event) => {
  if (event.pointerId !== touchPressedPointer) return;
  const bounds = touchPressedControl.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
    clearTouchFeedback();
    return;
  }
  updateTouchMagnet(event);
};
const handleTouchRelease = (event) => {
  if (event.pointerId !== touchPressedPointer) return;
  touchReleaseTimer = window.setTimeout(clearTouchFeedback, 320);
};
const handleTouchCancel = (event) => {
  if (event.pointerId === touchPressedPointer) clearTouchFeedback();
};
document.addEventListener('pointerdown', handleTouchPress, { passive: true });
document.addEventListener('pointermove', handleTouchMove, { passive: true });
document.addEventListener('pointerup', handleTouchRelease, { passive: true });
document.addEventListener('pointercancel', handleTouchCancel, { passive: true });
window.addEventListener('blur', clearTouchFeedback);
};

initHeroMagnet();
initHeroTilt();
initFeaturedParallax();
initTouchFeedback();
})();
