
import { useCallback, useEffect, useState } from "react";
import { apiDelete, apiGet, apiPost } from "../../../services/api";

async function fetchQuiz(quizId) {
  const data = await apiGet(`/aptitude/${quizId}`);

  if (data.redirectTo) {
    const resultData = await apiGet(data.redirectTo);
    return { quiz: null, result: resultData.result };
  }

  return { quiz: data.quiz, result: null };
}

// Practice mode: answers already checked come back with the quiz.
function checkedFromQuiz(quiz) {
  const checked = {};
  for (const question of quiz?.questions || []) {
    if (question.checked) {
      checked[question.index] = {
        selectedAnswer: question.selectedAnswer,
        correctAnswer: question.correctAnswer,
        correct: question.selectedAnswer === question.correctAnswer,
        explanation: question.explanation,
      };
    }
  }
  return checked;
}

// Checked answers count as answered after a page reload.
const answersFrom = (checked) =>
  Object.fromEntries(Object.entries(checked).map(([index, item]) => [index, item.selectedAnswer]));

export function useAptitude(initialQuizId = "", defaults = {}) {
  const [topic, setTopic] = useState("Percentages");
  const [difficulty, setDifficulty] = useState(defaults.difficulty || "Easy");
  const [numberOfQuestions, setNumberOfQuestions] = useState(defaults.numberOfQuestions || 5);
  const [questionType, setQuestionType] = useState("Mixed");
  const [mode, setMode] = useState(defaults.mode || "practice");
  const [timeLimit, setTimeLimit] = useState(defaults.timeLimit ?? 0);
  const [checked, setChecked] = useState({});
  const [checking, setChecking] = useState(null);

  const [quiz, setQuiz] = useState(null);
  const [result, setResult] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(Boolean(initialQuizId));
  const [error, setError] = useState("");

   const [history, setHistory] = useState([]);
   const [historyLoading, setHistoryLoading] = useState(true);

  async function generateAptitudeQuiz() {
    setLoading(true);
    setError("");
    setResult(null);
    setAnswers({});

    try {
      const data = await apiPost("/aptitude/generate", {
        topic,
        difficulty,
        numberOfQuestions,
        questionType,
        mode,
        timeLimit,
      });

      if (!data?.quiz?._id) {
        throw new Error("The server did not return a quiz ID.");
      }

      setQuiz(data.quiz);
      setChecked({});
    } catch (err) {
      setError(err.message || "Unable to generate the quiz.");
    } finally {
      setLoading(false);
    }
  }

  async function loadHistory() {
  setHistoryLoading(true);

  try {
    const data = await apiGet("/aptitude/history");
    setHistory(data.quizzes || []);
  } catch (err) {
    setError(err.message || "Unable to load quiz history.");
  } finally {
    setHistoryLoading(false);
  }
}

useEffect(() => {
  let active = true;

  apiGet("/aptitude/history")
    .then((data) => {
      if (active) setHistory(data.quizzes || []);
    })
    .catch((err) => {
      if (active) setError(err.message || "Unable to load quiz history.");
    })
    .finally(() => {
      if (active) setHistoryLoading(false);
    });

  return () => {
    active = false;
  };
}, []);

  // Practice mode: check one answer now (it is then locked).
  async function checkAnswer(questionIndex) {
    if (!quiz?._id || answers[questionIndex] === undefined) return;
    setChecking(questionIndex);
    setError("");
    try {
      const data = await apiPost(`/aptitude/${quiz._id}/check`, {
        index: questionIndex,
        answer: answers[questionIndex],
      });
      setChecked((current) => ({ ...current, [questionIndex]: data }));
      setAnswers((current) => ({ ...current, [questionIndex]: data.selectedAnswer }));
    } catch (err) {
      setError(err.message || "Unable to check this answer.");
    } finally {
      setChecking(null);
    }
  }

  function selectAnswer(questionIndex, optionIndex) {
    if (checked[questionIndex]) return;
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      [questionIndex]: optionIndex,
    }));
  }

  async function submitAptitudeQuiz() {
    if (!quiz?._id) return;

    setLoading(true);
    setError("");

    const submittedAnswers = {};

    quiz.questions.forEach((question) => {
      const index = question.index;

      submittedAnswers[`answer_${index}`] =
        answers[index] === undefined ? "" : answers[index];
    });

    try {
      const data = await apiPost(
        `/aptitude/${quiz._id}/submit`,
        submittedAnswers
      );

      if (!data?.result) {
        throw new Error("The server did not return your quiz result.");
      }

      setResult(data.result);
      await loadHistory();
    } catch (err) {
      setError(err.message || "Unable to submit the quiz.");
    } finally {
      setLoading(false);
    }
  }
  async function deleteQuiz(quizId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this quiz history?"
  );

  if (!confirmed) return;

  try {
    await apiDelete(`/aptitude/${quizId}`);

    setHistory((currentHistory) =>
      currentHistory.filter((item) => item._id !== quizId)
    );

    if (result?._id === quizId) {
      setResult(null);
    }
  } catch (err) {
    setError(err.message || "Unable to delete quiz history.");
  }
}
  const openQuiz = useCallback(async (quizId) => {
    setLoading(true);
    setError("");

    try {
      const loaded = await fetchQuiz(quizId);
      setResult(loaded.result);
      const saved = checkedFromQuiz(loaded.quiz);
      setQuiz(loaded.quiz);
      setAnswers(answersFrom(saved));
      setChecked(saved);
    } catch (err) {
      setError(err.message || "Unable to load the quiz.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    if (!initialQuizId) return undefined;

    fetchQuiz(initialQuizId)
      .then((loaded) => {
        if (!active) return;
        const saved = checkedFromQuiz(loaded.quiz);
        setQuiz(loaded.quiz);
        setResult(loaded.result);
        setAnswers(answersFrom(saved));
        setChecked(saved);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Unable to load the quiz.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialQuizId]);

  function startNewQuiz() {
    setQuiz(null);
    setResult(null);
    setAnswers({});
    setChecked({});
    setError("");
  }

  return {
    topic,
    setTopic,
    difficulty,
    setDifficulty,
    numberOfQuestions,
    setNumberOfQuestions,
    questionType,
    setQuestionType,
    mode,
    setMode,
    timeLimit,
    setTimeLimit,
    checked,
    checking,
    checkAnswer,
    quiz,
    result,
    answers,
    loading,
    error,
    setError,
    generateAptitudeQuiz,
    selectAnswer,
    submitAptitudeQuiz,
    openQuiz,
    startNewQuiz,
    history,
    historyLoading,
    loadHistory,
    deleteQuiz,
  };
}
