const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const connectDB = require('./config/db');

const app = express();

// Connect MongoDB
connectDB();

// Middlewares
app.use(cors({
  origin: true,
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Home Route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🚀 AI Interview Simulator Backend is Running',
    documentation: {
      health: '/api/health',
      auth: '/api/auth',
      interviews: '/api/interviews',
      resumes: '/api/resumes',
      reports: '/api/reports'
    }
  });
});

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'online',
    app: 'AI Interview Simulator API',
    time: new Date().toISOString()
  });
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/interviews', require('./routes/interviewRoutes'));
app.use('/api/resumes', require('./routes/resumeRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route Not Found'
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});// const express = require('express');
// const cors = require('cors');
// const dotenv = require('dotenv');
// const path = require('path');
// const connectDB = require('./config/db');

// // Load environment variables
// dotenv.config();

// // Connect MongoDB database
// connectDB();

// const app = express();

// // Middlewares
// app.use(cors({ origin: true, credentials: true }));
// app.use(express.json({ limit: '10mb' }));
// app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// // Serve static uploads
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// // API Routes
// app.use('/api/auth', require('./routes/authRoutes'));
// app.use('/api/interviews', require('./routes/interviewRoutes'));
// app.use('/api/resumes', require('./routes/resumeRoutes'));
// app.use('/api/reports', require('./routes/reportRoutes'));

// // Health Check Route
// app.get('/api/health', (req, res) => {
//   res.json({
//     status: 'online',
//     app: 'AI Interview Simulator API',
//     timestamp: new Date().toISOString(),
//   });
// });

// // Admin Analytics API
// app.get('/api/admin/analytics', require('./middlewares/authMiddleware').protect, require('./middlewares/authMiddleware').adminOnly, (req, res) => {
//   res.json({
//     totalUsers: 1420,
//     totalInterviews: 5890,
//     activeSessions: 42,
//     avgScoreAcrossSystem: 78.4,
//     questionsAnswered: 29450,
//   });
// });

// // Error handling middleware
// app.use((err, req, res, next) => {
//   console.error('[Global Express Error]', err.stack);
//   res.status(err.status || 500).json({
//     message: err.message || 'Internal Server Error',
//   });
// });

// const PORT = process.env.PORT || 5000;

// app.listen(PORT, () => {
//   console.log(`[Server] AI Interview Simulator API running on port ${PORT}`);
// });
