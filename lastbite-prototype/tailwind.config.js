/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          forest: '#176B45',
          primary: '#228B57',
          light: '#EAF5ED',
        },
        surface: {
          bg: '#F8FAF7',
          card: '#FFFFFF',
        },
        ink: {
          navy: '#172B2A',
          muted: '#6B7280',
        },
        accent: {
          orange: '#F4A340',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(23, 43, 42, 0.06)',
        card: '0 6px 24px -6px rgba(23, 43, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
