import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "#1B1F24",
        panel: "#20262C",
        panelRaised: "#262D34",
        line: "#3A4046",
        paper: "#F3EFE4",
        paperDark: "#E7E0CC",
        ink: "#242320",
        inkFaint: "#6b6558",
        amber: "#E3A23C",
        blue: "#5B7B98",
        plum: "#6E5A8C",
        green: "#4C7A5D",
        red: "#B0473A",
        redDeep: "#833129",
        cream: "#F9F7F0",
        brandRed: "#E0362D",
        brandRedDeep: "#B72A22",
      },
      fontFamily: {
        display: ["Oswald", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
