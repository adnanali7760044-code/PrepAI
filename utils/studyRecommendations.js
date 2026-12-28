
const { getAi } = require("./gemini");
const { generateContent } = require("./aiErrors");

async function generateStudyRecommendations(quizResults = [], aiClient = getAi()) {
    // Calculate aptitude performance from completed quizzes.
    const completedQuizzes = quizResults.filter(
        (quiz) => quiz.status === "completed"
    );

    let totalQuestions = 0;
    let totalCorrect = 0;
    const topicStats = {};

    for (const quiz of completedQuizzes) {
        const questions = Number(quiz.totalQuestions) || 0;
        const correct = Number(quiz.correctAnswers ?? quiz.score) || 0;

        totalQuestions += questions;
        totalCorrect += correct;

        const topic = quiz.topic || quiz.category || "General Aptitude";

        if (!topicStats[topic]) {
            topicStats[topic] = {
                questions: 0,
                correct: 0
            };
        }

        topicStats[topic].questions += questions;
        topicStats[topic].correct += correct;
    }

    const aptitudeAccuracy = totalQuestions > 0
        ? Math.round((totalCorrect / totalQuestions) * 100)
        : null;

    const aptitudeTopics = Object.entries(topicStats).map(
        ([topic, stats]) => ({
            topic,
            accuracy: stats.questions > 0
                ? Math.round((stats.correct / stats.questions) * 100)
                : 0,
            questionsAttempted: stats.questions
        })
    );

    const performanceData = {
        aptitude: {
            quizzesCompleted: completedQuizzes.length,
            questionsAttempted: totalQuestions,
            accuracy: aptitudeAccuracy,
            topics: aptitudeTopics
        },
        coding: {
            status: "Use saved coding attempts if available; otherwise assess with a beginner problem."
        },
        technicalInterview: {
            status: "Use saved technical interview evaluations if available; otherwise begin with core CS fundamentals."
        },
        hrInterview: {
            status: "Use saved HR interview evaluations if available; otherwise begin with common HR questions."
        }
    };

    const prompt = `
You are an AI placement preparation mentor for a computer science student.

Create a practical, personalized placement study plan covering ALL FIVE areas:
1. Aptitude
2. Coding and DSA
3. Technical Interview
4. HR Interview
5. Overall Placement Preparation

AVAILABLE PERFORMANCE DATA:
${JSON.stringify(performanceData, null, 2)}

REQUIREMENTS:
- Return valid JSON only. Do not use Markdown or code fences.
- Give a short, encouraging summary.
- Return exactly five recommendations, one for each area listed above.
- Each recommendation must contain:
  "topic": a clear module name,
  "priority": "High", "Medium", or "Low",
  "reason": why the student should work on it,
  "action": a specific task the student can complete,
  "duration": a realistic daily time such as "30 minutes".
- If aptitude accuracy is unavailable, recommend starting with a diagnostic quiz.
- If aptitude performance is available, use weak topics to personalize its recommendation.
- Do not claim to have coding or interview scores when those scores are not provided.
- For coding, suggest practicing DSA problems and explaining the solution and complexity.
- For technical interviews, suggest core CS topics such as OOP, DBMS, operating systems, computer networks, and project explanation.
- For HR interviews, suggest speaking practice for introduction, strengths, weaknesses, teamwork, and career goals.
- For overall placement preparation, include a balanced routine, resume/project improvement, and mock interviews.
- Keep the plan beginner-friendly and realistic for a college student.
- Avoid vague actions such as "study more" or "improve skills".

Use exactly this JSON structure:
{
  "summary": "Short overview of the complete placement plan",
  "recommendations": [
    {
      "topic": "Aptitude",
      "priority": "High",
      "reason": "Reason",
      "action": "Specific task",
      "duration": "30 minutes"
    }
  ]
}
`;

    const response = await generateContent(aiClient, {
        contents: prompt,
        config: {
            responseMimeType: "application/json"
        }
    });

    const responseText = response.text;

    if (!responseText) {
        throw new Error("AI returned an empty study plan.");
    }

    const studyPlan = JSON.parse(responseText);

    const validRecommendation = (recommendation) =>
        recommendation &&
        typeof recommendation === "object" &&
        typeof recommendation.topic === "string" &&
        recommendation.topic.trim() &&
        ["High", "Medium", "Low"].includes(recommendation.priority) &&
        typeof recommendation.reason === "string" &&
        recommendation.reason.trim() &&
        typeof recommendation.action === "string" &&
        recommendation.action.trim() &&
        typeof recommendation.duration === "string" &&
        recommendation.duration.trim();

    if (
        typeof studyPlan.summary !== "string" ||
        !studyPlan.summary.trim() ||
        !Array.isArray(studyPlan.recommendations) ||
        studyPlan.recommendations.length !== 5 ||
        !studyPlan.recommendations.every(validRecommendation)
    ) {
        throw new Error("AI returned an invalid study plan.");
    }

    return studyPlan;
}

module.exports = {
    generateStudyRecommendations
};