const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      index: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Expert'],
      default: 'Medium',
    },
    type: {
      type: String,
      enum: ['conceptual', 'coding', 'system-design', 'behavioral'],
      default: 'conceptual',
    },
    questionText: {
      type: String,
      required: true,
    },
    codeSnippet: {
      type: String,
      default: '',
    },
    hints: [String],
    testCases: [
      {
        input: String,
        expectedOutput: String,
        isHidden: Boolean,
      },
    ],
    sampleSolution: String,
    rubric: {
      keyPoints: [String],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);
