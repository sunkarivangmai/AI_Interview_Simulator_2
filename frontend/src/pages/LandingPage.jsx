import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bot,
  Mic,
  Code,
  Layers,
  BarChart3,
  FileCheck,
  ShieldCheck,
  Zap,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-dark-900 text-white flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-6 overflow-hidden">
        {/* Glow Spheres Background */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-brand-600/30 via-purple-600/20 to-pink-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto text-center space-y-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-xs font-semibold text-indigo-300 border border-indigo-500/30"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Next-Gen AI Interview Simulator 2.0</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight"
          >
            Master Technical Interviews with{' '}
            <span className="gradient-text">Real-Time AI Voice & Coding</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed"
          >
            Simulate real FAANG & Tier-1 technical rounds. Interactive AI speech recognition, live Monaco code execution, system design whiteboard, and instant diagnostic scorecards.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link
              to="/signup"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 shadow-glow flex items-center justify-center gap-2 transition-all hover:scale-105"
            >
              <span>Start Free Interview</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl font-semibold text-gray-300 glass-card hover:bg-gray-800 flex items-center justify-center gap-2 transition-colors"
            >
              <span>Explore Dashboard</span>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section id="features" className="py-20 px-6 bg-dark-800/50 border-y border-gray-800">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Built for <span className="gradient-text">Production Excellence</span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-sm md:text-base">
              Everything candidate engineers need to eliminate interview anxiety and land offer letters.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl glass-card space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Mic className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Voice & Speech Synthesis</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Natural turn-taking conversation powered by Speech Recognition and natural TTS voice. Speaks questions and analyzes spoken answers.
              </p>
            </div>

            <div className="p-8 rounded-3xl glass-card space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Code className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Monaco Code Sandbox</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Full-fledged code editor supporting JavaScript, Python, C++, and Java with real-time test case execution and hint generators.
              </p>
            </div>

            <div className="p-8 rounded-3xl glass-card space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">System Design Canvas</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Interactive architecture whiteboard. Drag API Gateways, Microservices, Redis Caches, and DB Shards to model high-scale infrastructure.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing / Tiers */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-bold text-white">Transparent Pricing</h2>
            <p className="text-gray-400 text-sm">Choose the prep tier that matches your career goal.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl glass-card border border-gray-800 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white">Starter Candidate</h3>
                <div className="mt-2 text-3xl font-extrabold text-white">$0 <span className="text-sm text-gray-400 font-normal">/ forever</span></div>
              </div>
              <ul className="space-y-3 text-sm text-gray-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 3 AI Mock Sessions</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Standard Technical Questions</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Basic Scorecard Breakdown</li>
              </ul>
              <Link to="/signup" className="block text-center py-3 rounded-xl bg-gray-800 hover:bg-gray-700 font-semibold text-sm text-white transition-colors">
                Get Started
              </Link>
            </div>

            <div className="p-8 rounded-3xl glass-panel border-2 border-brand-500 shadow-glow space-y-6 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-brand-600 text-[10px] uppercase tracking-wider font-extrabold text-white">
                Most Popular
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Pro Interviewer</h3>
                <div className="mt-2 text-3xl font-extrabold text-white">$19 <span className="text-sm text-gray-400 font-normal">/ month</span></div>
              </div>
              <ul className="space-y-3 text-sm text-gray-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Unlimited AI Mock Interviews</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Speech Voice Synthesis Mode</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Resume PDF Parser & AI Question Tailoring</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Live Monaco Coding & Test Cases</li>
              </ul>
              <Link to="/signup" className="block text-center py-3 rounded-xl bg-gradient-to-r from-brand-600 to-purple-600 font-semibold text-sm text-white shadow-glow transition-all hover:scale-105">
                Start Pro Trial
              </Link>
            </div>

            <div className="p-8 rounded-3xl glass-card border border-gray-800 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white">Enterprise & Team</h3>
                <div className="mt-2 text-3xl font-extrabold text-white">$49 <span className="text-sm text-gray-400 font-normal">/ month</span></div>
              </div>
              <ul className="space-y-3 text-sm text-gray-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Everything in Pro Tier</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Custom Interview Rubric Editor</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Admin Analytics Panel</li>
              </ul>
              <Link to="/signup" className="block text-center py-3 rounded-xl bg-gray-800 hover:bg-gray-700 font-semibold text-sm text-white transition-colors">
                Contact Sales
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
