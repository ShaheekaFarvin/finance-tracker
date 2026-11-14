// Dark (default) or light theme, remembered in the browser.
const KEY = 'theme';

export const getTheme = () => {
  try {
    return localStorage.getItem(KEY) || 'dark';
  } catch {
    return 'dark';
  }
};

export const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* private mode: just skip saving */
  }
};

// Called once before the app renders (avoids a flash of the wrong theme)
export const initTheme = () => {
  document.documentElement.dataset.theme = getTheme();
};