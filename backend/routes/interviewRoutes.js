const express = require('express');
const router = express.Router();

const {
  createInterview,
  getInterviews,
  getInterviewById,
  submitQuestionAnswer,
  finishInterview,
  getDashboardStats,

  // NEW
  saveInterviewSettings,
  getInterviewSettings,

} = require('../controllers/interviewController');

const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

/* ===========================
   Interview Settings
=========================== */

// Save settings
router.post('/settings', saveInterviewSettings);

// Get saved settings
router.get('/settings', getInterviewSettings);

/* ===========================
   Dashboard
=========================== */

router.get('/dashboard/stats', getDashboardStats);

/* ===========================
   Interview APIs
=========================== */

router.post('/', createInterview);

router.get('/', getInterviews);

router.get('/:id', getInterviewById);

router.post('/:id/answer', submitQuestionAnswer);

router.post('/:id/finish', finishInterview);

module.exports = router;// const express = require('express');
// const router = express.Router();
// const {
//   createInterview,
//   getInterviews,
//   getInterviewById,
//   submitQuestionAnswer,
//   finishInterview,
//   getDashboardStats,
// } = require('../controllers/interviewController');
// const { protect } = require('../middlewares/authMiddleware');

// router.use(protect);

// router.post('/', createInterview);
// router.get('/', getInterviews);
// router.get('/dashboard/stats', getDashboardStats);
// router.get('/:id', getInterviewById);
// router.post('/:id/answer', submitQuestionAnswer);
// router.post('/:id/finish', finishInterview);

// module.exports = router;
