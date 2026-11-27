/** @type {import('tailwindcss').Config} */
// "Dusk" palette: deep indigo night, orchid violet, soft lilac surfaces, apricot and rose accents.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"Figtree Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        paper: "#F6F4FB",
        ink: { DEFAULT: "#1F1A33", soft: "#4A4466", mute: "#7C7699" },
        brand: { 50: "#F0EDFE", 100: "#DED8FA", 200: "#C3B9F5", 500: "#6C5CE7", 600: "#5646D6", 700: "#4436B8", 900: "#1B1740" },
        orchid: { 400: "#A66CFF", 500: "#9B5DE5" },
        blush: { 50: "#FFEEF4", 400: "#FF7AA8", 500: "#F2548B" },
        marigold: { 50: "#FFF3E1", 500: "#FFA62B", 700: "#8F5208" },
        brick: { 50: "#FFE9EE", 600: "#E0385F", 700: "#A8203F" },
        leaf: { 50: "#DFF6F8", 600: "#0F9AAE", 700: "#0A6F7E" },
        river: { 50: "#E8F0FF", 600: "#3B73D9" },
        line: "#E7E3F3",
      },
      boxShadow: {
        card: "0 1px 2px rgba(48,32,120,.06), 0 4px 14px -6px rgba(48,32,120,.10)",
        lift: "0 10px 30px -10px rgba(70,50,190,.35)",
        pop: "0 18px 48px -12px rgba(27,23,64,.45)",
      },
      keyframes: {
        rise: { from: { opacity: 0, transform: "translateY(10px)" }, to: { opacity: 1, transform: "none" } },
        pop: { from: { opacity: 0, transform: "scale(.94)" }, to: { opacity: 1, transform: "none" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        dots: { "0%,80%,100%": { opacity: 0.25, transform: "translateY(0)" }, "40%": { opacity: 1, transform: "translateY(-3px)" } },
        slide: { from: { transform: "translateX(-100%)" }, to: { transform: "none" } },
        sheen: { from: { backgroundPosition: "0% 50%" }, to: { backgroundPosition: "200% 50%" } },
      },
      animation: {
        rise: "rise .45s cubic-bezier(.2,.7,.2,1) both",
        pop: "pop .25s ease-out both",
        float: "float 6s ease-in-out infinite",
        dots: "dots 1.1s infinite",
        slide: "slide .25s ease-out both",
        sheen: "sheen 6s linear infinite",
      },
    },
  },
  plugins: [],
};
