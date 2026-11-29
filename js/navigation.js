(() => {
const menuToggle = document.querySelector('.header__toggle');
const headerMenu = document.querySelector('.header__menu');
const desktopMedia = window.matchMedia('(min-width: 800px)');

const setMenuOpen = (isOpen) => {
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  headerMenu.hidden = !desktopMedia.matches && !isOpen;
};

const handleMenuToggle = () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
};

const handleMenuClick = (event) => {
  if (!event.target.closest('a, button') || desktopMedia.matches) return;

  setMenuOpen(false);
  handleHeaderResize();
  menuToggle.focus();
};

const handleKeyDown = (event) => {
  if (event.key !== 'Escape' || menuToggle.getAttribute('aria-expanded') !== 'true') return;

  setMenuOpen(false);
  menuToggle.focus();
};

const handleViewportChange = () => {
  const menuHasFocus = headerMenu.contains(document.activeElement);
  const toggleHasFocus = document.activeElement === menuToggle;

  menuToggle.hidden = desktopMedia.matches;
  setMenuOpen(false);

  if (!desktopMedia.matches && menuHasFocus) menuToggle.focus();
  if (desktopMedia.matches && toggleHasFocus) headerMenu.querySelector('a').focus();
};

if (menuToggle && headerMenu) {
  menuToggle.addEventListener('click', handleMenuToggle);
  headerMenu.addEventListener('click', handleMenuClick);
  document.addEventListener('keydown', handleKeyDown);
  desktopMedia.addEventListener('change', handleViewportChange);
  handleViewportChange();
}

const header = document.querySelector('.header');
const navigationLinks = [...document.querySelectorAll('.header__link[href^="#"]')];
const navigationSections = navigationLinks
  .map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }))
  .filter(({ section }) => section);
let navigationFrame = 0;

const updateActiveSection = () => {
  navigationFrame = 0;
  if (!navigationSections.length) return;
  const activationLine = (header?.getBoundingClientRect().bottom || 0) + 24;
  let activeLink = navigationSections[0].link;
  for (const { link, section } of navigationSections) {
    if (section.getBoundingClientRect().top > activationLine) break;
    activeLink = link;
  }
  navigationLinks.forEach((link) => {
    if (link === activeLink) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
};

const handleSectionScroll = () => {
  if (!navigationFrame) navigationFrame = window.requestAnimationFrame(updateActiveSection);
};
const handleHeaderResize = () => {
  document.documentElement.style.setProperty('--header-height', `${header.getBoundingClientRect().height}px`);
  if (navigationSections.length) handleSectionScroll();
};
if (header) {
  handleHeaderResize();
  if ('ResizeObserver' in window) new ResizeObserver(handleHeaderResize).observe(header);
  else window.addEventListener('resize', handleHeaderResize);
}
if (navigationSections.length) {
  window.addEventListener('scroll', handleSectionScroll, { passive: true });
  window.addEventListener('resize', handleSectionScroll);
  window.addEventListener('load', handleSectionScroll);
  window.addEventListener('hashchange', handleSectionScroll);
  updateActiveSection();
}
})();
