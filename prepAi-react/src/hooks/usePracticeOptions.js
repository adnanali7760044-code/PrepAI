import { useEffect, useState } from "react";
import { apiGet } from "../services/api";

// Same lists as the backend's utils/practiceOptions.js. Used only until the
// server's copy arrives (or if it can't be reached), so dropdowns never flash empty.
const FALLBACK = {
  difficulties: ["Easy", "Medium", "Hard"],
  modes: [
    { value: "practice", label: "Practice mode", description: "Instant feedback, hints and solutions as you go" },
    { value: "test", label: "Test mode", description: "Timed, no hints - results only at the end" },
  ],
  timeLimits: [0, 5, 10, 15, 20, 30, 45, 60],
  aptitude: {
    categories: [
      {
        category: "Quantitative",
        topics: [
          "Percentages", "Profit and Loss", "Simple and Compound Interest", "Time and Work",
          "Time, Speed and Distance", "Number Systems", "Averages", "Ratio and Proportion",
          "Permutations and Combinations", "Probability",
        ],
      },
      {
        category: "Logical",
        topics: ["Logical Reasoning", "Number Series", "Blood Relations", "Coding-Decoding", "Seating Arrangement", "Syllogisms"],
      },
      { category: "Verbal", topics: ["Synonyms and Antonyms", "Sentence Correction", "Reading Comprehension"] },
    ],
    questionTypes: [
      { value: "Mixed", description: "A balanced mix of question styles" },
      { value: "Conceptual", description: "Direct questions that test the concept" },
      { value: "Word problems", description: "Real-life scenarios to work through" },
      { value: "Shortcut-based", description: "Questions that reward quick tricks" },
      { value: "Data interpretation", description: "Read a small table or set of facts first" },
    ],
    counts: [5, 10, 15, 20],
  },
  coding: {
    languages: ["Python", "C", "C++", "Java", "JavaScript"],
    topics: [
      "Arrays", "Strings", "Searching and Sorting", "Hashing", "Two Pointers", "Stacks and Queues",
      "Linked Lists", "Recursion", "Basic Mathematics", "Dynamic Programming",
    ],
    categories: [
      { value: "Placement interview", description: "Classic questions asked in campus placements" },
      { value: "Fundamentals", description: "Build the core concept step by step" },
      { value: "Competitive programming", description: "Tighter constraints, efficient solutions" },
      { value: "Real-world scenario", description: "A practical story around the algorithm" },
    ],
    counts: [1, 2, 3, 5, 10],
  },
  interview: {
    technicalSubjects: [
      "Data Structures and Algorithms", "OOP", "DBMS", "Operating Systems", "Computer Networks", "General Technical",
      "Programming Fundamentals", "SQL", "Java", "Python", "C", "C++", "JavaScript", "Web Development", "Software Engineering",
    ],
    formats: [
      { value: "written", label: "Written answers", description: "Explain in your own words, as in a real interview" },
      { value: "mcq", label: "Multiple choice", description: "Four options with one correct answer" },
      { value: "mixed", label: "Mixed", description: "Half multiple choice, half written" },
    ],
    hrCategories: ["General HR", "Behavioural (STAR)", "Situational", "Career goals and motivation", "Teamwork and leadership"],
    experienceLevels: ["Fresher", "Internship", "Experienced"],
    roles: [
      "Any role", "Software Engineer", "Frontend Developer", "Backend Developer", "Full Stack Developer",
      "Data Analyst", "Data Scientist", "DevOps Engineer", "QA / Test Engineer",
    ],
    companies: [
      "Any company", "Product companies", "Service companies", "Startups", "TCS", "Infosys", "Wipro",
      "Accenture", "Cognizant", "Capgemini", "Amazon", "Microsoft", "Google",
    ],
    durations: [0, 10, 15, 20, 30, 45],
    counts: [3, 5, 7, 10],
    modes: [
      { value: "practice", label: "Practice", description: "Untimed, with hints you can open per question" },
      { value: "mock", label: "Mock interview", description: "Timed, no hints - feedback at the end" },
    ],
  },
  modules: [
    { value: "aptitude", label: "Aptitude" },
    { value: "coding", label: "Coding" },
    { value: "technical", label: "Technical interview" },
    { value: "hr", label: "HR interview" },
  ],
};

let cache = null;
let pending = null;

export default function usePracticeOptions() {
  const [options, setOptions] = useState(cache || FALLBACK);

  useEffect(() => {
    if (cache) return undefined;
    let active = true;
    pending =
      pending ||
      apiGet("/options")
        .then((data) => {
          // Fill gaps, so an older backend that is still running can't break a page.
          cache = { ...FALLBACK, ...data.options, interview: { ...FALLBACK.interview, ...data.options.interview } };
          return cache;
        })
        .catch(() => FALLBACK);
    pending.then((value) => active && setOptions(value));
    return () => {
      active = false;
    };
  }, []);

  return options;
}

export const formatMinutes = (minutes) => (Number(minutes) === 0 ? "No time limit" : `${minutes} minutes`);
