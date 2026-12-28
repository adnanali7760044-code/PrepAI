import { Component } from "react";
import { Alert, Box, Button, Typography } from "@mui/material";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("PrepAI React Error:", error);
    console.error("Component details:", errorInfo.componentStack);
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ maxWidth: 600, mx: "auto", my: 8, p: 3 }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            PrepAI encountered an unexpected error while displaying
            this page. Please try again.
          </Alert>
          <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
            Something went wrong
          </Typography>
          <Button variant="contained" onClick={this.handleRetry}>
            Try again
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}