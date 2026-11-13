/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f3f7f4',
          100: '#e3ece6',
          200: '#c5d8cc',
          300: '#98b8a4',
          400: '#668f76',
          500: '#437259',
          600: '#2F5A43',
          700: '#244734',
          800: '#1C3829',
          900: '#14291E',
        },
        wood: {
          50: '#fbf6f0',
          100: '#f5ead9',
          200: '#ead2ae',
          300: '#dcb27c',
          400: '#cc9159',
          500: '#b87540',
          600: '#9a5d33',
          700: '#7d4a2b',
          800: '#66402a',
          900: '#55361f',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.8s ease-out both',
      },
    },
  },
  plugins: [],
};
