// Design tokens for the PrepAI blush and violet interface.
// Use these in sx props instead of hard-coding colours. The Liquid Glass CSS
// (src/styles/violet.css) uses the same values as CSS variables.

export const colors = {
  // Backgrounds
  bg: "#E9CECA",
  bgSecondary: "#F6E9E8",

  // Faint violet tints
  surface: "rgba(120,98,199,0.035)",
  surfaceRaised: "rgba(120,98,199,0.065)",

  // Text
  text: "#211747",
  textSecondary: "#3A3068",
  // Dark enough for small text on the pink and lavender background.
  textMuted: "#3A3068",

  // Names kept from the chrome version
  silver: "#211747",
  chrome: "#211747",
  accentCool: "#7862C7",

  // Lines
  border: "rgba(120,98,199,0.1)",
  borderSoft: "rgba(120,98,199,0.06)",
  borderStrong: "rgba(120,98,199,0.18)",
  borderAccent: "rgba(120,98,199,0.28)",

  // Status
  success: "#2F6B4A",
  warning: "#7F5211",
  danger: "#A5342D",

  // Names kept from earlier versions so existing components keep working.
  sidebar: "#FFFFFF",
  card: "#FFFFFF",
  cardRaised: "#FFFFFF",
  cardSubtle: "#F5F1FC",
  accent: "#7862C7", // buttons and selected items
  accentHover: "#604CB0",
  highlight: "#7862C7",
  highlightSoft: "#604CB0",
  violet: "#7862C7",
  cyan: "#7862C7",
};

export const gradients = {
  // Polished chrome (for text and small metal details)
  chrome: "linear-gradient(180deg, #211747, #2E2160)",
  chromeDiagonal: "linear-gradient(135deg, #CBB4D3, #7862C7)",
  // Metallic graphite (buttons, active states)
  graphite: "linear-gradient(135deg, #8C7FD2, #7862C7)",
  heading: "linear-gradient(180deg, #211747, #2E2160)",
  // Kept names
  accent: "linear-gradient(135deg, #8C7FD2, #7862C7)",
  highlightCard: "linear-gradient(135deg, #FFFFFF, #F5F1FC)",
  glow: "radial-gradient(circle at 50% 0%, rgba(120,98,199,0.12) 0%, rgba(120,98,199,0) 60%)",
};

export const radii = {
  sm: "10px",
  md: "14px",
  lg: "20px",
  xl: "24px",
  pill: "999px",
};

export const shadows = {
  card: "0 14px 34px -24px rgba(44,30,120,0.38)",
  raised: "0 24px 54px -30px rgba(44,30,120,0.45)",
  accent: "0 8px 20px -12px rgba(44,30,120,0.5)",
};

// Playfair Display: headings and branding. Figtree: body text and controls.
// Code uses JetBrains Mono. To use Playfair everywhere again, set body to heading.
const heading = '"Playfair Display Variable", "Playfair Display", Georgia, "Times New Roman", serif';
export const fonts = {
  heading,
  body: '"Figtree Variable", Figtree, "Segoe UI", system-ui, -apple-system, Roboto, sans-serif',
  mono: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
};
