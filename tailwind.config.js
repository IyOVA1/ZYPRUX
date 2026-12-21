/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        obsidian: {
          950: '#09090b',
          900: '#111114',
          850: '#16161b',
          800: '#1f1f26',
          700: '#2d2d37',
        },
      },
    },
  },
  plugins: [],
}
