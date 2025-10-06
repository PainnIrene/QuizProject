import mongoose from "mongoose";

// Base Question Schema (for inheritance)
const BaseQuestionSchema = new mongoose.Schema(
  {
    questionType: {
      type: String,
      enum: [
        "multiple_choice", // Current implementation
        "true_false", // True/False questions
        "fill_blank", // Fill in the blanks
        "matching", // Match items from two lists
        "ordering", // Put items in correct order
        "short_answer", // Short text answer
        "essay", // Long text answer
        "image_choice", // Multiple choice with images
        "drag_drop", // Drag and drop interface
        "slider", // Numerical slider
        "hotspot", // Click on image hotspots
      ],
      required: true,
      default: "multiple_choice",
    },
    question: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    explanation: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    points: {
      type: Number,
      default: 1,
      min: 1,
      max: 10,
    },
    timeLimit: {
      type: Number, // in seconds
      default: 30,
      min: 5,
      max: 300,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    tags: [String],
    mediaUrl: String, // For questions with images/videos
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    discriminatorKey: "questionType",
    collection: "questions",
  }
);

// Multiple Choice Question
const MultipleChoiceSchema = new mongoose.Schema({
  options: [
    {
      text: { type: String, required: true, trim: true },
      isCorrect: { type: Boolean, default: false },
      explanation: String,
    },
  ],
  allowMultiple: { type: Boolean, default: false }, // Allow multiple correct answers
});

// True/False Question
const TrueFalseSchema = new mongoose.Schema({
  correctAnswer: {
    type: Boolean,
    required: true,
  },
  trueExplanation: String,
  falseExplanation: String,
});

// Fill in the Blank Question
const FillBlankSchema = new mongoose.Schema({
  questionTemplate: {
    type: String,
    required: true, // e.g., "The capital of France is ___"
  },
  blanks: [
    {
      position: Number, // Position of blank in template
      correctAnswers: [String], // Multiple acceptable answers
      caseSensitive: { type: Boolean, default: false },
      exactMatch: { type: Boolean, default: false },
    },
  ],
});

// Matching Question
const MatchingSchema = new mongoose.Schema({
  leftColumn: [
    {
      id: String,
      text: String,
      mediaUrl: String,
    },
  ],
  rightColumn: [
    {
      id: String,
      text: String,
      mediaUrl: String,
    },
  ],
  correctMatches: [
    {
      leftId: String,
      rightId: String,
    },
  ],
});

// Ordering Question
const OrderingSchema = new mongoose.Schema({
  items: [
    {
      id: String,
      text: String,
      correctOrder: Number,
      mediaUrl: String,
    },
  ],
  orderingType: {
    type: String,
    enum: ["chronological", "alphabetical", "numerical", "custom"],
    default: "custom",
  },
});

// Short Answer Question
const ShortAnswerSchema = new mongoose.Schema({
  correctAnswers: [String], // Multiple acceptable answers
  maxLength: { type: Number, default: 200 },
  caseSensitive: { type: Boolean, default: false },
  exactMatch: { type: Boolean, default: false },
  keywordMatching: {
    enabled: { type: Boolean, default: false },
    keywords: [String],
    minimumMatches: { type: Number, default: 1 },
  },
});

// Essay Question
const EssaySchema = new mongoose.Schema({
  minWords: { type: Number, default: 50 },
  maxWords: { type: Number, default: 500 },
  gradingCriteria: [
    {
      criterion: String,
      points: Number,
      description: String,
    },
  ],
  sampleAnswer: String,
  autoGrading: {
    enabled: { type: Boolean, default: false },
    keywords: [String],
    sentimentAnalysis: { type: Boolean, default: false },
  },
});

// Image Choice Question
const ImageChoiceSchema = new mongoose.Schema({
  options: [
    {
      imageUrl: { type: String, required: true },
      text: String,
      isCorrect: { type: Boolean, default: false },
      altText: String, // For accessibility
    },
  ],
  allowMultiple: { type: Boolean, default: false },
});

// Drag and Drop Question
const DragDropSchema = new mongoose.Schema({
  draggableItems: [
    {
      id: String,
      text: String,
      imageUrl: String,
      category: String,
    },
  ],
  dropZones: [
    {
      id: String,
      label: String,
      acceptedCategories: [String],
      correctItems: [String], // IDs of correct draggable items
    },
  ],
});

// Slider Question (for numerical ranges)
const SliderSchema = new mongoose.Schema({
  minValue: { type: Number, required: true },
  maxValue: { type: Number, required: true },
  step: { type: Number, default: 1 },
  correctValue: { type: Number, required: true },
  tolerance: { type: Number, default: 0 }, // Acceptable range around correct value
  unit: String, // e.g., "kg", "%", "°C"
  showValue: { type: Boolean, default: true },
});

// Hotspot Question (click on image areas)
const HotspotSchema = new mongoose.Schema({
  imageUrl: { type: String, required: true },
  imageWidth: Number,
  imageHeight: Number,
  hotspots: [
    {
      id: String,
      x: Number, // X coordinate
      y: Number, // Y coordinate
      width: Number,
      height: Number,
      shape: {
        type: String,
        enum: ["rectangle", "circle"],
        default: "rectangle",
      },
      isCorrect: { type: Boolean, default: false },
      feedback: String,
    },
  ],
  allowMultiple: { type: Boolean, default: false },
});

// Create base model
const Question = mongoose.model("Question", BaseQuestionSchema);

// Create discriminator models
export const MultipleChoiceQuestion = Question.discriminator(
  "multiple_choice",
  MultipleChoiceSchema
);
export const TrueFalseQuestion = Question.discriminator(
  "true_false",
  TrueFalseSchema
);
export const FillBlankQuestion = Question.discriminator(
  "fill_blank",
  FillBlankSchema
);
export const MatchingQuestion = Question.discriminator(
  "matching",
  MatchingSchema
);
export const OrderingQuestion = Question.discriminator(
  "ordering",
  OrderingSchema
);
export const ShortAnswerQuestion = Question.discriminator(
  "short_answer",
  ShortAnswerSchema
);
export const EssayQuestion = Question.discriminator("essay", EssaySchema);
export const ImageChoiceQuestion = Question.discriminator(
  "image_choice",
  ImageChoiceSchema
);
export const DragDropQuestion = Question.discriminator(
  "drag_drop",
  DragDropSchema
);
export const SliderQuestion = Question.discriminator("slider", SliderSchema);
export const HotspotQuestion = Question.discriminator("hotspot", HotspotSchema);

export default Question;
