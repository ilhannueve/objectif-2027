/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        eco: '#5189D5',
        droit: '#9673CE',
        fin: '#D77878',
        coll: '#4CAAA8',
        cg: '#C49B4C',
        logique: '#E6A14E',
        anglais: '#50A88A',
        metho: '#8395AC',
        ink: { DEFAULT: '#1B2B4B', soft: '#5A6A88' },
        paper: { DEFAULT: '#FFFFFF', soft: '#F6F8FC', dark: '#14161d' },
        brand: { DEFAULT: '#2F5BEA', soft: '#EEF3FF', deep: '#1F44C4' },
        line: '#E4E9F2',
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
      },
      borderRadius: { xl2: '1.25rem' },
      boxShadow: { card: '0 1px 2px rgba(27,43,75,.04), 0 6px 20px -8px rgba(27,43,75,.10)' },
    },
  },
  plugins: [],
};
