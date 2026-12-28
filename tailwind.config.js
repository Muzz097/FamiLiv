/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './resources/views/**/*.blade.php',
    './resources/js/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // FamiLiv brand palette
        'midnight': {
          50: '#f0f4f8',
          100: '#d9e3f0',
          200: '#b3c7e1',
          300: '#8dabd2',
          400: '#6a95c3',
          500: '#477fb4', // mid-tone
          600: '#3478d4', // Editorial Blue shifted, keeping as reference
          700: '#102b46', // Midnight Blue
          800: '#0a1f31',
          900: '#05131b',
        },
        'editorial': '#3478D4',
        'forest': '#16785F',
        'mint': '#BDE8D5',
        'paper': '#F4F2EB',
        'warm': '#E8A16C',
        
        // Semantic tokens
        'primary': '#3478D4',
        'success': '#16785F',
        'warning': '#E8A16C',
        'error': '#C1515E',
        'neutral': '#102B46',
      },
      fontFamily: {
        'display': ['Fraunces', 'serif'],
        'sans': ['Manrope', 'sans-serif'],
        'mono': ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
      },
      spacing: {
        'xs': '0.25rem',
        'sm': '0.5rem',
        'md': '1rem',
        'lg': '1.5rem',
        'xl': '2rem',
        '2xl': '3rem',
        '3xl': '4rem',
      },
    },
  },
  plugins: [],
}
