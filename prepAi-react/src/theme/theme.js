import { createTheme } from "@mui/material/styles";
import { colors, fonts, radii } from "./tokens";

// Blush and violet theme. Surfaces, buttons, inputs and menus get their
// Liquid Glass look from src/styles/liquid-glass.css; this file only sets
// the palette, typography and a few component defaults.
const theme = createTheme({
  palette: {
    mode: "light",

    // Primary is violet: used for text links, chips, outlines and progress.
    primary: {
      main: "#5541A3", // deeper than the button violet, so small text stays readable
      light: "#A18BD9",
      dark: colors.accentHover,
      contrastText: "#FFFFFF",
    },

    secondary: {
      main: "#604CB0",
      light: "#A18BD9",
      dark: "#4B3A92",
      contrastText: "#FFFFFF",
    },

    background: {
      default: colors.bg,
      paper: "#FFFFFF",
    },

    text: {
      primary: colors.text,
      secondary: colors.textSecondary,
      disabled: "#6A629C",
    },

    success: { main: colors.success, light: "#6FAE8C", dark: "#235440" },
    warning: { main: colors.warning, light: "#CFA557", dark: "#64400C" },
    error: { main: colors.danger, light: "#D9827B", dark: "#8C2C26" },
    info: { main: "#604CB0", light: "#A18BD9", dark: "#4B3A92" },

    divider: colors.border,

    action: {
      hover: "rgba(120,98,199,0.06)",
      selected: "rgba(120,98,199,0.1)",
      disabledBackground: "rgba(120,98,199,0.06)",
      disabled: "rgba(120,98,199,0.32)",
    },
  },

  typography: {
    fontFamily: fonts.body,

    // Weights for Figtree, the body font.
    fontWeightLight: 300,
    fontWeightRegular: 400,
    fontWeightMedium: 600,
    fontWeightBold: 700,

    // Large, elegant headings (as in the reference).
    h1: { fontFamily: fonts.heading, fontWeight: 500, letterSpacing: "-0.02em" },
    h2: { fontFamily: fonts.heading, fontWeight: 500, letterSpacing: "-0.02em" },
    h3: { fontFamily: fonts.heading, fontWeight: 600, letterSpacing: "-0.015em" },
    h4: { fontFamily: fonts.heading, fontWeight: 600, letterSpacing: "-0.01em" },
    h5: { fontFamily: fonts.heading, fontWeight: 600 },
    h6: { fontFamily: fonts.heading, fontWeight: 600 },
    body1: { fontWeight: 400 },
    body2: { fontWeight: 400 },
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
          colorScheme: "light",
          scrollbarColor: `${colors.cardRaised} transparent`,
          WebkitFontSmoothing: "antialiased",
        },
        "::selection": {
          backgroundColor: "rgba(120,98,199,0.22)",
        },
        "*::-webkit-scrollbar": { width: 10, height: 10 },
        "*::-webkit-scrollbar-thumb": {
          backgroundColor: "#F5F1FC",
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
          backgroundColor: "#FFFFFF",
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
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(33,23,71,0.45)" },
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
        root: { borderRadius: 999, backgroundColor: "rgba(120,98,199,0.08)" },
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
