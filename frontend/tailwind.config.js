/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9f4',
          100: '#dcf2e4',
          200: '#bae5cd',
          300: '#8cd3ad',
          400: '#5abb88',
          500: '#3a9f6c',
          600: '#2a8157',
          700: '#236647',
          800: '#1e5139',
          900: '#1a4330',
        },
        beige: {
          50: '#faf8f5',
          100: '#f5f1ea',
          200: '#ebe4d5',
          300: '#dfd3ba',
          400: '#d1bf9a',
          500: '#c5ab7e',
          600: '#b89768',
          700: '#9a7c56',
          800: '#7d6449',
          900: '#66523d',
        },
        'dark-green': {
          DEFAULT: '#1a4330',
          light: '#236647',
          dark: '#0f2a1f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
