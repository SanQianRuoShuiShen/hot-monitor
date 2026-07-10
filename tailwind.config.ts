import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        platform: {
          weibo: '#ff6b35',
          zhihu: '#0084ff',
          bilibili: '#fb7299',
          douyin: '#25f4ee',
          juejin: '#1e80ff',
          hackernews: '#ff6600',
        },
        neon: {
          cyan: '#00ffff',
          magenta: '#ff00ff',
          amber: '#ffaa00',
        },
        space: {
          900: '#000005',
          800: '#0a0a1a',
          700: '#12122a',
          600: '#1a1a3a',
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'breath': 'breath 4s ease-in-out infinite',
        'radar-sweep': 'radar-sweep 8s linear infinite',
        'fade-in': 'fade-in 0.5s ease-out',
      },
      keyframes: {
        breath: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.8' },
          '50%': { transform: 'scale(1.05)', opacity: '1' },
        },
        'radar-sweep': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
