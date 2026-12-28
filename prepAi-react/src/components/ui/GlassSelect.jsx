import { useId } from "react";
import {
  Box,
  FormControl,
  FormHelperText,
  InputLabel,
  ListSubheader,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";

import { colors as pageColors } from "../../theme/tokens";
import { colors as inkColors } from "../../theme/editorTokens";

// Normalises options: strings, numbers or { value, label, description, icon }.
// Groups: [{ group: "Quantitative", options: [...] }].
function flatten(options) {
  const rows = [];
  for (const option of options) {
    if (option && typeof option === "object" && Array.isArray(option.options)) {
      rows.push({ type: "group", label: option.group });
      for (const inner of option.options) rows.push({ type: "option", ...normalise(inner) });
    } else {
      rows.push({ type: "option", ...normalise(option) });
    }
  }
  return rows;
}

function normalise(option) {
  if (option && typeof option === "object") {
    return {
      value: option.value,
      label: option.label ?? String(option.value),
      description: option.description,
      icon: option.icon,
    };
  }
  return { value: option, label: String(option) };
}

// Dark Liquid Glass dropdown. Built on MUI Select, so it is fully keyboard
// accessible (arrows, Home/End, type-ahead, Enter, Escape) and works on touch.
export default function GlassSelect({
  label,
  value,
  onChange,
  options,
  icon: Icon,
  helperText,
  formatValue,
  disabled,
  fullWidth = true,
  size = "medium",
  name,
  dark = false, // the code editor keeps its black theme
}) {
  const colors = dark ? inkColors : pageColors;
  const id = useId();
  const rows = flatten(options);
  const selected = rows.find((row) => row.type === "option" && row.value === value);

  return (
    <FormControl fullWidth={fullWidth} disabled={disabled} size={size}>
      <InputLabel id={`${id}-label`}>{label}</InputLabel>
      <Select
        labelId={`${id}-label`}
        id={`${id}-select`}
        name={name}
        value={value ?? ""}
        label={label}
        onChange={(event) => onChange(event.target.value)}
        IconComponent={ExpandMoreRoundedIcon}
        renderValue={() => (
          <Stack direction="row" spacing={1.1} sx={{ alignItems: "center", minWidth: 0 }}>
            {(selected?.icon || Icon) && (
              <Box sx={{ display: "grid", placeItems: "center", color: colors.silver, flexShrink: 0 }}>
                {selected?.icon ? <selected.icon sx={{ fontSize: 19 }} /> : <Icon sx={{ fontSize: 19 }} />}
              </Box>
            )}
            <Typography component="span" noWrap sx={{ fontSize: "1.05rem", fontWeight: 600 }}>
              {formatValue ? formatValue(value) : selected?.label ?? ""}
            </Typography>
          </Stack>
        )}
        MenuProps={{
          // Opens smoothly below the field and stays usable on small screens.
          anchorOrigin: { vertical: "bottom", horizontal: "left" },
          transformOrigin: { vertical: "top", horizontal: "left" },
          transitionDuration: 220,
          slotProps: {
            paper: {
              className: `liquid-glass liquid-glass-strong${dark ? " editor-dark" : ""}`,
              sx: { mt: 1, maxHeight: 380, minWidth: 220, borderRadius: "16px" },
            },
            list: { sx: { py: 0.75 } },
          },
        }}
        sx={{
          borderRadius: "14px",
          "& .MuiSelect-select": { py: size === "small" ? 1.05 : 1.55, display: "flex", alignItems: "center" },
          "& .MuiSelect-icon": { color: colors.silver, transition: "transform 0.25s ease" },
          "& .MuiSelect-iconOpen": { transform: "rotate(180deg)" },
        }}
      >
        {rows.map((row, index) =>
          row.type === "group" ? (
            <ListSubheader
              key={`group-${row.label}-${index}`}
              sx={{
                bgcolor: "transparent",
                lineHeight: 2.4,
                fontSize: "0.78rem",
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: colors.textMuted,
              }}
            >
              {row.label}
            </ListSubheader>
          ) : (
            <MenuItem
              key={String(row.value)}
              value={row.value}
              sx={{
                mx: 0.75,
                my: 0.25,
                borderRadius: "10px",
                alignItems: "flex-start",
                gap: 1.25,
                py: 1,
                "&.Mui-selected": { bgcolor: "rgba(120,98,199,0.09)" },
                "&.Mui-selected:hover, &.Mui-focusVisible": { bgcolor: "rgba(120,98,199,0.12)" },
              }}
            >
              {row.icon && <row.icon sx={{ fontSize: 19, mt: "2px", color: colors.silver }} />}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: "1.05rem", fontWeight: 600, whiteSpace: "normal" }}>{row.label}</Typography>
                {row.description && (
                  <Typography sx={{ fontSize: "0.92rem", color: colors.textSecondary, whiteSpace: "normal", lineHeight: 1.35 }}>
                    {row.description}
                  </Typography>
                )}
              </Box>
              <CheckRoundedIcon
                aria-hidden="true"
                sx={{ fontSize: 18, mt: "3px", color: colors.chrome, visibility: row.value === value ? "visible" : "hidden" }}
              />
            </MenuItem>
          )
        )}
      </Select>
      {helperText && <FormHelperText sx={{ fontSize: "0.92rem", mx: 0.5 }}>{helperText}</FormHelperText>}
    </FormControl>
  );
}
