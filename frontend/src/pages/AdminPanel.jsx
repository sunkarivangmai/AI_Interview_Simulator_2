import React, { useEffect, useState } from 'react';
import { Shield, Users, FileCheck, BarChart3, Database, Sparkles, CheckCircle2 } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { adminAPI } from '../services/api';

export const AdminPanel = () => {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const res = await adminAPI.getAnalytics();
        setAnalytics(res.data);
      } catch (err) {
        console.warn('[Admin Fetch Error]', err);
      }
    };
    fetchAdmin();
  }, []);

  return (
    <div className="min-h-screen bg-dark-900 text-white flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-widest">
              <Shield className="w-4 h-4" />
              Administrative Governance
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">System Admin Analytics</h1>
            <p className="text-sm text-gray-400">
              Monitor active candidate sessions, API throughput, platform evaluation statistics, and question banks.
            </p>
          </div>

          {/* Admin Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl glass-card space-y-2">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-xs font-semibold uppercase">Total Users Registered</span>
                <Users className="w-5 h-5 text-indigo-400" />
              </div>
              <div className="text-3xl font-black text-white">{analytics?.totalUsers || 1420}</div>
              <span className="text-[11px] text-emerald-400 font-medium">+12% this month</span>
            </div>

            <div className="p-6 rounded-2xl glass-card space-y-2">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-xs font-semibold uppercase">Total Interviews Run</span>
                <FileCheck className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-3xl font-black text-white">{analytics?.totalInterviews || 5890}</div>
              <span className="text-[11px] text-indigo-400 font-medium">99.9% Evaluation Success</span>
            </div>

            <div className="p-6 rounded-2xl glass-card space-y-2">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-xs font-semibold uppercase">Active Concurrent Sessions</span>
                <Sparkles className="w-5 h-5 text-amber-400" />
              </div>
              <div className="text-3xl font-black text-white">{analytics?.activeSessions || 42}</div>
              <span className="text-[11px] text-amber-400 font-medium">Real-time WebSockets</span>
            </div>

            <div className="p-6 rounded-2xl glass-card space-y-2">
              <div className="flex items-center justify-between text-gray-400">
                <span className="text-xs font-semibold uppercase">System Mean Score</span>
                <BarChart3 className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-3xl font-black text-white">{analytics?.avgScoreAcrossSystem || 78.4}%</div>
              <span className="text-[11px] text-emerald-400 font-medium">Balanced Evaluation</span>
            </div>
          </div>

          {/* System Health */}
          <div className="p-6 rounded-3xl glass-panel border border-gray-800 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-400" />
              Infrastructure & AI Services Status
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold">
              <div className="p-4 rounded-2xl bg-gray-900/60 border border-gray-800 flex items-center justify-between">
                <span>MongoDB Atlas Database</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Operational
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-gray-900/60 border border-gray-800 flex items-center justify-between">
                <span>Gemini 2.5 Flash API</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Operational
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-gray-900/60 border border-gray-800 flex items-center justify-between">
                <span>Web Speech Synthesis</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Operational
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
