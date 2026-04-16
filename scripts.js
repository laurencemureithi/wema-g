
(function () {
  const root = document.documentElement;
  const body = document.body;
  const page = body.dataset.page;

  const navToggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');
  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  const themeToggle = document.querySelector('[data-theme-toggle]');
  const themeLabel = document.querySelector('[data-theme-label]');
  const safeStorage = {
    get(key) {
      try { return window.localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, value); } catch {}
    }
  };

  function systemTheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    if (themeLabel) themeLabel.textContent = theme === 'dark' ? 'Light' : 'Dark';
  }

  const savedTheme = safeStorage.get('wema-theme');
  applyTheme(savedTheme || systemTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      safeStorage.set('wema-theme', next);
    });
  }

  document.querySelectorAll('.nav-link[data-page-link]').forEach(link => {
    if (link.dataset.pageLink === page) link.classList.add('is-active');
  });

  document.querySelectorAll('[data-booking-form]').forEach(form => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const phone = String(data.get('phone') || '').trim();
      const date = String(data.get('date') || '').trim();
      const type = String(data.get('eventType') || '').trim();
      const guests = String(data.get('guests') || '').trim();
      const notes = String(data.get('notes') || '').trim();

      if (!name || !email || !date || !type) {
        window.alert('Please fill in your name, email, event type and date first.');
        return;
      }

      const subject = encodeURIComponent(`Wema Gardens booking enquiry - ${type} - ${date}`);
      const bodyLines = [
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone || 'Not provided'}`,
        `Event type: ${type}`,
        `Expected guests: ${guests || 'Not provided'}`,
        `Preferred date: ${date}`,
        '',
        'Event notes:',
        notes || 'No additional notes'
      ];
      const mailto = `mailto:info@wemagardens.co.ke?subject=${subject}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
      window.location.href = mailto;
    });
  });

  const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
  const galleryItems = Array.from(document.querySelectorAll('[data-gallery-item]'));

  function applyFilter(filter) {
    filterButtons.forEach(btn => btn.classList.toggle('is-active', btn.dataset.filter === filter));
    galleryItems.forEach(item => {
      const show = filter === 'all' || item.dataset.category === filter;
      item.hidden = !show;
    });
  }

  filterButtons.forEach(btn => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));

  const lightbox = document.querySelector('[data-lightbox]');
  const lightboxImage = document.querySelector('[data-lightbox-image]');
  const lightboxTitle = document.querySelector('[data-lightbox-title]');
  const lightboxMeta = document.querySelector('[data-lightbox-meta]');
  const prevBtn = document.querySelector('[data-lightbox-prev]');
  const nextBtn = document.querySelector('[data-lightbox-next]');
  const closeBtn = document.querySelector('[data-lightbox-close]');
  const lightboxButtons = Array.from(document.querySelectorAll('[data-lightbox-button]'));
  let currentIndex = 0;

  function visibleButtons() {
    return lightboxButtons.filter(btn => !btn.closest('[data-gallery-item]').hidden);
  }

  function openLightbox(index) {
    const items = visibleButtons();
    if (!items.length || !lightbox || !lightboxImage) return;
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];
    lightboxImage.src = item.dataset.image;
    lightboxImage.alt = item.dataset.title || 'Gallery image';
    if (lightboxTitle) lightboxTitle.textContent = item.dataset.title || 'Gallery moment';
    if (lightboxMeta) lightboxMeta.textContent = item.dataset.meta || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function moveLightbox(step) {
    const items = visibleButtons();
    if (!items.length) return;
    openLightbox(currentIndex + step);
  }

  lightboxButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      const items = visibleButtons();
      const visibleIndex = items.indexOf(btn);
      openLightbox(visibleIndex === -1 ? index : visibleIndex);
    });
  });

  if (prevBtn) prevBtn.addEventListener('click', () => moveLightbox(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => moveLightbox(1));
  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowRight') moveLightbox(1);
    if (event.key === 'ArrowLeft') moveLightbox(-1);
  });
})();
