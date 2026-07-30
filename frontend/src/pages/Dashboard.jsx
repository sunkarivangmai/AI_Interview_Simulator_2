import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import {
  PlayCircle,
  Award,
  TrendingUp,
  Brain,
  MessageSquare,
  Sparkles,
  Calendar,
  ChevronRight,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { interviewAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await interviewAPI.getDashboardStats();
        setStats(res.data);
      } catch (err) {
        console.warn('[Dashboard Fetch Error]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  return (
    <div className="min-h-screen bg-dark-900 text-white flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto space-y-8">
          {/* Header Banner */}
          <div className="p-8 rounded-3xl glass-panel border border-gray-800 bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-dark-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
            <div className="space-y-2 relative z-10">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-widest">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Candidate Command Center
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight">
                Welcome back, <span className="gradient-text">{user?.name || 'Engineer'}</span>
              </h1>
              <p className="text-sm text-gray-400 max-w-xl leading-relaxed">
                Ready for your next mock interview? Target Role: <strong className="text-white">{user?.targetRole || 'Full Stack Engineer'}</strong>
              </p>
            </div>

            <Link
              to="/interview/new"
              className="px-6 py-3.5 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 shadow-glow flex items-center gap-2 transition-all hover:scale-105"
            >
              <PlayCircle className="w-5 h-5" />
              <span>Launch AI Mock Interview</span>
            </Link>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl glass-card space-y-2">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Total Mock Sessions</span>
                <Brain className="w-5 h-5 text-indigo-400" />
              </div>
              <div className="text-3xl font-black text-white">{stats?.totalInterviews || 0}</div>
              <span className="text-[11px] text-emerald-400 font-medium">Session History</span>
            </div>

            <div className="p-6 rounded-2xl glass-card space-y-2">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Average Composite Score</span>
                <Award className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-3xl font-black text-white">{stats?.avgScore || 0}%</div>
              <span className="text-[11px] text-indigo-400 font-medium">Top 15% Candidate Percentile</span>
            </div>

            <div className="p-6 rounded-2xl glass-card space-y-2">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Technical Accuracy</span>
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-3xl font-black text-white">{stats?.avgTechnical || 0}%</div>
              <span className="text-[11px] text-gray-400 font-medium">Code & Architecture</span>
            </div>

            <div className="p-6 rounded-2xl glass-card space-y-2">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Communication Rating</span>
                <MessageSquare className="w-5 h-5 text-pink-400" />
              </div>
              <div className="text-3xl font-black text-white">{stats?.avgCommunication || 0}%</div>
              <span className="text-[11px] text-emerald-400 font-medium">Speech Clarity & Pacing</span>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Skill Radar Chart */}
            <div className="p-6 rounded-3xl glass-panel border border-gray-800 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-400" />
                Technical Competency Radar
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={stats?.skillGraph || []}>
                    <PolarGrid stroke="#374151" />
                    <PolarAngleAxis dataKey="subject" stroke="#9CA3AF" tick={{ fontSize: 11 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#4B5563" />
                    <Radar name="Candidate" dataKey="A" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.4} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Progress Timeline Chart */}
            <div className="p-6 rounded-3xl glass-panel border border-gray-800 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Score Trend Across Sessions
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats?.progressGraph || []}>
                    <defs>
                      <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366F1" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="session" stroke="#6B7280" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} stroke="#6B7280" tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px', fontSize: '12px' }} />
                    <Area type="monotone" dataKey="score" stroke="#6366F1" fillOpacity={1} fill="url(#scoreColor)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Interviews List */}
          <div className="p-6 rounded-3xl glass-panel border border-gray-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-400" />
                Recent Mock Interview Sessions
              </h3>
              <Link to="/interview/new" className="text-xs font-semibold text-indigo-400 hover:underline">
                View All
              </Link>
            </div>

            {stats?.recentInterviews?.length > 0 ? (
              <div className="space-y-3">
                {stats.recentInterviews.map((item) => (
                  <div
                    key={item._id}
                    className="p-4 rounded-2xl bg-gray-900/60 border border-gray-800 flex items-center justify-between hover:border-gray-700 transition-colors"
                  >
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white">{item.title}</h4>
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span className="px-2 py-0.5 rounded bg-gray-800 text-indigo-300 font-semibold">{item.category}</span>
                        <span>Difficulty: {item.difficulty}</span>
                        <span>Mode: {item.mode}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-lg font-black text-emerald-400">
                          {item.summaryScore?.overall || 80}%
                        </div>
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider">Score</span>
                      </div>
                      <Link
                        to={`/report/${item._id}`}
                        className="p-2 rounded-xl bg-gray-800 hover:bg-brand-600 text-gray-300 hover:text-white transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-gray-500 space-y-3">
                <Brain className="w-10 h-10 mx-auto text-gray-600" />
                <p className="text-sm">No interviews completed yet. Click "Launch AI Mock Interview" to begin your first session!</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
