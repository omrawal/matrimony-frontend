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
        'primary-light': '#FEF3F2',
        gold: '#B8860B',
        'gold-light': '#FEF9E7',
        'gold-500': '#D4A017',
        'gold-600': '#B8860B',
        'gold-700': '#8C6708',
        'gold-dark': '#6E5006',
        cream: '#FDFBF7',
        'cream-dark': '#F5F0E8',
        text: '#1C1917',
        'text-muted': '#78716C',
        border: '#E7E5E4',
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