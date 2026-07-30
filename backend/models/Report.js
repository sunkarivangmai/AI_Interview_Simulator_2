const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    interview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    overallScore: { type: Number, default: 0 },
    technicalScore: { type: Number, default: 0 },
    communicationScore: { type: Number, default: 0 },
    grammarScore: { type: Number, default: 0 },
    confidenceScore: { type: Number, default: 0 },
    codingScore: { type: Number, default: 0 },
    problemSolvingScore: { type: Number, default: 0 },

    strengths: [String],
    weaknesses: [String],
    recommendations: [String],
    
    personalizedRoadmap: [
      {
        step: Number,
        topic: String,
        description: String,
        estimatedDays: Number,
      },
    ],
    learningResources: [
      {
        title: String,
        type: { type: String, enum: ['Article', 'Video', 'Documentation', 'Book', 'Course'], default: 'Documentation' },
        url: String,
      },
    ],
    detailedQnABreakdown: [
      {
        questionIndex: Number,
        questionText: String,
        userAnswer: String,
        score: Number,
        aiFeedback: String,
        idealAnswer: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
