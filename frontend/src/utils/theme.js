// Dark (default) or light, remembered in this browser
const KEY = 'finora.theme';

export const getTheme = () => {
  try {
    return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
};

export const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  window.dispatchEvent(new Event('themechange'));
};

export const saveTheme = (theme) => {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* storage blocked: the choice lasts until reload */
  }
  applyTheme(theme);
};
