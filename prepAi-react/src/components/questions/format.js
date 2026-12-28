import { useRef, useState } from "react";

export const letterOf = (index) => String.fromCharCode(65 + index);

// The server refuses to save a question without four different options. This is
// the last check before one is shown.
export const hasFourOptions = (options) =>
  Array.isArray(options) &&
  options.length === 4 &&
  options.every((option) => typeof option === "string" && option.trim()) &&
  new Set(options).size === 4;

export const countWords = (text) => (text.match(/[\p{L}\p{N}']+/gu) || []).length;

// Which question is open, with a gentle scroll back to its top when it changes.
export function useQuestionStep(count, sessionId) {
  const [step, setStep] = useState({ sessionId: null, index: 0 });
  const cardRef = useRef(null);
  // A new quiz or interview always starts at question 1.
  const stepIndex = step.sessionId === sessionId ? Math.min(step.index, Math.max(0, count - 1)) : 0;

  function goTo(index) {
    if (index < 0 || index >= count) return;
    setStep({ sessionId, index });
    requestAnimationFrame(() => {
      const top = cardRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 80) cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  return { stepIndex, goTo, cardRef };
}
