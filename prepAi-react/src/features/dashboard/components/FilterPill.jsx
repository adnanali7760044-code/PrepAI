import { useState } from "react";
import { Box, ButtonBase, ListItemIcon, Menu, MenuItem } from "@mui/material";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";

import { colors } from "../../../theme/tokens";
import { pillSx } from "../../../components/ui/styles";

// Dark pill that opens a single-choice menu (the reference's "To do v").
// options: [{ value, label, dot? }]
export default function FilterPill({ label, value, options, onChange }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const current = options.find((option) => option.value === value) || options[0];

  return (
    <>
      <ButtonBase
        onClick={(event) => setAnchorEl(event.currentTarget)}
        aria-haspopup="listbox"
        aria-label={`${label}: ${current.label}`}
        className="liquid-glass-button-secondary"
        sx={{ ...pillSx, fontFamily: "inherit" }}
      >
        {current.dot && (
          <Box component="span" sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: current.dot }} />
        )}
        {current.label}
        <KeyboardArrowDownRoundedIcon
          sx={{
            fontSize: 18,
            color: colors.textSecondary,
            transition: "transform 0.2s ease",
            transform: anchorEl ? "rotate(180deg)" : "none",
          }}
        />
      </ButtonBase>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        sx={{ "& .MuiMenu-paper": { mt: "8px", minWidth: 190 } }}
      >
        {options.map((option) => (
          <MenuItem
            key={option.value}
            selected={option.value === value}
            onClick={() => {
              onChange(option.value);
              setAnchorEl(null);
            }}
            sx={{ fontSize: "0.86rem", gap: 1 }}
          >
            <ListItemIcon sx={{ minWidth: "22px !important" }}>
              {option.value === value ? (
                <CheckRoundedIcon sx={{ fontSize: 17, color: colors.highlight }} />
              ) : option.dot ? (
                <Box sx={{ width: 8, height: 8, ml: "4px", borderRadius: "50%", bgcolor: option.dot }} />
              ) : null}
            </ListItemIcon>
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
