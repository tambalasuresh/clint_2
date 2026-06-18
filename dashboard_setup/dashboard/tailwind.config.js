/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#18130f",
        gold: "#b9852c",
        rose: "#c75f65",
        leaf: "#557a5a",
      },
    },
  },
  plugins: [],
};
