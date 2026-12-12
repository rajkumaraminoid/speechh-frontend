/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: { 50:'#f1f4f9',100:'#dfe5f0',200:'#bfcbe1',300:'#94a6c7',400:'#6580ab',500:'#46608f',600:'#364c75',700:'#2b3c5f',800:'#1f2d4a',900:'#14203a',950:'#0b1426' },
        brand: { 50:'#eef4ff',100:'#d9e6ff',200:'#bcd3ff',300:'#8eb6ff',400:'#598dff',500:'#3366ff',600:'#1f47f5',700:'#1834e1',800:'#192cb6',900:'#1a2d8f' },
        violet: { 50:'#f5f3ff',100:'#ede9fe',200:'#ddd6fe',300:'#c4b5fd',400:'#a78bfa',500:'#8b5cf6',600:'#7c3aed',700:'#6d28d9',800:'#5b21b6',900:'#4c1d95' },
      },
      fontFamily: { sans: ['Inter','Noto Sans Tamil','system-ui','sans-serif'] },
      boxShadow: { card: '0 1px 2px rgba(16,24,40,.04), 0 1px 3px rgba(16,24,40,.06)', pop: '0 12px 32px -8px rgba(16,24,40,.18)' },
    },
  },
  plugins: [],
};
