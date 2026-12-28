import { Box } from "@mui/material";
import { getInitials } from "../../utils/initials";

// Metallic gradients (graphite, steel, silver) so neighbouring avatars differ.
const avatarGradients = [
  "linear-gradient(140deg, #998DD8, #7862C7)",
  "linear-gradient(140deg, #AE9AD3, #6E5FC3)",
  "linear-gradient(140deg, #8A7DD0, #604CB0)",
  "linear-gradient(140deg, #B79FCD, #7862C7)",
  "linear-gradient(140deg, #9489D4, #6757BC)",
];

export default function InitialsAvatar({ name, index = 0, size = 36, ring, sx }) {
  return (
    <Box
      aria-hidden="true"
      sx={{
        width: size,
        height: size,
        borderRadius: "50%",
        flexShrink: 0,
        display: "grid",
        placeItems: "center",
        fontSize: size * 0.34,
        fontWeight: 500,
        letterSpacing: "0.3px",
        color: "#FFFFFF",
        background: avatarGradients[index % avatarGradients.length],
        border: ring ? `2px solid ${ring}` : "1px solid rgba(120,98,199,0.22)",
        boxShadow: "inset 0 1px 0 rgba(120,98,199,0.25)",
        ...sx,
      }}
    >
      {getInitials(name)}
    </Box>
  );
}
