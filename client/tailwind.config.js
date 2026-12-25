import forms from "@tailwindcss/forms";
import containerQueries from "@tailwindcss/container-queries";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        "deep-saffron": "#9B4500",
        "temple-gold": "#D99B26",
        "warm-ivory": "#FFF8F4",
        "deep-maroon": "#4E270F",
        "soft-beige": "#F8ECE1",
        "dark-brown": "#341301",
        "light-primary": "#4E270F",
        "light-on-primary": "#FFF8F4",
        "light-primary-container": "#B45309",
        "light-on-primary-container": "#FFFFFF",
        "light-secondary": "#FDBA45",
        "light-on-secondary": "#281900",
        "light-surface": "#FFF8F4",
        "light-on-surface": "#201B14",
        "light-surface-container-low": "#FEF1E7",
        "light-surface-container": "#F8ECE1",
        "light-surface-container-high": "#F2E6DC",
        "light-on-surface-variant": "#51443D",
        "light-outline": "#84746C",
        "light-outline-variant": "#D6C3BA",
        "whatsapp-teal": "#0F766E",
        "whatsapp-green": "#25D366",
        "whatsapp-green-dark": "#15803D",
        "dark-primary": "#F89140",
        "dark-on-primary": "#301400",
        "dark-surface": "#291710",
        "dark-on-surface": "#FFF8EB",
        "dark-surface-container": "#38251D",
        "dark-on-surface-variant": "#DFC0B4",
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "12px",
        md: "16px",
        lg: "24px",
        xl: "32px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "64px",
        "page-margin": "24px",
      },
      fontFamily: {
        display: ['"Tiro Devanagari Hindi"', '"Noto Serif Gujarati"', "serif"],
        headline: ['"Tiro Devanagari Hindi"', '"Noto Serif Gujarati"', "serif"],
        title: ['"Plus Jakarta Sans"', "Hind", '"Noto Sans Gujarati"', "sans-serif"],
        body: ['"Plus Jakarta Sans"', "Hind", '"Noto Sans Gujarati"', "sans-serif"],
        label: ['"Plus Jakarta Sans"', "Hind", '"Noto Sans Gujarati"', "sans-serif"],
      },
      fontSize: {
        "display-lg": [
          "48px",
          { lineHeight: "60px", letterSpacing: "-0.25px", fontWeight: "700" },
        ],
        "display-lg-mobile": [
          "32px",
          { lineHeight: "42px", letterSpacing: "0px", fontWeight: "700" },
        ],
        "headline-lg": [
          "36px",
          { lineHeight: "46px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "headline-lg-mobile": [
          "26px",
          { lineHeight: "34px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "headline-md": [
          "24px",
          { lineHeight: "32px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-lg": [
          "20px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-md": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "body-lg": [
          "17px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "15px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "label-lg": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0.25px", fontWeight: "600" },
        ],
        "label-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.5px", fontWeight: "500" },
        ],
      },
      transitionDuration: {
        "state-change": "180ms",
        "surface-enter": "300ms",
        "surface-exit": "200ms",
      },
      transitionDelay: {
        "state-change": "0ms",
        "surface-enter": "0ms",
        "surface-exit": "0ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
        "surface-exit": "cubic-bezier(0.3, 0, 1, 1)",
      },
    },
  },
  plugins: [forms, containerQueries],
};
