// The original black tokens, now used only inside the code editor card.
// Use these in sx props instead of hard-coding colours. The Liquid Glass CSS
// (src/styles/liquid-glass.css) uses the same values as CSS variables.

export const colors = {
  // Backgrounds
  bg: "#050505",
  bgSecondary: "#090A0D",

  // Glass surfaces (translucent white over black)
  surface: "rgba(255,255,255,0.035)",
  surfaceRaised: "rgba(255,255,255,0.065)",

  // Text
  text: "#F5F5F7",
  textSecondary: "#A1A1AA",
  // The brief's muted grey (#707078) is too dark for small text on black
  // (about 4:1). This value keeps the same feel and passes WCAG AA (4.5:1).
  textMuted: "#8A8A93",

  // Metal
  silver: "#C7CDD5",
  chrome: "#F0F3F7",
  accentCool: "#A6B9D8", // the only colour accent: a faint cool blue

  // Lines
  border: "rgba(255,255,255,0.1)",
  borderSoft: "rgba(255,255,255,0.06)",
  borderStrong: "rgba(255,255,255,0.18)",
  borderAccent: "rgba(255,255,255,0.28)",

  // Status (muted so they sit well on black)
  success: "#86D7B2",
  warning: "#E6C27D",
  danger: "#F2A1A1",

  // Names kept from earlier versions so existing components keep working.
  sidebar: "#08080A",
  card: "#0E0F12",
  cardRaised: "#16171B",
  cardSubtle: "#111215",
  accent: "#2A2D33", // graphite fill (e.g. under a white icon)
  accentHover: "#3A3E46",
  highlight: "#C7CDD5",
  highlightSoft: "#E4E8EE",
  violet: "#CFCBD9",
  cyan: "#B9C8D2",
};

export const gradients = {
  // Polished chrome (for text and small metal details)
  chrome: "linear-gradient(180deg, #FFFFFF 0%, #E4E8EE 32%, #9AA1AB 62%, #4B4F57 100%)",
  chromeDiagonal: "linear-gradient(135deg, #F7F9FC 0%, #C7CDD5 35%, #6E747E 70%, #2B2E34 100%)",
  // Metallic graphite (buttons, active states)
  graphite: "linear-gradient(135deg, #5F646E 0%, #383B42 45%, #1C1E22 100%)",
  heading: "linear-gradient(180deg, #FFFFFF 0%, #DDE2E8 40%, #8D949E 100%)",
  // Kept names
  accent: "linear-gradient(135deg, #5F646E 0%, #383B42 45%, #1C1E22 100%)",
  highlightCard: "linear-gradient(135deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.02) 60%)",
  glow: "radial-gradient(circle at 50% 0%, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 60%)",
};

export const radii = {
  sm: "10px",
  md: "14px",
  lg: "20px",
  xl: "24px",
  pill: "999px",
};

export const shadows = {
  card: "0 16px 40px -20px rgba(0,0,0,0.9)",
  raised: "0 30px 70px -30px rgba(0,0,0,0.95)",
  accent: "0 10px 30px -12px rgba(255,255,255,0.18)",
};

// Playfair Display is the platform's typeface for all interface text.
// Code uses JetBrains Mono.
export const fonts = {
  body: '"Figtree Variable", Figtree, "Segoe UI", system-ui, -apple-system, Roboto, sans-serif',
  mono: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
};
