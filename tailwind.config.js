/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'rgb(var(--primary) / <alpha-value>)',
          container: 'rgb(var(--primary-container) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'rgb(var(--secondary) / <alpha-value>)',
          container: 'rgb(var(--secondary-container) / <alpha-value>)',
        },
        surface: {
          DEFAULT: 'rgb(var(--surface) / <alpha-value>)',
          variant: 'rgb(var(--surface-variant) / <alpha-value>)',
          'container-low': 'rgb(var(--surface-container-low) / <alpha-value>)',
          'container-high': 'rgb(var(--surface-container-high) / <alpha-value>)',
          'container-highest': 'rgb(var(--surface-container-highest) / <alpha-value>)',
          'container-lowest': 'rgb(var(--surface-container-lowest) / <alpha-value>)',
          dim: 'rgb(var(--surface-dim) / <alpha-value>)',
        },
        error: {
          DEFAULT: 'rgb(var(--error) / <alpha-value>)',
          container: 'rgb(var(--error-container) / <alpha-value>)',
        },
        background: 'rgb(var(--background) / <alpha-value>)',
        on_surface: 'rgb(var(--on-surface) / <alpha-value>)',
        on_surface_variant: 'rgb(var(--on-surface-variant) / <alpha-value>)',
        outline: {
          DEFAULT: 'rgb(var(--outline) / <alpha-value>)',
          variant: 'rgb(var(--outline-variant) / <alpha-value>)',
        },
        on_primary: 'rgb(var(--on-primary) / <alpha-value>)',
        on_primary_container: 'rgb(var(--on-primary-container) / <alpha-value>)',
        on_error: 'rgb(var(--on-error) / <alpha-value>)',
        on_error_container: 'rgb(var(--on-error-container) / <alpha-value>)',
        on_secondary: 'rgb(var(--on-secondary) / <alpha-value>)',
        on_secondary_container: 'rgb(var(--on-secondary-container) / <alpha-value>)',
      },
      fontFamily: {
        headline: ['var(--font-headline)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        label: ['var(--font-label)', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'spin-slow': 'spin 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
