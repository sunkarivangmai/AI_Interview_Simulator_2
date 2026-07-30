const Report = require('../models/Report');

// @desc    Get report by interview ID
// @route   GET /api/reports/interview/:interviewId
// @access  Private
const getReportByInterviewId = async (req, res) => {
  try {
    const report = await Report.findOne({
      interview: req.params.interviewId,
      user: req.user._id,
    }).populate('interview');

    if (!report) {
      return res.status(404).json({ message: 'Report not found for this interview' });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all reports for user
// @route   GET /api/reports
// @access  Private
const getUserReports = async (req, res) => {
  try {
    const reports = await Report.find({ user: req.user._id })
      .populate('interview')
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getReportByInterviewId,
  getUserReports,
};
