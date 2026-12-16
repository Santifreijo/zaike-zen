(() => {
  const backdrop = document.querySelector('.home-page .home-landscape-backdrop');
  if (!backdrop) return;

  const layers = Array.from(backdrop.querySelectorAll('.home-landscape-layer'));
  const sections = Array.from(document.querySelectorAll('.home-page main [data-landscape]'));
  const basePath = backdrop.dataset.landscapeBase;
  const initialLandscape = backdrop.dataset.initialLandscape;

  if (
    layers.length !== 2 ||
    sections.length === 0 ||
    !basePath ||
    !initialLandscape
  ) {
    console.error('La configuración de paisajes de Inicio está incompleta.');
    return;
  }

  const landscapeNames = new Set(sections.map(section => section.dataset.landscape));
  const imageBase = new URL(basePath, document.baseURI);
  const mobileViewport = window.matchMedia('(max-width: 900px)');
  const imageLoads = new Map();
  const landscapePositions = {
    'inicio-amanecer': '62% top',
    'camino-del-practicante': '30% center',
    'como-estabilizar': 'center center',
    'como-profundizar': '62% center',
    contacto: 'center center'
  };

  const imageUrlFor = name => new URL(
    `fondo-${name}-${mobileViewport.matches ? 'mobile' : 'desktop'}.webp`,
    imageBase
  ).href;

  const preloadImage = url => {
    const existingLoad = imageLoads.get(url);
    if (existingLoad) return existingLoad;

    const image = new Image();
    image.decoding = 'async';
    let resolveLoad;
    let rejectLoad;
    const load = new Promise((resolve, reject) => {
      resolveLoad = resolve;
      rejectLoad = reject;
    }).catch(error => {
      imageLoads.delete(url);
      throw error;
    });

    image.addEventListener('load', () => resolveLoad(url), { once: true });
    image.addEventListener('error', () => {
      rejectLoad(new Error(`No se pudo cargar el paisaje ${url}`));
    }, { once: true });

    imageLoads.set(url, load);
    image.src = url;

    if (image.complete) {
      if (image.naturalWidth > 0) {
        resolveLoad(url);
      } else {
        rejectLoad(new Error(`No se pudo cargar el paisaje ${url}`));
      }
    }

    return load;
  };

  let activeLayerIndex = 0;
  let activeLandscape = initialLandscape;
  let activeUrl = imageUrlFor(initialLandscape);
  let requestedLandscape = initialLandscape;
  let requestNumber = 0;

  layers[activeLayerIndex].style.setProperty(
    '--home-landscape-source',
    `url("${activeUrl}")`
  );
  layers[activeLayerIndex].style.setProperty(
    '--home-landscape-position',
    landscapePositions[initialLandscape] || 'center center'
  );

  const activateLandscape = name => {
    if (!landscapeNames.has(name)) {
      console.error(`Paisaje no reconocido en Inicio: ${name}`);
      return;
    }

    requestedLandscape = name;
    const url = imageUrlFor(name);
    if (name === activeLandscape && url === activeUrl) return;

    const currentRequest = ++requestNumber;
    preloadImage(url)
      .then(() => {
        if (currentRequest !== requestNumber || requestedLandscape !== name) return;

        const nextLayerIndex = 1 - activeLayerIndex;
        const nextLayer = layers[nextLayerIndex];
        nextLayer.style.setProperty('--home-landscape-source', `url("${url}")`);
        nextLayer.style.setProperty(
          '--home-landscape-position',
          landscapePositions[name] || 'center center'
        );

        window.requestAnimationFrame(() => {
          if (currentRequest !== requestNumber || requestedLandscape !== name) return;
          nextLayer.classList.add('is-visible');
          layers[activeLayerIndex].classList.remove('is-visible');
          activeLayerIndex = nextLayerIndex;
          activeLandscape = name;
          activeUrl = url;
        });
      })
      .catch(error => console.error(error));
  };

  const preloadObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const name = entry.target.dataset.landscape;
      const url = imageUrlFor(name);
      if (url !== activeUrl) {
        preloadImage(url).catch(error => console.error(error));
      }
      observer.unobserve(entry.target);
    });
  }, {
    rootMargin: `${Math.ceil(window.innerHeight)}px 0px`,
    threshold: 0
  });

  const onActiveSectionsChanged = entries => {
    const intersectingEntries = entries.filter(entry => entry.isIntersecting);
    if (intersectingEntries.length === 0) return;

    const center = intersectingEntries[0].rootBounds
      ? (intersectingEntries[0].rootBounds.top + intersectingEntries[0].rootBounds.bottom) / 2
      : window.innerHeight / 2;
    const closestEntry = intersectingEntries.reduce((closest, entry) => {
      const bounds = entry.boundingClientRect;
      const distance = bounds.top <= center && bounds.bottom >= center
        ? 0
        : Math.min(Math.abs(bounds.top - center), Math.abs(bounds.bottom - center));
      if (!closest || distance < closest.distance) return { entry, distance };
      return closest;
    }, null);

    activateLandscape(closestEntry.entry.target.dataset.landscape);
  };

  sections.forEach(section => {
    preloadObserver.observe(section);
  });

  let activeObserver;
  const observeActiveSections = () => {
    if (activeObserver) activeObserver.disconnect();
    const activeMargin = Math.floor(window.innerHeight * 0.4);
    activeObserver = new IntersectionObserver(onActiveSectionsChanged, {
      rootMargin: `-${activeMargin}px 0px -${activeMargin}px 0px`,
      threshold: 0
    });
    sections.forEach(section => activeObserver.observe(section));
  };
  observeActiveSections();
  window.addEventListener('resize', observeActiveSections, { passive: true });

  const updateLandscapeVariant = () => activateLandscape(requestedLandscape);
  if (mobileViewport.addEventListener) {
    mobileViewport.addEventListener('change', updateLandscapeVariant);
  } else {
    mobileViewport.addListener(updateLandscapeVariant);
  }
})();
