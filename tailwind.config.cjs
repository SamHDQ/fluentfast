/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#202020',
          sidebar: '#1b1b1b',
          card: '#2b2b2b',
          hover: '#333333',
          border: '#3a3a3a'
        },
        accent: {
          DEFAULT: '#60cdff',
          strong: '#0078d4'
        },
        ear: '#60cdff',
        phrases: '#a78bfa',
        speak: '#34d399'
      },
      fontFamily: {
        sans: ['"Segoe UI Variable"', '"Segoe UI"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}
