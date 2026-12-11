const mobileToggle = document.querySelector('.site-nav__toggle');
const mobilePanel = document.querySelector('.site-nav__mobile');

if (mobileToggle && mobilePanel) {
  document.documentElement.classList.add('js');

  const closeMobileMenu = (restoreFocus) => {
    mobilePanel.classList.remove('is-open');
    mobileToggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus) mobileToggle.focus();
  };

  mobileToggle.addEventListener('click', () => {
    const isOpen = mobilePanel.classList.toggle('is-open');
    mobileToggle.setAttribute('aria-expanded', String(isOpen));
  });

  mobilePanel.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMobileMenu(false));
  });

  document.addEventListener('click', (event) => {
    if (!mobilePanel.classList.contains('is-open')) return;
    if (mobilePanel.contains(event.target) || mobileToggle.contains(event.target)) return;
    closeMobileMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;

    const openDropdowns = document.querySelectorAll('.site-nav__dropdown[open]');
    openDropdowns.forEach((dropdown) => {
      dropdown.removeAttribute('open');
    });

    if (mobilePanel.classList.contains('is-open')) {
      closeMobileMenu(true);
    } else if (openDropdowns.length) {
      openDropdowns[0].querySelector('summary').focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1040) closeMobileMenu(false);
  });
}
