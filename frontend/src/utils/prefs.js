// Small choices remembered in this browser
export const getPref = (key, fallback) => {
  try {
    const value = localStorage.getItem(`finora.${key}`);
    return value === null ? fallback : value === 'true';
  } catch {
    return fallback;
  }
};

export const setPref = (key, value) => {
  try {
    localStorage.setItem(`finora.${key}`, String(value));
  } catch {
    /* storage blocked: the choice lasts until reload */
  }
};
