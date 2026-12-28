
import ErrorMessage from "./ErrorMessage";

export default function ErrorState({ error, onRetry }) {
  if (!error) {
    return null;
  }

  return (
    <section className="my-3" aria-live="polite">
      <ErrorMessage
        message={error}
        onRetry={onRetry}
      />
    </section>
  );
}
