const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fileName: String,
    filePath: String,
    rawText: String,
    parsedData: {
      name: String,
      email: String,
      phone: String,
      skills: [String],
      experience: [
        {
          role: String,
          company: String,
          duration: String,
          description: String,
        },
      ],
      projects: [
        {
          title: String,
          technologies: [String],
          description: String,
        },
      ],
      education: [
        {
          degree: String,
          institution: String,
          year: String,
        },
      ],
      certifications: [String],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resume', resumeSchema);
