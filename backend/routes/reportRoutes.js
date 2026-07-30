const express = require('express');
const router = express.Router();
const {
  getReportByInterviewId,
  getUserReports,
} = require('../controllers/reportController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);
router.get('/', getUserReports);
router.get('/interview/:interviewId', getReportByInterviewId);

module.exports = router;
