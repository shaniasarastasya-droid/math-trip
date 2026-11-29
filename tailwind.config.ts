import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: [
    './app/**/*.{vue,ts,tsx}',
    './shared/**/*.{vue,ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Nunito', 'Comic Sans MS', 'cursive', 'sans-serif'],
        body: ['Nunito', 'sans-serif'],
      },
      colors: {
        // Harmonious cheerful kid-friendly palette (full scales for rich contrast)
        sky: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
        },
        coral: {
          50: '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
          700: '#be123c',
          800: '#9f1239',
        },
        mint: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
        },
        sunny: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#eab308',
          600: '#ca8a04',
          700: '#a16207',
          800: '#854d0e',
        },
        grape: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
        },
      },
      animation: {
        'bounce-slow': 'bounce 2.4s ease-in-out infinite',
        'wiggle': 'wiggle 0.55s ease-in-out infinite',
        'wiggle-once': 'wiggleOnce 0.55s ease-in-out',
        'float': 'float 3.4s ease-in-out infinite',
        'float-gentle': 'floatGentle 3.8s ease-in-out infinite',
        'float-slow': 'floatSlow 5.2s ease-in-out infinite',
        'pop': 'pop 0.32s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'slide-up': 'slideUp 0.38s ease-out',
        'sparkle': 'sparkle 1.8s ease-in-out infinite',
        'shake': 'shake 0.42s ease-in-out',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-4deg)' },
          '50%': { transform: 'rotate(4deg)' },
        },
        wiggleOnce: {
          '0%, 100%': { transform: 'rotate(0deg) scale(1)' },
          '20%': { transform: 'rotate(-8deg) scale(1.1)' },
          '50%': { transform: 'rotate(8deg) scale(1.12)' },
          '75%': { transform: 'rotate(-4deg) scale(1.05)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        floatGentle: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-8px) rotate(1.5deg)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
          '50%': { transform: 'translateY(-12px) translateX(4px)' },
        },
        pop: {
          '0%': { transform: 'scale(0.84)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        sparkle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.6', transform: 'scale(1.18)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-6px)' },
          '40%, 80%': { transform: 'translateX(6px)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
