/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#FAFAF7',
        card: '#FFFFFF',
        sidebar: '#F4F2FF',
        hover: '#F0EDFF',
        primary: {
          DEFAULT: '#7B6FE8',
          light: '#EAE7FF',
          dark: '#5A4FCC',
        },
        coral: {
          DEFAULT: '#FF8C7A',
          dark: '#CC3A2A',
        },
        amber: {
          DEFAULT: '#FFB347',
          dark: '#CC7A00',
        },
        green: {
          DEFAULT: '#6BCB77',
          dark: '#1A7A30',
        },
        teal: '#4ECDC4',
        text: {
          heading: '#1A1635',
          body: '#4A4560',
          muted: '#9B97B2',
        },
        border: '#E8E5F5',
      },
      fontFamily: {
        sans: ['"Nunito"', 'sans-serif'],
        display: ['"Playfair Display"', 'serif'],
      },
      borderRadius: {
        'sm': '8px',
        'md': '14px',
        'lg': '20px',
        'pill': '999px',
      },
      boxShadow: {
        'sm': '0 2px 8px rgba(123, 111, 232, 0.06)',
        'md': '0 4px 24px rgba(123, 111, 232, 0.10)',
      },
    },
  },
  plugins: [],
}
