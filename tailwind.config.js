/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFF9EE',
        surface: '#FFFFFF',
        gold: '#F2B632',
        amber: {
          DEFAULT: '#E8871E',
          dark: '#B55B06',
          light: '#F7A844',
        },
        brown: {
          DEFAULT: '#4A2A14',
          light: '#6D4325',
          deep: '#361D0D',
        },
        ink: '#1F1A17',
        pepper: '#2B2B2B',
        chilli: '#C0392B',
        leaf: {
          DEFAULT: '#3E9E2A',
          light: '#EAF7E7',
        },
        peach: '#FCE8CF',
      },
      fontFamily: {
        display: ['"Outfit"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '24px',
        input: '14px',
        media: '24px',
        'media-lg': '28px',
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(74, 42, 20, 0.08), 0 4px 12px -4px rgba(74, 42, 20, 0.04)',
        card: '0 14px 36px -12px rgba(74, 42, 20, 0.10), 0 4px 14px -4px rgba(232, 135, 30, 0.06)',
        lift: '0 22px 46px -14px rgba(74, 42, 20, 0.15), 0 8px 20px -6px rgba(232, 135, 30, 0.10)',
        float: '0 26px 50px -16px rgba(74, 42, 20, 0.22)',
      },
      screens: {
        xs: '360px',
      },
    },
  },
  plugins: [],
};
