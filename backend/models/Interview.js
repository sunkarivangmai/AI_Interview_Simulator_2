const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: [
        'Frontend',
        'Backend',
        'Full Stack',
        'Python',
        'Java',
        'Machine Learning',
        'Data Science',
        'DevOps',
        'Cloud',
        'React',
        'NodeJS',
        'System Design',
        'HR',
        'Behavioral',
        'Custom Interview',
      ],
      default: 'Full Stack',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Expert'],
      default: 'Medium',
    },
    experienceYears: {
      type: Number,
      default: 2,
    },
    mode: {
      type: String,
      enum: ['Voice', 'Text', 'Mixed'],
      default: 'Mixed',
    },
    durationMinutes: {
      type: Number,
      default: 30,
    },
    totalQuestions: {
      type: Number,
      default: 5,
    },
    currentQuestionIndex: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed', 'cancelled'],
      default: 'pending',
    },
    questions: [
      {
        questionId: { type: String, required: true },
        type: {
          type: String,
          enum: ['conceptual', 'coding', 'system-design', 'behavioral'],
          default: 'conceptual',
        },
        questionText: { type: String, required: true },
        codeSnippet: { type: String, default: '' },
        hints: [String],
        testCases: [
          {
            input: String,
            expectedOutput: String,
            isHidden: { type: Boolean, default: false },
          },
        ],
        userAnswer: { type: String, default: '' },
        userCode: { type: String, default: '' },
        userArchitectureDiagram: { type: String, default: '' },
        audioUrl: { type: String, default: '' },
        evaluation: {
          score: { type: Number, default: 0 }, // 0 to 100
          technicalScore: { type: Number, default: 0 },
          communicationScore: { type: Number, default: 0 },
          problemSolvingScore: { type: Number, default: 0 },
          feedback: { type: String, default: '' },
          suggestedImprovement: { type: String, default: '' },
          sampleAnswer: { type: String, default: '' },
        },
        answeredAt: Date,
      },
    ],
    summaryScore: {
      overall: { type: Number, default: 0 },
      technical: { type: Number, default: 0 },
      communication: { type: Number, default: 0 },
      confidence: { type: Number, default: 0 },
      problemSolving: { type: Number, default: 0 },
      coding: { type: Number, default: 0 },
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Interview', interviewSchema);
