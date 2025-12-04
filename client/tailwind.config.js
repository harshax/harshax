/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // VS Code-like dark theme colors
        editor: {
          bg: '#1e1e1e',
          fg: '#d4d4d4',
          line: '#2d2d2d',
          selection: '#264f78',
          cursor: '#aeafad',
        },
        sidebar: {
          bg: '#252526',
          fg: '#cccccc',
          hover: '#2a2d2e',
          active: '#37373d',
        },
        panel: {
          bg: '#1e1e1e',
          border: '#3c3c3c',
        },
        accent: {
          primary: '#0078d4',
          secondary: '#3794ff',
        },
        status: {
          bar: '#007acc',
          fg: '#ffffff',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'Monaco', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'editor': '14px',
        'ui': '13px',
      },
    },
  },
  plugins: [],
}
