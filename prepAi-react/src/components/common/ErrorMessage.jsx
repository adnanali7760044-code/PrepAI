
import { Alert, Button } from "@mui/material";

export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null;

  return (
    <Alert
      severity="error"
      role="alert"
      action={
        onRetry ? (
          <Button color="inherit" size="small" onClick={onRetry}>
            Try again
          </Button>
        ) : undefined
      }
    >
      {message}
    </Alert>
  );
}
