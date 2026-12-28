import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    screens: { sm: "640px", md: "900px", lg: "1100px" },
    fontFamily: {
      sans: ['"Schibsted Grotesk Variable"', '"Helvetica Neue"', "Arial", "sans-serif"],
      // For what is still a drawing: the opening, the step numbers.
      hand: ['"Shantell Sans"', '"Comic Sans MS"', "cursive"],
    },
    extend: {
      colors: {
        // The drawing.
        paper: { DEFAULT: "#FBFBFA", dot: "#D4D7DB" },
        pencil: { DEFAULT: "#2F3338", soft: "#5A616B" },
        // The finished page. Colour comes only from the photographs.
        ink: { DEFAULT: "#17191C", soft: "#3A3E44" },
        soft: "#4D535B",
        // The phones in the opening.
        device: { DEFAULT: "#0B0C0E", back: "#2A2E33", edge: "#5B6068" },
        mist: "#EDEEEF",
        band: "#D3D6D9",
        line: "#C9CDD1",
      },
      borderRadius: { panel: "22px", card: "14px", control: "12px" },
      fontSize: {
        small: ["15px", "1.5"],
        lead: ["clamp(19px, 1.6vw, 22px)", "1.45"],
      },
    },
  },
  plugins: [],
} satisfies Config;
