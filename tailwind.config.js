/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "bg-primary": "#0C0D10",
        "bg-secondary": "#141519",
        "bg-tertiary": "#1B1D22",
        "border-color": "#2B2D34",
        "border-active": "#C6A14B",
        "text-primary": "#ECE9E2",
        "text-secondary": "#A6A8B0",
        "text-muted": "#7D808A",
        "accent-indigo": "#C6A14B",
        "accent-indigo-light": "#D9BE7A",
        "accent-gold": "#C6A14B",
        "accent-gold-light": "#D9BE7A",
        "accent-emerald": "#1FA971",
        "accent-red": "#E0524F",
        "accent-amber": "#E8913A",
        "accent-blue": "#4E83D6",
      },
      fontFamily: {
        sans: ["Hanken Grotesk", "-apple-system", "sans-serif"],
        serif: ["Fraunces", "Georgia", "serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
