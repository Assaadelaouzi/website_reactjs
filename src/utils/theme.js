export const applyTheme = (themeValue) => {
  const html = document.documentElement;
  if (themeValue === 'dark') {
    html.classList.add('dark');
  } else {
    html.classList.remove('dark');
  }
  localStorage.setItem('alphavest-theme', themeValue);
};