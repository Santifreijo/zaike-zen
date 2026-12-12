document.querySelectorAll('[data-modal-open]').forEach((openButton) => {
  const modalId = openButton.getAttribute('data-modal-open');
  const backdrop = modalId ? document.getElementById(modalId) : null;
  const panel = backdrop ? backdrop.querySelector('[role="dialog"]') : null;
  const closeButton = backdrop ? backdrop.querySelector('[data-modal-close]') : null;

  if (!backdrop || !panel || !closeButton) {
    console.error('No se pudo inicializar la ventana de ampliacion:', modalId);
    return;
  }

  let inertStates = [];
  let focusTimer = null;

  const getBackgroundElements = () => {
    const elements = [];
    let branch = backdrop;

    while (branch.parentElement) {
      const parent = branch.parentElement;
      Array.from(parent.children).forEach((sibling) => {
        if (sibling !== branch) elements.push(sibling);
      });

      if (parent === document.body) break;
      branch = parent;
    }

    return elements;
  };

  const focusCloseButton = () => {
    if (!backdrop.classList.contains('is-open')) return;

    if (focusTimer !== null) {
      window.clearTimeout(focusTimer);
      focusTimer = null;
    }

    if (document.activeElement !== closeButton) closeButton.focus();
  };

  const openModal = () => {
    if (backdrop.classList.contains('is-open')) return;

    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    panel.scrollTop = 0;

    inertStates = getBackgroundElements()
      .map((element) => {
        const wasInert = element.inert;
        element.inert = true;
        return { element, wasInert };
      });

    focusTimer = window.setTimeout(focusCloseButton, 250);
  };

  const closeModal = () => {
    if (!backdrop.classList.contains('is-open')) return;

    if (focusTimer !== null) {
      window.clearTimeout(focusTimer);
      focusTimer = null;
    }

    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    inertStates.forEach(({ element, wasInert }) => {
      element.inert = wasInert;
    });
    inertStates = [];
    openButton.focus();
  };

  openButton.addEventListener('click', openModal);
  closeButton.addEventListener('click', closeModal);

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) closeModal();
  });

  backdrop.addEventListener('transitionend', (event) => {
    if (event.target === backdrop && event.propertyName === 'opacity') focusCloseButton();
  });

  document.addEventListener('keydown', (event) => {
    if (!backdrop.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
      closeModal();
    } else if (event.key === 'Tab') {
      const buttons = Array.from(panel.querySelectorAll('button:not([hidden]):not(:disabled)'));
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
});
