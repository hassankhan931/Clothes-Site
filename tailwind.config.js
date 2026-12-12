module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#FCFAF6",
        ivory: "#FCFAF6",
        blush: "#E8D5D0",
        rose: "#B98E86",
        espresso: "#49372D",
      },
      fontFamily: {
        serif: [
          "var(--font-serif, Georgia)",
          "Cambria",
          "Times New Roman",
          "serif",
        ],
      },
    },
  },
  plugins: [],
};
