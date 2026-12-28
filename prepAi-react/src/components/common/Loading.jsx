
import { CircularProgress, Stack, Typography } from "@mui/material";

export default function Loading({ message = "Loading..." }) {
  return (
    <Stack
      spacing={2}
      sx={{ py: 4, alignItems: "center", justifyContent: "center" }}
      role="status"
      aria-live="polite"
    >
      <CircularProgress aria-hidden="true" />
      <Typography>{message}</Typography>
    </Stack>
  );
}
