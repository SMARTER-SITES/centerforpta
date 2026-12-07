import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        primary: '#2f594f',
        accent: '#e3c79a',
        cream: '#f3f0e9',
        // Calm "sage garden" palette (homepage redesign, Dec 2026)
        forest: { DEFAULT: '#2f594f', deep: '#1f3c35' },
        sage: { DEFAULT: '#7fa392', soft: '#c9dad0' },
        mist: '#edf3ef',
        linen: '#f8f5ef',
        sand: '#e3c79a',
        ink: '#1d2a26',
        muted: '#5b6a65',
        line: '#dfe7e2',
      },
      borderRadius: {
        '4xl': '30px',
        '5xl': '55px',
      },
      animation: {
        blob: 'blob 7s infinite',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      },
    },
  },
  plugins: [
    typography
  ],
};
