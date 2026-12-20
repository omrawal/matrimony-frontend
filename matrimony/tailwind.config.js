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
        primary: '#7C2D12',
        'primary-dark': '#451A03',
        'primary-light': 'rgb(var(--color-primary-light) / <alpha-value>)',
        gold: '#B8860B',
        'gold-light': '#FEF9E7',
        'gold-500': '#D4A017',
        'gold-600': '#B8860B',
        'gold-700': '#8C6708',
        'gold-dark': '#6E5006',
        cream: 'rgb(var(--color-cream) / <alpha-value>)',
        'cream-dark': 'rgb(var(--color-cream-dark) / <alpha-value>)',
        text: 'rgb(var(--color-text) / <alpha-value>)',
        'text-muted': 'rgb(var(--color-text-muted) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
        success: '#166534',
        error: '#991B1B',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        serif: ['Cormorant Garamond', 'serif'],
      },
      borderRadius: {
        sm: '8px',
        md: '14px',
        lg: '22px',
        xl: '28px',
      },
      boxShadow: {
        card: '0 10px 30px rgba(124, 45, 18, 0.08)',
        premium: '0 20px 40px rgba(124, 45, 18, 0.12)',
        gold: '0 10px 30px rgba(184, 134, 11, 0.2)',
      },
    }
  },
  plugins: [],
}