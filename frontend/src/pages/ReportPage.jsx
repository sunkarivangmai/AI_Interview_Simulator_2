import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Award,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Download,
  Calendar,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { reportAPI } from '../services/api';

export const ReportPage = () => {
  const { interviewId } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await reportAPI.getByInterviewId(interviewId);
        setReport(res.data);
      } catch (err) {
        console.error('[Report Fetch Error]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [interviewId]);

  const handleDownloadPDF = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 text-white flex items-center justify-center">
        <Sparkles className="w-8 h-8 text-brand-500 animate-spin" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-dark-900 text-white flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-4">
          <p className="text-gray-400">Report details not found for this session.</p>
          <Link to="/dashboard" className="px-4 py-2 rounded-xl bg-brand-600 font-semibold text-xs">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-900 text-white flex flex-col print:bg-white print:text-black">
      <div className="print:hidden">
        <Navbar />
      </div>

      <main className="max-w-6xl mx-auto w-full p-6 md:p-8 space-y-8">
        {/* Navigation & Header Actions */}
        <div className="flex items-center justify-between print:hidden">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>

          <button
            onClick={handleDownloadPDF}
            className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 shadow-glow flex items-center gap-2 transition-all hover:scale-105"
          >
            <Download className="w-4 h-4" />
            <span>Download Diagnostic PDF</span>
          </button>
        </div>

        {/* Hero Score Overview */}
        <div className="p-8 rounded-3xl glass-panel border border-gray-800 bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-dark-800 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-widest">
              <Sparkles className="w-4 h-4" />
              AI Evaluation Report Completed
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Candidate Diagnostic Scorecard</h1>
            <p className="text-sm text-gray-400">
              Domain: <strong className="text-white">{report.interview?.category || 'Full Stack'}</strong> | Level:{' '}
              <strong className="text-white">{report.interview?.difficulty || 'Medium'}</strong>
            </p>
          </div>

          <div className="flex items-center gap-6 p-6 rounded-2xl bg-gray-900/80 border border-gray-800 shadow-glow">
            <div className="text-center">
              <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                {report.overallScore}%
              </div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Overall Score</span>
            </div>
          </div>
        </div>

        {/* Score Categories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="p-4 rounded-2xl glass-card text-center space-y-1">
            <span className="text-[10px] text-gray-400 font-bold uppercase">Technical</span>
            <div className="text-2xl font-black text-indigo-400">{report.technicalScore}%</div>
          </div>
          <div className="p-4 rounded-2xl glass-card text-center space-y-1">
            <span className="text-[10px] text-gray-400 font-bold uppercase">Communication</span>
            <div className="text-2xl font-black text-pink-400">{report.communicationScore}%</div>
          </div>
          <div className="p-4 rounded-2xl glass-card text-center space-y-1">
            <span className="text-[10px] text-gray-400 font-bold uppercase">Grammar</span>
            <div className="text-2xl font-black text-purple-400">{report.grammarScore}%</div>
          </div>
          <div className="p-4 rounded-2xl glass-card text-center space-y-1">
            <span className="text-[10px] text-gray-400 font-bold uppercase">Confidence</span>
            <div className="text-2xl font-black text-emerald-400">{report.confidenceScore}%</div>
          </div>
          <div className="p-4 rounded-2xl glass-card text-center space-y-1">
            <span className="text-[10px] text-gray-400 font-bold uppercase">Coding</span>
            <div className="text-2xl font-black text-cyan-400">{report.codingScore}%</div>
          </div>
          <div className="p-4 rounded-2xl glass-card text-center space-y-1">
            <span className="text-[10px] text-gray-400 font-bold uppercase">Problem Solving</span>
            <div className="text-2xl font-black text-amber-400">{report.problemSolvingScore}%</div>
          </div>
        </div>

        {/* Strengths & Weaknesses Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-6 rounded-3xl glass-panel border border-emerald-500/20 space-y-4">
            <h3 className="text-base font-bold text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              Key Demonstrated Strengths
            </h3>
            <ul className="space-y-2.5 text-sm text-gray-300">
              {report.strengths.map((str, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-amber-500/20 space-y-4">
            <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Areas for Improvement
            </h3>
            <ul className="space-y-2.5 text-sm text-gray-300">
              {report.weaknesses.map((wk, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-amber-400">•</span>
                  <span>{wk}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Personalized Roadmap Timeline */}
        <div className="p-6 rounded-3xl glass-panel border border-gray-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            Tailored AI Action Plan & Study Roadmap
          </h3>

          <div className="space-y-3">
            {report.personalizedRoadmap.map((item) => (
              <div key={item.step} className="p-4 rounded-2xl bg-gray-900/60 border border-gray-800 flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-brand-600/20 border border-brand-500/40 text-brand-400 font-extrabold flex items-center justify-center flex-shrink-0 text-sm">
                  {item.step}
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">{item.topic}</h4>
                  <p className="text-xs text-gray-400">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Learning Resources */}
        <div className="p-6 rounded-3xl glass-panel border border-gray-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-400" />
            Recommended Learning Resources
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.learningResources.map((res, idx) => (
              <a
                key={idx}
                href={res.url}
                target="_blank"
                rel="noreferrer"
                className="p-4 rounded-2xl glass-card border border-gray-800 flex items-center justify-between hover:border-brand-500 transition-colors"
              >
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">{res.title}</h4>
                  <span className="text-[10px] font-bold text-indigo-400 uppercase">{res.type}</span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Detailed Q&A Breakdown */}
        <div className="p-6 rounded-3xl glass-panel border border-gray-800 space-y-4">
          <h3 className="text-base font-bold text-white">Question-by-Question Diagnostic Analysis</h3>
          <div className="space-y-4">
            {report.detailedQnABreakdown.map((q) => (
              <div key={q.questionIndex} className="p-5 rounded-2xl bg-gray-900/60 border border-gray-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-indigo-400">Question #{q.questionIndex}</span>
                  <span className="px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    Score: {q.score}/100
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white">{q.questionText}</h4>
                <div className="p-3 rounded-xl bg-black/40 text-xs text-gray-300">
                  <strong>Candidate Response:</strong> {q.userAnswer}
                </div>
                <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-800/40 text-xs text-indigo-200">
                  <strong>AI Feedback:</strong> {q.aiFeedback}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
