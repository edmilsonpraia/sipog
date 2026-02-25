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
          50: '#fdf8f3',
          100: '#f9ead8',
          200: '#f0d4ad',
          300: '#e4b577',
          400: '#d4882b',
          500: '#b87325',
          600: '#96601f',
          700: '#7a4e1a',
          800: '#5c3317',
          900: '#3d2210',
        },
        gold: {
          400: '#d4882b',
          500: '#c4873b',
          600: '#b07530',
        },
      },
    },
  },
  plugins: [],
}
