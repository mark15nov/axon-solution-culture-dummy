/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta Solution Culture
        olive: {
          50: '#f6f7f0',
          100: '#e9ecd8',
          200: '#d4dbb3',
          300: '#b6c285',
          400: '#9aab5f',
          500: '#7e9145',
          600: '#637735', // verde olivo principal
          700: '#4d5c2c',
          800: '#3f4a26',
          900: '#363f23',
        },
        navy: {
          50: '#f0f4f8',
          100: '#dae3ec',
          200: '#bccddc',
          300: '#92aec5',
          400: '#6789a8',
          500: '#4c6e8e',
          600: '#3e5876',
          700: '#1e3a5f', // azul marino principal
          800: '#1a2f4a',
          900: '#172741',
        },
        cream: '#faf8f3',
        warmgray: {
          50: '#f7f6f4',
          100: '#ebe9e4',
          200: '#d8d4cc',
          300: '#bdb6a9',
          400: '#9d9384',
          500: '#857a6a',
          600: '#6f6557',
          700: '#5a5247',
          800: '#4a443c',
          900: '#3d3933',
        }
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'soft': '0 2px 8px -2px rgba(30, 58, 95, 0.08), 0 4px 16px -4px rgba(30, 58, 95, 0.06)',
        'medium': '0 4px 16px -4px rgba(30, 58, 95, 0.12), 0 8px 32px -8px rgba(30, 58, 95, 0.08)',
        'glow': '0 0 0 1px rgba(99, 119, 53, 0.1), 0 4px 20px -4px rgba(99, 119, 53, 0.2)',
      }
    },
  },
  plugins: [],
}
