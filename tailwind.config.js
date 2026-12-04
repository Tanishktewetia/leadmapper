/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F5F4EF',
        line: '#E3E1D9',
        ink: {
          DEFAULT: '#15171C',
          soft: '#3B3F47',
          muted: '#6B6E76',
          faint: '#9A9CA3',
        },
        accent: {
          DEFAULT: '#0B7A57',
          dark: '#07603F',
          soft: '#E4F2EC',
        },
        warn: {
          DEFAULT: '#A35208',
          soft: '#FBEFDF',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        lift: '0 1px 2px rgba(21,23,28,.04), 0 8px 24px -12px rgba(21,23,28,.12)',
      },
    },
  },
  plugins: [],
}
