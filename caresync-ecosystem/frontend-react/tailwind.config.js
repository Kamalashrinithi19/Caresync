/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4A90E2', // Sophisticated Soft Blue
          light: '#E6F0FA',
          dark: '#357ABD',
        },
        action: '#50C878', // Emerald Green for action buttons
        critical: '#FF6B6B',
        moderate: '#FFE66D',
        low: '#95E1D3',
        bgBase: '#FDFCFB', // Off-white warm paper feel
        surface: {
          DEFAULT: 'rgba(255, 255, 255, 0.7)',
          dark: 'rgba(255, 255, 255, 0.9)',
        }
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans: ['Plus Jakarta Sans', 'sans-serif'],
      },
      keyframes: {
        'pulse-dot': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.3)', opacity: '0.6' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        fadeInUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        }
      },
      animation: {
        'pulse-dot': 'pulse-dot 1.5s infinite',
        'shimmer': 'shimmer 1.5s infinite',
        'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
      }
    },
  },
  plugins: [],
}
