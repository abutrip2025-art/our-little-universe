/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#080507',
        velvet: '#120a0e',
        burgundy: {
          950: '#240710',
          900: '#3d0b1a',
          800: '#5c1127',
          700: '#7d1835',
          600: '#9e2346',
        },
        blush: {
          100: '#fdf2f4',
          200: '#fbe2e7',
          300: '#f4c2cc',
          400: '#eb9eae',
        },
        rosegold: {
          200: '#f2d3c4',
          300: '#e6b8a2',
          400: '#d49b8c',
          500: '#b76e79',
          600: '#96545f',
        },
        cream: {
          50: '#fdfaf6',
          100: '#faf3ec',
          200: '#f2e4d6',
          300: '#e5cdb8',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        script: ['"Great Vibes"', 'cursive'],
      },
      boxShadow: {
        glow: '0 0 40px rgba(212, 155, 140, 0.16)',
        burgundy: '0 20px 60px rgba(61, 11, 26, 0.45)',
      },
      backgroundImage: {
        'radial-romance':
          'radial-gradient(ellipse at top, rgba(92, 17, 39, 0.35), rgba(8, 5, 7, 0.96) 70%)',
      },
    },
  },
  plugins: [],
};
