import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        sidebar: '#0f172a',
        'sidebar-text': '#f1f5f9',
        'sidebar-hover': '#1e293b',
        'sidebar-active': '#3b82f6',
        primary: '#3b82f6',
        'primary-dark': '#1e40af',
        'primary-light': '#dbeafe',
        success: '#10b981',
        warning: '#f59e0b',
        error: '#ef4444',
        'error-light': '#fee2e2'
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' }
        }
      },
      animation: {
        shimmer: 'shimmer 2s infinite'
      }
    }
  },
  plugins: []
}

export default config
