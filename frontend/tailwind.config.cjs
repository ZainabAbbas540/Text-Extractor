/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      animation: {
        'blob': 'blob 7s infinite',
        'in': 'in 0.2s ease-out',
        'slide-in-from-right-full': 'slide-in-from-right-full 0.3s ease-out',
      },
      keyframes: {
        // ... keyframes content
      },
    },
  },
  plugins: [],
};