/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,ts}'],
  theme: {
    extend: {
      colors: {
        page: '#0A0A0B',
        surface: '#141416',
        'surface-alt': '#1C1C1F',
        line: '#222226',
        heading: '#F5F5F7',
        body: '#D1D1D6',
        muted: '#8E8E93',
        accent: '#00D4AA',
        warm: '#FF6B35',
        danger: '#FF3B30',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      maxWidth: {
        content: '1200px',
      },
    },
  },
  plugins: [],
};
