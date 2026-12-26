/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#050909',
          alt: '#0B1111',
        },
        accent: {
          DEFAULT: '#FF6A24',
          glow: '#FF4818',
        },
        text: {
          DEFAULT: '#F5F1E9',
          muted: '#929795',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(255, 106, 36, 0.45)',
        'glow-lg': '0 0 60px rgba(255, 72, 24, 0.55)',
      },
    },
  },
  plugins: [],
};
