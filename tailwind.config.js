/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: '#2c322e',
        'forest-light': '#38403b',
        blush: '#fff2f2',
        'blush-soft': '#fff0f0',
        'blush-card': '#fff7f7',
        'blush-border': '#e6d8d7',
        ink: '#2d2422',
        'ink-soft': '#5d5350',
        'ink-muted': '#8a7f7c',
        orangeboy: '#d96a27',
      },
      fontFamily: {
        serif: ['"Newsreader"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Assistant"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee 32s linear infinite',
      },
    },
  },
  plugins: [],
}
