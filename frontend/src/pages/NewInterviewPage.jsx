import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sliders,
  Upload,
  PlayCircle,
  FileText,
  CheckCircle2,
  AlertCircle,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { interviewAPI, resumeAPI } from '../services/api';

const CATEGORIES = [
  'Frontend',
  'Backend',
  'Full Stack',
  'Python',
  'Java',
  'Machine Learning',
  'Data Science',
  'DevOps',
  'Cloud',
  'React',
  'NodeJS',
  'System Design',
  'HR',
  'Behavioral',
  'Custom Interview',
];

export const NewInterviewPage = () => {
  const navigate = useNavigate();

  const [category, setCategory] = useState('Full Stack');
  const [difficulty, setDifficulty] = useState('Medium');
  const [experienceYears, setExperienceYears] = useState(2);
  const [mode, setMode] = useState('Mixed');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [totalQuestions, setTotalQuestions] = useState(5);

  const [resumeFile, setResumeFile] = useState(null);
  const [resumeData, setResumeData] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  // Load saved settings when page opens
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const res = await interviewAPI.getSettings();

      const settings = res.data;

      setCategory(settings.category || "Full Stack");
      setDifficulty(settings.difficulty || "Medium");
      setExperienceYears(settings.experienceYears || 2);
      setMode(settings.mode || "Mixed");
      setDurationMinutes(settings.durationMinutes || 30);
      setTotalQuestions(settings.totalQuestions || 5);
    } catch (err) {
      console.error(err);
    }
  };

  // Save Settings
  const handleSaveSettings = async () => {
    try {
      await interviewAPI.saveSettings({
        category,
        difficulty,
        experienceYears,
        mode,
        durationMinutes,
        totalQuestions,
      });

      alert("Settings saved successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to save settings.");
    }
  };
  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setResumeFile(file);
    setIsUploading(true);
    setErrorMsg('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await resumeAPI.upload(formData);
      setResumeData(res.data);
    } catch (err) {
      console.warn('[Resume Upload Error]', err);
      setErrorMsg(err.response?.data?.message || 'Resume upload failed. Continuing with standard settings.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleStartInterview = async () => {
    setIsCreating(true);
    setErrorMsg('');

    try {
      const res = await interviewAPI.create({
        title: `${category} Interview (${difficulty})`,
        category,
        difficulty,
        experienceYears,
        mode,
        durationMinutes,
        totalQuestions,
        resumeId: resumeData?._id,
      });

      // Navigate straight into active interview session
      navigate(`/interview/session/${res.data._id}`);
    } catch (err) {
      console.error('[Create Interview Error]', err);
      setErrorMsg(err.response?.data?.message || 'Failed to initialize session.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 text-white flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 max-w-5xl mx-auto space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-widest">
              <Sliders className="w-4 h-4 text-purple-400" />
              Configure AI Simulation Engine
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Setup New Interview Session</h1>
            <p className="text-sm text-gray-400">
              Customize technical domain, difficulty level, and resume context for personalized AI questions.
            </p>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Cols: Form Options */}
            <div className="lg:col-span-2 space-y-6">
              {/* Category Picker */}
              <div className="p-6 rounded-3xl glass-panel border border-gray-800 space-y-4">
                <label className="text-sm font-bold text-white uppercase tracking-wider block">
                  Select Technical Domain / Role
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`p-3 rounded-xl border text-xs font-semibold text-center transition-all ${category === cat
                        ? 'bg-brand-600 text-white border-brand-500 shadow-glow scale-105'
                        : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:text-white hover:border-gray-700'
                        }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Difficulty & Parameters */}
              <div className="p-6 rounded-3xl glass-panel border border-gray-800 space-y-6">
                {/* Difficulty */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-white uppercase tracking-wider block">
                    Difficulty Level
                  </label>
                  <div className="grid grid-cols-4 gap-3">
                    {['Easy', 'Medium', 'Hard', 'Expert'].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDifficulty(lvl)}
                        className={`py-2.5 rounded-xl border text-xs font-bold text-center transition-all ${difficulty === lvl
                          ? 'bg-purple-600 text-white border-purple-500 shadow-glow'
                          : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:text-white'
                          }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Experience & Questions Count */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-300">Years of Experience</label>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(Number(e.target.value))}
                      className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-300">Number of Questions</label>
                    <select
                      value={totalQuestions}
                      onChange={(e) => setTotalQuestions(Number(e.target.value))}
                      className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
                    >
                      <option value={3}>3 Questions (Quick Sprint)</option>
                      <option value={5}>5 Questions (Standard Round)</option>
                      <option value={10}>10 Questions (Comprehensive)</option>
                    </select>
                  </div>
                </div>

                {/* Mode Picker */}
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={handleSaveSettings}
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all"
                  >
                    💾 Save Changes
                  </button>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-300">Interaction Mode</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['Voice', 'Text', 'Mixed'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMode(m)}
                        className={`py-2 rounded-xl border text-xs font-bold transition-all ${mode === m
                          ? 'bg-emerald-600 text-white border-emerald-500 shadow-glow'
                          : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white'
                          }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Col: PDF Resume Upload & Launch */}
            <div className="space-y-6">
              <div className="p-6 rounded-3xl glass-panel border border-gray-800 space-y-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Resume Context (Optional)
                  </h3>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Upload PDF resume for AI to extract your core stack, projects, and tailor questions directly around your background.
                </p>

                <div className="border-2 border-dashed border-gray-700 hover:border-brand-500 rounded-2xl p-6 text-center space-y-3 transition-colors cursor-pointer relative bg-gray-900/40">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleResumeUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <Upload className="w-8 h-8 mx-auto text-indigo-400" />
                  <div className="text-xs font-medium text-gray-300">
                    {isUploading ? (
                      <span className="text-indigo-400 animate-pulse">Parsing PDF Resume...</span>
                    ) : resumeFile ? (
                      <span className="text-emerald-400 font-semibold">{resumeFile.name}</span>
                    ) : (
                      'Drag & drop PDF resume or click to upload'
                    )}
                  </div>
                </div>

                {resumeData && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Parsed Skills Detected:
                    </div>
                    <p className="text-[11px] text-gray-300">
                      {(resumeData.parsedData?.skills || []).slice(0, 8).join(', ')}
                    </p>
                  </div>
                )}
              </div>

              {/* Start Trigger */}
              <button
                type="button"
                onClick={handleStartInterview}
                disabled={isCreating}
                className="w-full py-4 rounded-2xl font-bold text-base text-white bg-gradient-to-r from-brand-600 via-purple-600 to-pink-600 hover:from-brand-500 hover:to-pink-500 shadow-glow flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95"
              >
                <PlayCircle className="w-6 h-6" />
                <span>{isCreating ? 'Initializing AI Engine...' : 'Begin Interview Session'}</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
