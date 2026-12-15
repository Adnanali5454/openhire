import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        openhire: {
          primary: '#1A2940',
          dark: '#0F1C2E',
          gold: '#F5B705',
          light: '#F3F4F6',
          border: '#2D3F55',
          navy: '#1A2940',
          'navy-light': '#243550',
        },
        background: '#10141a',
        'surface-container-lowest': '#0a0e14',
        'surface-container-low': '#181c22',
        'surface-container': '#1c2026',
        'surface-container-high': '#262a31',
        'surface-container-highest': '#31353c',
        'on-surface': '#dfe2eb',
        'on-background': '#dfe2eb',
        'on-surface-variant': '#bac9cc',
        'outline-variant': '#3b494c',
        'surface-bright': '#353940',
        primary: '#00E5FF',
        'primary-container': '#00e5ff',
        'primary-fixed': '#9cf0ff',
        'primary-fixed-dim': '#00daf3',
        'on-primary-fixed': '#001f24',
        secondary: '#d1bcff',
        'secondary-container': '#7000ff',
        tertiary: '#ffe6f4',
        'tertiary-container': '#ffbceb',
        error: '#ffb4ab',
        outline: '#849396',
      },
      fontFamily: {
        headline: ['Space Grotesk', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        label: ['Manrope', 'sans-serif'],
      },
      borderRadius: {
        xl: '0.75rem',
      },
    },
  },
  plugins: [],
};

export default config;
