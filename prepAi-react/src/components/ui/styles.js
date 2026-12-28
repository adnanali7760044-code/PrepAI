import { radii } from "../../theme/tokens";

// These sx objects only control size and shape. The glass look comes from
// the Liquid Glass classes in src/styles/liquid-glass.css, applied with
// className="liquid-glass-button-secondary" / "liquid-glass-button".

// Round icon button used in the navigation bar.
export const roundIconButtonSx = {
  width: 38,
  height: 38,
  color: "#211747",
};

// Smaller version for card action rows.
export const cardIconButtonSx = {
  ...roundIconButtonSx,
  width: 34,
  height: 34,
  "& svg": { fontSize: 17 },
};

// Filter pill (pair with className="liquid-glass-button-secondary").
export const pillSx = {
  height: 38,
  px: 1.75,
  gap: 0.75,
  borderRadius: radii.pill,
  color: "#211747",
  fontSize: "0.82rem",
  fontWeight: 600,
};

// Primary pill button (pair with className="liquid-glass-button").
export const primaryPillSx = {
  height: 42,
  px: 2.75,
  borderRadius: radii.pill,
  fontWeight: 700,
  fontSize: "0.88rem",
};
