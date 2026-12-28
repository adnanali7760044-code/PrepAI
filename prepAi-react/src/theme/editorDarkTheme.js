import { createTheme } from "@mui/material/styles";
import { colors, fonts, radii } from "./editorTokens";

// The original black theme, now used only inside the code editor card. Surfaces, buttons, inputs and menus get their
// Liquid Glass look from src/styles/liquid-glass.css; this file only sets
// the palette, typography and a few component defaults.
const theme = createTheme({
  palette: {
    mode: "dark",

    // Primary is silver: used for text links, chips, outlines and progress.
    primary: {
      main: "#E4E8EE",
      light: "#F5F5F7",
      dark: "#A1A7B0",
      contrastText: "#050505",
    },

    secondary: {
      main: colors.accentCool,
      light: "#C9D5E8",
      dark: "#7F92B3",
      contrastText: "#050505",
    },

    background: {
      default: colors.bg,
      paper: "#0C0D10",
    },

    text: {
      primary: colors.text,
      secondary: colors.textSecondary,
      disabled: "#6B6B73",
    },

    success: { main: "#5FC79A", light: colors.success, dark: "#3E9F75" },
    warning: { main: "#D9AE5F", light: colors.warning, dark: "#B38A3E" },
    error: { main: "#F2A1A1", light: "#F7C2C2", dark: "#D46B6B" },
    info: { main: colors.accentCool, light: "#C9D5E8", dark: "#7F92B3" },

    divider: colors.border,

    action: {
      hover: "rgba(255,255,255,0.06)",
      selected: "rgba(255,255,255,0.1)",
      disabledBackground: "rgba(255,255,255,0.06)",
      disabled: "rgba(255,255,255,0.32)",
    },
  },

  typography: {
    fontFamily: fonts.body,

    // Playfair Display has very thin strokes, so the default weights are one
    // step heavier than usual to stay readable on black.
    fontWeightLight: 400,
    fontWeightRegular: 500,
    fontWeightMedium: 600,
    fontWeightBold: 700,

    // Large, elegant headings (as in the reference).
    h1: { fontWeight: 500, letterSpacing: "-0.02em" },
    h2: { fontWeight: 500, letterSpacing: "-0.02em" },
    h3: { fontWeight: 600, letterSpacing: "-0.015em" },
    h4: { fontWeight: 600, letterSpacing: "-0.01em" },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    body1: { fontWeight: 500 },
    body2: { fontWeight: 500 },
    caption: { fontWeight: 500 },
    overline: { fontWeight: 600 },

    button: {
      textTransform: "none",
      fontWeight: 600,
      letterSpacing: "0.02em",
    },
  },

  shape: {
    borderRadius: 12,
  },

  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: colors.bg,
          color: colors.text,
          colorScheme: "dark",
          scrollbarColor: `${colors.cardRaised} transparent`,
          WebkitFontSmoothing: "antialiased",
        },
        "::selection": {
          backgroundColor: "rgba(255,255,255,0.22)",
        },
        "*::-webkit-scrollbar": { width: 10, height: 10 },
        "*::-webkit-scrollbar-thumb": {
          backgroundColor: "#1F2025",
          borderRadius: 999,
          border: `2px solid ${colors.bg}`,
        },
        "*::-webkit-scrollbar-track": { backgroundColor: "transparent" },
      },
    },

    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none" },
        outlined: { borderColor: colors.border },
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: radii.lg,
          backgroundColor: "#0C0D10",
          backgroundImage: "none",
          border: `1px solid ${colors.border}`,
        },
      },
    },

    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        // Contained/outlined primary buttons are styled by liquid-glass.css.
        root: { borderRadius: radii.pill, padding: "10px 20px" },
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        // Frosted background comes from liquid-glass.css.
        root: {
          borderRadius: radii.md,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: colors.border },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: colors.borderStrong },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.45)" },
        },
      },
    },

    MuiTextField: {
      defaultProps: { fullWidth: true, size: "medium" },
    },

    MuiMenu: {
      styleOverrides: { paper: { borderRadius: radii.md } },
    },

    MuiDialog: {
      styleOverrides: { paper: { borderRadius: radii.xl } },
    },

    MuiTooltip: {
      styleOverrides: { tooltip: { fontSize: "0.75rem" } },
    },

    MuiChip: {
      styleOverrides: {
        root: { borderRadius: radii.pill, fontWeight: 600 },
        outlined: { borderColor: colors.borderStrong },
      },
    },

    MuiTabs: {
      styleOverrides: {
        indicator: { height: 2, borderRadius: 2, backgroundColor: colors.chrome },
      },
    },

    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 999, backgroundColor: "rgba(255,255,255,0.08)" },
        bar: { borderRadius: 999 },
      },
    },

    MuiDivider: {
      styleOverrides: { root: { borderColor: colors.border } },
    },

    MuiTableCell: {
      styleOverrides: { root: { borderColor: colors.border } },
    },

    MuiAlert: {
      styleOverrides: { root: { borderRadius: radii.md } },
    },
  },
});

export default theme;
