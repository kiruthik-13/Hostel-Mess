/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef8ff',
          100: '#d9f0ff',
          200: '#b7e3ff',
          300: '#83cfff',
          400: '#51a2e9',
          500: '#2f83d6',
          600: '#1e52bb',
          700: '#1a469f',
          800: '#1b3d7e',
          900: '#233763',
        },
        paper: 'rgb(var(--paper) / <alpha-value>)',
        mist: 'rgb(var(--mist) / <alpha-value>)',
        sky: 'rgb(var(--sky) / <alpha-value>)',
        azure: 'rgb(var(--azure) / <alpha-value>)',
        royal: 'rgb(var(--royal) / <alpha-value>)',
        mauve: 'rgb(var(--mauve) / <alpha-value>)',
        coral: 'rgb(var(--coral) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        display: [
          'Iowan Old Style',
          'Palatino Linotype',
          'Book Antiqua',
          'Palatino',
          'Georgia',
          'serif',
        ],
      },
      boxShadow: {
        soft: '0 18px 50px -32px rgba(83, 71, 78, 0.45)',
        lift: '0 24px 60px -30px rgba(30, 82, 187, 0.4)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.35s ease-out both',
        'pop-in': 'pop-in 0.2s ease-out both',
        'slide-in': 'slide-in 0.25s ease-out both',
      },
    },
  },
  plugins: [],
};
