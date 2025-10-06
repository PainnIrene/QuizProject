import { GoogleGenerativeAI } from "@google/generative-ai";
// Validate API key presence
if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is not set in environment variables");
}

// Validate API key format
if (!process.env.GEMINI_API_KEY.startsWith("AIza")) {
  throw new Error(
    "GEMINI_API_KEY appears to be invalid. It should start with 'AIza'"
  );
}

// Initialize the API with your key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Get the model
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

export const generateQuiz = async (
  topic,
  numberOfQuestions,
  language = "en"
) => {
  try {
    console.log("Generating quiz for topic:", topic);
    console.log(
      "Using API key:",
      process.env.GEMINI_API_KEY.substring(0, 8) + "..."
    );

    const prompt = `You are an assistant that generates quizzes only in raw JSON format.

Generate a quiz in ${language} language with ${numberOfQuestions} multiple choice questions about the topic "${topic}".

Each question should be an object in this JSON array format:

[
  {
    "question_text": "What is the question?",
    "answer_a": "First option",
    "answer_b": "Second option",
    "answer_c": "Third option",
    "answer_d": "Fourth option",
    "correct_answer": "A or B or C or D",
    "explanation": "A short explanation why the answer is correct"
  },
  ...
]

Return **only** valid JSON. Do not add markdown, commentary, or explanation. Do not wrap in triple backticks.`;

    // Generate content
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Log raw response for debugging
    console.log("Raw Gemini response:", text.substring(0, 200) + "...");

    // Extract JSON from the response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.error("Raw response:", text);
      throw new Error("Could not parse quiz questions from response");
    }

    const questions = JSON.parse(jsonMatch[0]);
    return questions;
  } catch (error) {
    console.error("Error in generateQuiz:", error);
    if (error.message.includes("API_KEY_INVALID")) {
      throw new Error(
        "Invalid API key. Please check your GEMINI_API_KEY environment variable."
      );
    }
    throw error;
  }
};

// Add a test function to verify the setup
export const testGeminiConnection = async () => {
  try {
    console.log("Testing Gemini connection...");
    const result = await model.generateContent("Say hello!");
    const response = await result.response;
    const text = response.text();
    console.log("Gemini Test Response:", text);
    return true;
  } catch (error) {
    console.error("Gemini Connection Test Failed:", error);
    if (error.message.includes("API_KEY_INVALID")) {
      console.error(
        "API key validation failed. Please check your GEMINI_API_KEY."
      );
    }
    return false;
  }
};
