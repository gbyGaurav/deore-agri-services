/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        agri: {
          50: '#f0f9f3',
          100: '#dcf1e3',
          200: '#bee3cc',
          300: '#91ceab',
          400: '#5fb384',
          500: '#389765',
          600: '#287950',
          700: '#226042',
          800: '#1e4e37',
          900: '#1b4332', // Dark forest green
          950: '#0d251c',
        },
        earth: {
          50: '#fbf8f4',
          100: '#f6f0e6',
          200: '#ecdec9',
          300: '#dec4a2',
          400: '#cca378',
          500: '#be8756',
          600: '#a76d45',
          700: '#87533a',
          800: '#6f4433',
          900: '#5c3a2c',
        },
        cream: {
          50: '#fdfcf9',
          100: '#faf7ef',
          200: '#f4ede0',
          300: '#ebdeca',
        },
        amberGold: {
          400: '#f7b944',
          500: '#e59e19',
          600: '#c67d0c',
        }
      },
      fontFamily: {
        devanagari: ['"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        sans: ['"Noto Sans Devanagari"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(27, 67, 50, 0.08)',
        'card': '0 10px 25px -3px rgba(27, 67, 50, 0.1), 0 4px 6px -2px rgba(27, 67, 50, 0.05)',
        'lift': '0 20px 30px -10px rgba(27, 67, 50, 0.15)',
      }
    },
  },
  plugins: [],
};
