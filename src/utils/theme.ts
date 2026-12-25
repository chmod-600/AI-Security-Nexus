export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'nexus-theme';

/** Only the two known values are accepted; anything else in storage is ignored. */
export const parseTheme = (value: unknown): Theme | null =>
  value === 'light' || value === 'dark' ? value : null;

export const currentTheme = (): Theme =>
  parseTheme(document.documentElement.dataset.theme) ?? 'light';

export const applyTheme = (theme: Theme): void => {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage unavailable (private mode): the choice lasts for this page only.
  }
};
