
import { ApiError } from "../services/api";

export default function handleApiError(error) {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Please log in to continue.";
    }

    if (error.status === 403) {
      return "You do not have permission to perform this action.";
    }

    if (error.status === 404) {
      return "The requested resource was not found.";
    }

    if (error.status >= 500) {
      return "Something went wrong on the server. Please try again later.";
    }

    return error.message;
  }

  return "An unexpected error occurred. Please try again.";
}
