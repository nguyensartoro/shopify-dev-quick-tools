/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{ts,tsx,html}'],
  theme: {
    extend: {
      colors: {
        sdt: {
          bg: '#111827',
          accent: '#95BF47',
        },
      },
    },
  },
  plugins: [],
};
