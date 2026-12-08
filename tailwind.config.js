/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f3f6f9',
          100: '#e6ebf2',
          200: '#c9d6e5',
          300: '#9fb3cd',
          400: '#6f8aaf',
          500: '#4a658c',
          600: '#355076',
          700: '#284060',
          800: '#1e3452',
          900: '#182a42',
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
          'DM Sans',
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
          'DM Sans',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(30, 41, 55, 0.04), 0 6px 16px rgba(30, 41, 55, 0.04)',
        lift: '0 8px 24px rgba(30, 41, 55, 0.1)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.98)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateX(12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out both',
        'fade-up': 'fade-up 0.35s ease-out both',
        'pop-in': 'pop-in 0.18s ease-out both',
        'slide-in': 'slide-in 0.2s ease-out both',
      },
    },
  },
  plugins: [],
};
