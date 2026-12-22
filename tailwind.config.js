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
          950: '#050508',
          900: '#0a0a0f',
          850: '#101018',
          800: '#16161f',
          700: '#22222e',
          600: '#2e2e3c',
        },
        zyprux: {
          pink: '#FF2E97',
          violet: '#9B51E0',
          cyan: '#38BDF8',
          magenta: '#E879F9',
        },
      },
      boxShadow: {
        'glow-pink': '0 0 40px -8px rgba(255, 46, 151, 0.35)',
        'glow-violet': '0 0 40px -8px rgba(155, 81, 224, 0.3)',
      },
    },
  },
  plugins: [],
}
