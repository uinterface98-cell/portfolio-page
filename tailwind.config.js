/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./privacy.html", "./terms.html"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "surface-container-high": "#2b3138",
        "surface-tint": "#c7c6c4",
        "inverse-on-surface": "#0a0a0a",
        "primary-fixed-dim": "#c7c6c4",
        "tertiary-fixed": "#e5e4e2",
        "on-tertiary-container": "#d4d3d1",
        "on-secondary": "#e5e4e2",
        "secondary-container": "#3e4f5c",
        "surface": "#0a0a0a",
        "on-surface": "#e5e4e2",
        "secondary-fixed": "#cbd7de",
        "primary-container": "#0a0a0a",
        "on-secondary-fixed-variant": "#3e4f5c",
        "background": "#0a0a0a",
        "on-error-container": "#ffdad6",
        "inverse-surface": "#e5e4e2",
        "outline-variant": "#2c3a44",
        "on-primary-fixed-variant": "#363d45",
        "tertiary-container": "#0a0a0a",
        "on-tertiary-fixed-variant": "#363d45",
        "on-surface-variant": "#8ca2b1",
        "surface-dim": "#0a0a0a",
        "surface-container": "#15181c",
        "inverse-primary": "#6e8290",
        "tertiary": "#c7c6c4",
        "on-secondary-fixed": "#212b32",
        "on-tertiary": "#0a0a0a",
        "error": "#ffb4ab",
        "error-container": "#93000a",
        "surface-container-highest": "#363d45",
        "on-secondary-container": "#acbfca",
        "surface-variant": "#2b3138",
        "primary-fixed": "#e5e4e2",
        "on-primary": "#0a0a0a",
        "primary": "#e5e4e2",
        "surface-container-low": "#101215",
        "surface-bright": "#363d45",
        "tertiary-fixed-dim": "#c7c6c4",
        "secondary": "#8ca2b1",
        "on-tertiary-fixed": "#0a0a0a",
        "on-background": "#e5e4e2",
        "on-primary-fixed": "#0a0a0a",
        "on-error": "#690005",
        "surface-container-lowest": "#0a0a0a",
        "secondary-fixed-dim": "#acbfca",
        "outline": "#6e8290",
        "on-primary-container": "#8ca2b1"
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        full: "9999px"
      },
      spacing: {
        "section-padding": "120px",
        "container-max": "1440px",
        gutter: "24px",
        "margin-desktop": "64px",
        unit: "8px",
        "margin-mobile": "20px"
      },
      fontFamily: {
        "body-md": ["Inter"],
        "label-sm": ["Hanken Grotesk"],
        "body-lg": ["Inter"],
        "display-xl": ["Hanken Grotesk"],
        "headline-md": ["Hanken Grotesk"],
        "headline-lg-mobile": ["Hanken Grotesk"],
        "headline-lg": ["Hanken Grotesk"]
      },
      fontSize: {
        "body-md": ["16px", { lineHeight: "24px", fontWeight: "400" }],
        "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.1em", fontWeight: "600" }],
        "body-lg": ["18px", { lineHeight: "28px", fontWeight: "400" }],
        "display-xl": ["120px", { lineHeight: "110px", letterSpacing: "-0.04em", fontWeight: "800" }],
        "headline-md": ["32px", { lineHeight: "40px", fontWeight: "600" }],
        "headline-lg-mobile": ["40px", { lineHeight: "44px", letterSpacing: "-0.02em", fontWeight: "700" }],
        "headline-lg": ["64px", { lineHeight: "72px", letterSpacing: "-0.02em", fontWeight: "700" }]
      }
    }
  },
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/container-queries")
  ]
};
