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
        ink: { DEFAULT: '#1f2433', soft: '#5b6275' },
        paper: { DEFAULT: '#faf8f4', dark: '#14161d' },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
      },
      borderRadius: { xl2: '1.25rem' },
      boxShadow: { card: '0 1px 2px rgba(20,22,40,.04), 0 4px 16px rgba(20,22,40,.06)' },
    },
  },
  plugins: [],
};
