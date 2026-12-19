/** @type {import('tailwindcss').Config} */
// Todos los colores salen de variables CSS (src/index.css) para poder cambiar de tema.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: v('surface'),
          sidebar: v('sidebar'),
          card: v('card'),
          hover: v('hover'),
          border: v('border')
        },
        neutral: {
          100: v('text-1'),
          300: v('text-2'),
          400: v('text-3'),
          500: v('text-4'),
          600: v('text-5')
        },
        accent: { DEFAULT: v('accent'), strong: v('accent-strong') },
        ear: v('ear'),
        phrases: v('phrases'),
        speak: v('speak'),
        ok: v('ok'),
        warn: v('warn'),
        bad: v('bad')
      },
      fontFamily: {
        sans: ['"Segoe UI Variable"', '"Segoe UI"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}
