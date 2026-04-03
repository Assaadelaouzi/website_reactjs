/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand': {
          'primary': 'var(--color-primary)',
          'secondary': 'var(--color-secondary)',
          'accent': 'var(--color-accent)',
        },
        'light': {
          'background': 'var(--light-background)',
          'card': 'var(--light-card)',
          'text-primary': 'var(--light-text)',
          'text-secondary': 'var(--light-textSecondary)',
        },
        'dark': {
          'background': 'var(--dark-background)',
          'card': 'var(--dark-card)',
          'text-primary': 'var(--dark-text)',
          'text-secondary': 'var(--dark-textSecondary)',
          'navbar-bg': 'rgba(10, 21, 42, 0.85)',
        },
        'text': {
          'primary': 'var(--color-text)',
          'secondary': 'var(--color-textSecondary)',
          'muted': 'var(--color-textMuted)',
        },
        'border': {
          'light': 'rgba(var(--color-primary-rgb), 0.1)',
          'dark': 'rgba(var(--color-primary-rgb), 0.2)',
        }
      },
      backgroundColor: {
        'main': 'var(--color-background)',
        'card': 'var(--color-card)',
      },
      textColor: {
        'main': 'var(--color-text)',
        'dim': 'var(--color-textSecondary)',
      },
      fontFamily: {
        'body': ['Inter', 'sans-serif'],
        'heading': ['Outfit', 'sans-serif'],
      },
      backgroundImage: {
        'brand-gradient': 'var(--brand-gradient)',
        'blue-gradient': 'var(--blue-gradient)',
      },
    },
  },
  plugins: [],
}
