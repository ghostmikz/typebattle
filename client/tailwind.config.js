/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono:    ['"Share Tech Mono"', 'monospace'],
        vt:      ['VT323', 'monospace'],
        bebas:   ['"Share Tech Mono"', 'monospace'],
        oswald:  ['"Share Tech Mono"', 'monospace'],
        barlow:  ['"Share Tech Mono"', 'monospace'],
        cinzel:  ['"Share Tech Mono"', 'monospace'],
        deco:    ['VT323', 'monospace'],
        crimson: ['"Share Tech Mono"', 'monospace'],
        'mono-t':['"Share Tech Mono"', 'monospace'],
      },
      colors: {
        army: {
          900: '#0d1208', 850: '#0f1509', 800: '#131a0e',
          750: '#172010', 700: '#1e2d10', 600: '#2a3d18',
          500: '#3a5020', 400: '#4a6030', 300: '#5a7040',
          200: '#6a8050', 100: '#8aaa70',
        },
        gold: {
          DEFAULT: '#c9a227', bright: '#f0c040', dim: '#8a6a10',
          dark: '#4a3808', pale: '#e8d080',
        },
        tan:    { DEFAULT: '#c8b890', light: '#e8dcc8', dark: '#8a7a60' },
        danger: { DEFAULT: '#cc3300', bright: '#ff4400', dark: '#881a00', pale: '#ff6633' },
        ops:    { DEFAULT: '#4a8a4a', bright: '#6aaa6a', dark: '#2a5a2a' },
        // Legacy compat
        stone: {
          900: '#0d1208', 800: '#131a0e', 700: '#1e2d10',
          600: '#2a3d18', 500: '#3a5020', 400: '#4a6030',
        },
        blood:     { DEFAULT: '#cc3300', bright: '#ff4400', dark: '#881a00', pale: '#ff6633' },
        parchment: { DEFAULT: '#c8b890', light: '#e8dcc8', dark: '#8a7a60', 50: '#f5f0e8' },
      },
    },
  },
  plugins: [],
};
