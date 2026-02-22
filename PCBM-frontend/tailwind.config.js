/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Vietnamese heritage-inspired palette (Cool Green Theme)
        forest: {
          light: '#10B981',
          DEFAULT: '#059669',
          dark: '#047857',
        },
        bambooGreen: {
          light: '#22C55E',
          DEFAULT: '#16A34A',
          dark: '#15803D',
        },
        teal: {
          light: '#14B8A6',
          DEFAULT: '#0D9488',
          dark: '#0F766E',
        },
        indigo: {
          light: '#6366F1',
          DEFAULT: '#4F46E5',
          dark: '#4338CA',
        },
        paper: '#F0FDF4',
        silk: '#ECFDF5',
        bamboo: '#D1FAE5',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Inter', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        'vietnamese': '0 4px 12px rgba(5, 150, 105, 0.15)',
        'vietnamese-lg': '0 8px 24px rgba(5, 150, 105, 0.25)',
      },
      backgroundImage: {
        'gradient-forest': 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
        'gradient-bamboo': 'linear-gradient(135deg, #16A34A 0%, #22C55E 100%)',
        'gradient-teal': 'linear-gradient(135deg, #0D9488 0%, #14B8A6 100%)',
      },
    },
  },
  plugins: [],
  corePlugins: {
    preflight: false, // Disable to avoid conflicts with MUI
  },
}


