const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const themeLabel = document.querySelector('.theme-label');
const drawer = document.querySelector('.detail-drawer');
const backdrop = document.querySelector('.drawer-backdrop');
const closeButton = document.querySelector('.drawer-close');
const sectionButtons = document.querySelectorAll('[data-drawer-section]');
const drawerContents = document.querySelectorAll('[data-drawer-content]');
const themeStorageKey = 'mohd-kaif-profile-theme';
let lastFocusedElement = null;
let backdropTimer;

function getInitialTheme() {
  try {
    const savedTheme = localStorage.getItem(themeStorageKey);
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
  } catch (error) {
    // Use the system preference if browser storage is unavailable.
  }
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  root.dataset.theme = theme;
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
  themeLabel.textContent = isDark ? 'Light appearance' : 'Dark appearance';
  document.querySelector('meta[name="theme-color"]').content = isDark ? '#11100E' : '#F9F8F6';
}

applyTheme(getInitialTheme());
themeToggle.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
  try {
    localStorage.setItem(themeStorageKey, nextTheme);
  } catch (error) {
    // Theme switching still works for the current page session.
  }
});

function openDrawer(sectionName, trigger) {
  const activeContent = document.querySelector(`[data-drawer-content="${sectionName}"]`);
  if (!activeContent) return;

  lastFocusedElement = trigger;
  drawerContents.forEach((content) => {
    const isActive = content === activeContent;
    content.hidden = !isActive;
    content.setAttribute('aria-hidden', String(!isActive));
  });

  const heading = activeContent.querySelector('h2');
  if (heading) drawer.setAttribute('aria-labelledby', heading.id);
  backdrop.hidden = false;
  clearTimeout(backdropTimer);
  requestAnimationFrame(() => {
    backdrop.classList.add('is-visible');
    drawer.classList.add('is-open');
  });
  drawer.removeAttribute('aria-hidden');
  drawer.inert = false;
  document.body.classList.add('drawer-open');
  closeButton.focus();
}

function closeDrawer() {
  if (!drawer.classList.contains('is-open')) return;
  drawer.classList.remove('is-open');
  backdrop.classList.remove('is-visible');
  drawer.setAttribute('aria-hidden', 'true');
  drawer.inert = true;
  document.body.classList.remove('drawer-open');
  if (lastFocusedElement) lastFocusedElement.focus();
  backdropTimer = window.setTimeout(() => {
    if (!drawer.classList.contains('is-open')) backdrop.hidden = true;
  }, 300);
}

sectionButtons.forEach((button) => {
  button.addEventListener('click', () => openDrawer(button.dataset.drawerSection, button));
});
closeButton.addEventListener('click', closeDrawer);
backdrop.addEventListener('click', closeDrawer);

document.addEventListener('keydown', (event) => {
  if (!drawer.classList.contains('is-open')) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeDrawer();
  } else if (event.key === 'Tab') {
    const focusable = [...drawer.querySelectorAll(
      'a[href], area[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, object, embed, [tabindex]:not([tabindex="-1"])'
    )].filter((element) => {
      if (element.disabled || element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      const style = window.getComputedStyle(element);
      return style.visibility !== 'hidden' && style.display !== 'none' && element.getClientRects().length > 0;
    });

    if (!focusable.length) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const focusIsInside = drawer.contains(document.activeElement);
    if (event.shiftKey && (document.activeElement === first || !focusIsInside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !focusIsInside)) {
      event.preventDefault();
      first.focus();
    }
  }
});
