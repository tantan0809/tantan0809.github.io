const root = document.documentElement;
const system = window.matchMedia('(prefers-color-scheme: dark)');
let preference = root.dataset.themePreference ?? 'system';
function applyTheme(): void {
  const theme = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
  root.dataset.theme = theme; root.dataset.themePreference = preference;
  root.style.colorScheme = theme;
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach(button => {
    button.hidden = false;
    button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  });
  document.querySelectorAll<HTMLElement>('[data-theme-preference-label]').forEach(label => {
    label.textContent = preference === 'system' ? 'Following system preference' : 'Using ' + theme + ' preference';
  });
}
document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach(button => {
  button.addEventListener('click', () => {
    preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('portfolio-theme', preference); } catch {}
    applyTheme();
  });
});
document.querySelectorAll<HTMLButtonElement>('[data-theme-system]').forEach(button => {
  button.addEventListener('click', () => {
    preference = 'system';
    try { localStorage.removeItem('portfolio-theme'); } catch {}
    applyTheme();
  });
});
system.addEventListener('change', () => { if (preference === 'system') applyTheme(); });
applyTheme();

document.querySelectorAll<HTMLDetailsElement>('[data-mobile-menu]').forEach(menu => {
  const control = menu.querySelector<HTMLElement>('summary');
  function close(restore: boolean): void { menu.open = false; if (restore) control?.focus(); }
  menu.addEventListener('toggle', () => {
    control?.setAttribute('aria-expanded', String(menu.open));
    control?.setAttribute('aria-label', menu.open ? 'Close navigation' : 'Open navigation');
  });
  menu.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.open) { event.preventDefault(); close(true); } });
  menu.querySelectorAll<HTMLAnchorElement>('a').forEach(link => {
    link.addEventListener('click', () => {
      close(false);
      const hash = new URL(link.href).hash;
      if (hash) document.getElementById(hash.slice(1))?.focus({ preventScroll: true });
    });
  });
  document.addEventListener('click', event => { if (menu.open && !menu.contains(event.target as Node)) close(false); });
  menu.addEventListener('focusout', event => {
    if (event.relatedTarget instanceof Node && !menu.contains(event.relatedTarget)) close(false);
  });
  const desktop = window.matchMedia('(min-width: 48rem)');
  desktop.addEventListener('change', () => {
    if (desktop.matches && menu.open) {
      const contained = menu.contains(document.activeElement);
      close(false);
      if (contained) document.querySelector<HTMLElement>('[data-brand-link]')?.focus();
    }
  });
});
