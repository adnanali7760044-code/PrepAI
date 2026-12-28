// Single source of truth for every practice option PrepAI offers.
// The backend validates requests against these lists, and the React app loads
// them from GET /api/options so the dropdowns always match what the server accepts.

const DIFFICULTIES = ["Easy", "Medium", "Hard"];

const MODES = [
    {
        value: "practice",
        label: "Practice mode",
        description: "Instant feedback, hints and solutions as you go",
    },
    {
        value: "test",
        label: "Test mode",
        description: "Timed, no hints - results only at the end",
    },
];

// 0 means "no time limit".
const TIME_LIMITS = [0, 5, 10, 15, 20, 30, 45, 60];

// ---------------------------------------------------------------- Aptitude
const APTITUDE_CATEGORIES = [
    {
        category: "Quantitative",
        topics: [
            "Percentages",
            "Profit and Loss",
            "Simple and Compound Interest",
            "Time and Work",
            "Time, Speed and Distance",
            "Number Systems",
            "Averages",
            "Ratio and Proportion",
            "Permutations and Combinations",
            "Probability",
        ],
    },
    {
        category: "Logical",
        topics: [
            "Logical Reasoning",
            "Number Series",
            "Blood Relations",
            "Coding-Decoding",
            "Seating Arrangement",
            "Syllogisms",
        ],
    },
    {
        category: "Verbal",
        topics: [
            "Synonyms and Antonyms",
            "Sentence Correction",
            "Reading Comprehension",
        ],
    },
];

const APTITUDE_TOPICS = APTITUDE_CATEGORIES.flatMap((group) => group.topics);

const APTITUDE_QUESTION_TYPES = [
    { value: "Mixed", description: "A balanced mix of question styles" },
    { value: "Conceptual", description: "Direct questions that test the concept" },
    { value: "Word problems", description: "Real-life scenarios to work through" },
    { value: "Shortcut-based", description: "Questions that reward quick tricks" },
    { value: "Data interpretation", description: "Read a small table or set of facts first" },
];

const APTITUDE_COUNTS = [5, 10, 15, 20];

// ------------------------------------------------------------------ Coding
const CODING_LANGUAGES = ["Python", "C", "C++", "Java", "JavaScript"];

const CODING_TOPICS = [
    "Arrays",
    "Strings",
    "Searching and Sorting",
    "Hashing",
    "Two Pointers",
    "Stacks and Queues",
    "Linked Lists",
    "Recursion",
    "Basic Mathematics",
    "Dynamic Programming",
];

const CODING_CATEGORIES = [
    { value: "Placement interview", description: "Classic questions asked in campus placements" },
    { value: "Fundamentals", description: "Build the core concept step by step" },
    { value: "Competitive programming", description: "Tighter constraints, efficient solutions" },
    { value: "Real-world scenario", description: "A practical story around the algorithm" },
];

const CODING_COUNTS = [1, 2, 3, 5, 10];

// --------------------------------------------------------------- Interview
// The first six are the original PrepAI subjects (kept for saved interviews).
const TECHNICAL_SUBJECTS = [
    "Data Structures and Algorithms",
    "OOP",
    "DBMS",
    "Operating Systems",
    "Computer Networks",
    "General Technical",
    "Programming Fundamentals",
    "SQL",
    "Java",
    "Python",
    "C",
    "C++",
    "JavaScript",
    "Web Development",
    "Software Engineering",
];

// written = type an answer; mcq = choose one of four options; mixed = both.
const TECHNICAL_FORMATS = [
    { value: "written", label: "Written answers", description: "Explain in your own words, as in a real interview" },
    { value: "mcq", label: "Multiple choice", description: "Four options with one correct answer" },
    { value: "mixed", label: "Mixed", description: "Half multiple choice, half written" },
];

const HR_CATEGORIES = [
    "General HR",
    "Behavioural (STAR)",
    "Situational",
    "Career goals and motivation",
    "Teamwork and leadership",
];

const EXPERIENCE_LEVELS = ["Fresher", "Internship", "Experienced"];

const TARGET_ROLES = [
    "Any role",
    "Software Engineer",
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Data Analyst",
    "Data Scientist",
    "DevOps Engineer",
    "QA / Test Engineer",
];

const TARGET_COMPANIES = [
    "Any company",
    "Product companies",
    "Service companies",
    "Startups",
    "TCS",
    "Infosys",
    "Wipro",
    "Accenture",
    "Cognizant",
    "Capgemini",
    "Amazon",
    "Microsoft",
    "Google",
];

const INTERVIEW_DURATIONS = [0, 10, 15, 20, 30, 45];
const INTERVIEW_COUNTS = [3, 5, 7, 10];

const INTERVIEW_MODES = [
    { value: "practice", label: "Practice", description: "Untimed, with hints you can open per question" },
    { value: "mock", label: "Mock interview", description: "Timed, no hints - feedback at the end" },
];

const LEARNING_MODULES = [
    { value: "aptitude", label: "Aptitude" },
    { value: "coding", label: "Coding" },
    { value: "technical", label: "Technical interview" },
    { value: "hr", label: "HR interview" },
];

function getOptionsCatalog() {
    return {
        difficulties: DIFFICULTIES,
        modes: MODES,
        timeLimits: TIME_LIMITS,
        aptitude: {
            categories: APTITUDE_CATEGORIES,
            questionTypes: APTITUDE_QUESTION_TYPES,
            counts: APTITUDE_COUNTS,
        },
        coding: {
            languages: CODING_LANGUAGES,
            topics: CODING_TOPICS,
            categories: CODING_CATEGORIES,
            counts: CODING_COUNTS,
        },
        interview: {
            technicalSubjects: TECHNICAL_SUBJECTS,
            formats: TECHNICAL_FORMATS,
            hrCategories: HR_CATEGORIES,
            experienceLevels: EXPERIENCE_LEVELS,
            roles: TARGET_ROLES,
            companies: TARGET_COMPANIES,
            durations: INTERVIEW_DURATIONS,
            counts: INTERVIEW_COUNTS,
            modes: INTERVIEW_MODES,
        },
        modules: LEARNING_MODULES,
    };
}

module.exports = {
    APTITUDE_CATEGORIES,
    APTITUDE_COUNTS,
    APTITUDE_QUESTION_TYPES,
    APTITUDE_TOPICS,
    CODING_CATEGORIES,
    CODING_COUNTS,
    CODING_LANGUAGES,
    CODING_TOPICS,
    DIFFICULTIES,
    EXPERIENCE_LEVELS,
    HR_CATEGORIES,
    INTERVIEW_COUNTS,
    INTERVIEW_DURATIONS,
    INTERVIEW_MODES,
    LEARNING_MODULES,
    MODES,
    TARGET_COMPANIES,
    TARGET_ROLES,
    TECHNICAL_FORMATS,
    TECHNICAL_SUBJECTS,
    TIME_LIMITS,
    getOptionsCatalog,
};
