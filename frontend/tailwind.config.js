/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#C8452D',
        accent: '#F2A541',
        cream: '#FFF8F0',
        ink: '#2B1D16',
        muted: '#6B5A50',
        border: {
          DEFAULT: '#F0E2D3',
          strong: '#E6D3BF',
        },
        status: {
          aman: { text: '#1E7A45', bg: '#E3F4EA' },
          menipis: { text: '#8A5A00', bg: '#FFF1CC' },
          habis: { text: '#B3261E', bg: '#FDE4E1' },
          baru: { text: '#1B5FA8', bg: '#E3EEFB' },
        },
        chart: {
          green: '#2E9E5B',
          orange: '#F2A541',
          blue: '#1B5FA8',
          gold: '#C8863A',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      borderRadius: {
        card: '20px',
        btn: '12px',
      },
    },
  },
  plugins: [],
};
