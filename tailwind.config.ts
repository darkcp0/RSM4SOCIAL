import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#141414',
        panel: '#1a1a1a',
        card: '#1F1F1F',
        brand: '#E50914',
        muted: '#9CA3AF',
      },
      fontFamily: { sans: ['var(--font-tajawal)', 'system-ui', 'sans-serif'] },
      keyframes: {
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: { fadeUp: 'fadeUp .45s cubic-bezier(.22,.61,.36,1) both' },
    },
  },
  plugins: [],
};
export default config;
