const Interview = require('../models/Interview');
const InterviewSettings = require('../models/InterviewSettings');
const Report = require('../models/Report');
const {
  generateInterviewQuestions,
  evaluateCandidateAnswer,
  generateFinalReportAI,
} = require('../services/aiService');

// @desc    Create and initialize a new interview session
// @route   POST /api/interviews
// @access  Private
// @desc    Save interview settings
// @route   POST /api/interviews/settings
// @access  Private
const saveInterviewSettings = async (req, res) => {
  try {
    const {
      category,
      difficulty,
      experienceYears,
      mode,
      durationMinutes,
      totalQuestions,
    } = req.body;

    const settings = await InterviewSettings.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        category,
        difficulty,
        experienceYears,
        mode,
        durationMinutes,
        totalQuestions,
      },
      {
        new: true,
        upsert: true,
      }
    );

    res.json({
      success: true,
      message: "Settings saved successfully.",
      settings,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: error.message,
    });
  }
};

// @desc    Get interview settings
// @route   GET /api/interviews/settings
// @access  Private
const getInterviewSettings = async (req, res) => {
  try {
    let settings = await InterviewSettings.findOne({
      user: req.user._id,
    });

    if (!settings) {
      settings = await InterviewSettings.create({
        user: req.user._id,
      });
    }

    res.json(settings);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: error.message,
    });
  }
};
const createInterview = async (req, res) => {
  try {
    const {
      title,
      category,
      difficulty,
      experienceYears,
      mode,
      durationMinutes,
      totalQuestions,
      resumeId,
    } = req.body;
    console.log({
      category,
      difficulty,
      experienceYears,
      totalQuestions,
    });
    // Generate questions using AI / fallback service
    const questions = await generateInterviewQuestions({
      category: category || 'Full Stack',
      difficulty: difficulty || 'Medium',
      experienceYears: experienceYears || 2,
      totalQuestions: Number(totalQuestions) || 5,
    });

    const interview = await Interview.create({
      user: req.user._id,
      title: title || `${category || 'Full Stack'} Interview`,
      category: category || 'Full Stack',
      difficulty: difficulty || 'Medium',
      experienceYears: experienceYears || 2,
      mode: mode || 'Mixed',
      durationMinutes: Number(durationMinutes) || 30,
      totalQuestions: questions.length,
      questions,
      resumeId,
      status: 'in-progress',
    });

    res.status(201).json(interview);
  } catch (error) {
    console.error('[Create Interview Error]', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's interviews
// @route   GET /api/interviews
// @access  Private
const getInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(interviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get interview by ID
// @route   GET /api/interviews/:id
// @access  Private
const getInterviewById = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({ message: 'Interview session not found' });
    }

    res.json(interview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit answer for a specific question & evaluate
// @route   POST /api/interviews/:id/answer
// @access  Private
const submitQuestionAnswer = async (req, res) => {
  try {
    const { questionIndex, userAnswer, userCode, userArchitectureDiagram } = req.body;

    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({ message: 'Interview session not found' });
    }

    const qIdx = Number(questionIndex);
    if (isNaN(qIdx) || qIdx < 0 || qIdx >= interview.questions.length) {
      return res.status(400).json({ message: 'Invalid question index' });
    }

    const currentQ = interview.questions[qIdx];
    currentQ.userAnswer = userAnswer || '';
    currentQ.userCode = userCode || '';
    currentQ.userArchitectureDiagram = userArchitectureDiagram || '';
    currentQ.answeredAt = new Date();

    // AI Evaluation
    const evaluation = await evaluateCandidateAnswer({
      questionText: currentQ.questionText,
      userAnswer: currentQ.userAnswer,
      userCode: currentQ.userCode,
      category: interview.category,
      difficulty: interview.difficulty,
    });

    currentQ.evaluation = evaluation;

    // Update index progression
    interview.currentQuestionIndex = Math.min(
      interview.questions.length - 1,
      qIdx + 1
    );

    await interview.save();

    res.json({
      questionIndex: qIdx,
      evaluation,
      nextQuestionIndex: interview.currentQuestionIndex,
      isCompleted: qIdx === interview.questions.length - 1,
    });
  } catch (error) {
    console.error('[Submit Answer Error]', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Finish interview and compute final report
// @route   POST /api/interviews/:id/finish
// @access  Private
const finishInterview = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({ message: 'Interview session not found' });
    }

    interview.status = 'completed';

    // Calculate aggregated scores
    const evaluatedQs = interview.questions.filter((q) => q.evaluation);
    const count = evaluatedQs.length || 1;

    const summaryScore = {
      overall: Math.round(evaluatedQs.reduce((acc, q) => acc + (q.evaluation.score || 0), 0) / count),
      technical: Math.round(evaluatedQs.reduce((acc, q) => acc + (q.evaluation.technicalScore || 0), 0) / count),
      communication: Math.round(evaluatedQs.reduce((acc, q) => acc + (q.evaluation.communicationScore || 0), 0) / count),
      problemSolving: Math.round(evaluatedQs.reduce((acc, q) => acc + (q.evaluation.problemSolvingScore || 0), 0) / count),
      confidence: Math.round(evaluatedQs.reduce((acc, q) => acc + (q.evaluation.communicationScore || 0), 0) / count),
      coding: Math.round(evaluatedQs.reduce((acc, q) => acc + (q.evaluation.technicalScore || 0), 0) / count),
    };

    interview.summaryScore = summaryScore;
    await interview.save();

    // Check if report exists or create new
    let report = await Report.findOne({ interview: interview._id });
    if (!report) {
      const aiReportData = await generateFinalReportAI({
        interview,
        questionsWithAnswers: interview.questions,
      });

      report = await Report.create({
        interview: interview._id,
        user: req.user._id,
        overallScore: summaryScore.overall || aiReportData.overallScore,
        technicalScore: summaryScore.technical || aiReportData.technicalScore,
        communicationScore: summaryScore.communication || aiReportData.communicationScore,
        grammarScore: aiReportData.grammarScore || 90,
        confidenceScore: summaryScore.confidence || aiReportData.confidenceScore,
        codingScore: summaryScore.coding || aiReportData.codingScore,
        problemSolvingScore: summaryScore.problemSolving || aiReportData.problemSolvingScore,
        strengths: aiReportData.strengths,
        weaknesses: aiReportData.weaknesses,
        recommendations: aiReportData.recommendations,
        personalizedRoadmap: aiReportData.personalizedRoadmap,
        learningResources: aiReportData.learningResources,
        detailedQnABreakdown: interview.questions.map((q, idx) => ({
          questionIndex: idx + 1,
          questionText: q.questionText,
          userAnswer: q.userAnswer || q.userCode || 'No response provided',
          score: q.evaluation?.score || 0,
          aiFeedback: q.evaluation?.feedback || 'N/A',
          idealAnswer: q.evaluation?.sampleAnswer || 'N/A',
        })),
      });
    }

    res.json({ interview, report });
  } catch (error) {
    console.error('[Finish Interview Error]', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get dashboard metrics & user summary stats
// @route   GET /api/interviews/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res) => {
  try {
    const interviews = await Interview.find({
      user: req.user._id,
      status: 'completed',
    }).sort({ createdAt: -1 });

    const totalInterviews = interviews.length;

    let avgScore = 0;
    let avgTechnical = 0;
    let avgCommunication = 0;
    let avgConfidence = 0;

    if (totalInterviews > 0) {
      avgScore = Math.round(interviews.reduce((acc, i) => acc + (i.summaryScore?.overall || 0), 0) / totalInterviews);
      avgTechnical = Math.round(interviews.reduce((acc, i) => acc + (i.summaryScore?.technical || 0), 0) / totalInterviews);
      avgCommunication = Math.round(interviews.reduce((acc, i) => acc + (i.summaryScore?.communication || 0), 0) / totalInterviews);
      avgConfidence = Math.round(interviews.reduce((acc, i) => acc + (i.summaryScore?.confidence || 0), 0) / totalInterviews);
    }

    const recentInterviews = interviews.slice(0, 5);

    res.json({
      totalInterviews,
      avgScore,
      avgTechnical,
      avgCommunication,
      avgConfidence,
      recentInterviews,
      skillGraph: [
        { subject: 'Technical', A: avgTechnical || 75, fullMark: 100 },
        { subject: 'Communication', A: avgCommunication || 80, fullMark: 100 },
        { subject: 'Problem Solving', A: avgScore || 70, fullMark: 100 },
        { subject: 'System Architecture', A: Math.max(50, avgTechnical - 10), fullMark: 100 },
        { subject: 'Coding Speed', A: Math.max(60, avgTechnical - 5), fullMark: 100 },
        { subject: 'Confidence', A: avgConfidence || 85, fullMark: 100 },
      ],
      progressGraph: interviews.slice(0, 7).reverse().map((item, idx) => ({
        session: `Session ${idx + 1}`,
        score: item.summaryScore?.overall || 70,
        technical: item.summaryScore?.technical || 75,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createInterview,
  getInterviews,
  getInterviewById,
  submitQuestionAnswer,
  finishInterview,
  getDashboardStats,
  saveInterviewSettings,
  getInterviewSettings,
};
