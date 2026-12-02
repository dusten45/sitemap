type ThemeMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'theme';
const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

function isThemeMode(value: string | null | undefined): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

function getCurrentTheme(): ThemeMode {
  const fromDataset = document.documentElement.dataset.theme;
  if (isThemeMode(fromDataset)) return fromDataset;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isThemeMode(stored)) return stored;
  } catch {
    // Ignore storage read errors in restricted environments.
  }

  return 'system';
}

function applyTheme(theme: ThemeMode, persist: boolean): void {
  const isDark = theme === 'dark' || (theme === 'system' && mediaQuery.matches);
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.dataset.theme = theme;

  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors in restricted environments.
    }
  }

  const buttons = document.querySelectorAll<HTMLButtonElement>(
    '[data-theme-option]',
  );
  buttons.forEach((button) => {
    const active = button.dataset.themeOption === theme;
    button.setAttribute('aria-pressed', String(active));
    button.dataset.active = String(active);
  });
}

function initThemeSwitcher(): void {
  const initialTheme = getCurrentTheme();
  applyTheme(initialTheme, false);

  const buttons = document.querySelectorAll<HTMLButtonElement>(
    '[data-theme-option]',
  );
  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const next = button.dataset.themeOption;
      if (isThemeMode(next)) {
        applyTheme(next, true);
      }
    });
  });

  mediaQuery.addEventListener('change', () => {
    if (getCurrentTheme() === 'system') {
      applyTheme('system', false);
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      const next: ThemeMode = isThemeMode(event.newValue)
        ? event.newValue
        : 'system';
      applyTheme(next, false);
    }
  });
}

initThemeSwitcher();
