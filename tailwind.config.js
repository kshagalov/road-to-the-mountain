/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      fontFamily: {
        sans: ['ui-rounded', '"SF Pro Rounded"', '"Nunito"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ember: {
          50: '#fff7ed',
          100: '#ffedd5',
          300: '#fdba8c',
          400: '#fb9a63',
          500: '#f47c45',
          600: '#e0632d',
        },
      },
    },
  },
  plugins: [],
}
