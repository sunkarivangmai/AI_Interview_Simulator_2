import React from 'react';
import { Bot, Github, Twitter, Linkedin, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="border-t border-gray-800 bg-dark-900/90 text-gray-400 py-12 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-purple-600 flex items-center justify-center shadow-glow">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-white">AI Interview Simulator</span>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            Empowering candidates worldwide to master technical interviews with real-time AI speech synthesis, live code evaluation, and diagnostic analytics.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">
            Interview Prep
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li><a href="#" className="hover:text-indigo-400 transition-colors">Frontend Engineering</a></li>
            <li><a href="#" className="hover:text-indigo-400 transition-colors">Backend & Microservices</a></li>
            <li><a href="#" className="hover:text-indigo-400 transition-colors">System Design Architecture</a></li>
            <li><a href="#" className="hover:text-indigo-400 transition-colors">Behavioral & HR Round</a></li>
            <li><a href="#" className="hover:text-indigo-400 transition-colors">Machine Learning & Data Science</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">
            Platform
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li><a href="#" className="hover:text-indigo-400 transition-colors">Resume AI Parser</a></li>
            <li><a href="#" className="hover:text-indigo-400 transition-colors">Live Monaco Code Sandbox</a></li>
            <li><a href="#" className="hover:text-indigo-400 transition-colors">System Design Canvas</a></li>
            <li><a href="#" className="hover:text-indigo-400 transition-colors">Performance Radar</a></li>
            <li><a href="#" className="hover:text-indigo-400 transition-colors">Pricing & Plans</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">
            Connect
          </h4>
          <div className="flex gap-4">
            <a href="#" className="w-9 h-9 rounded-lg bg-gray-800 flex items-center justify-center text-gray-300 hover:text-white hover:bg-brand-600 transition-colors">
              <Github className="w-5 h-5" />
            </a>
            <a href="#" className="w-9 h-9 rounded-lg bg-gray-800 flex items-center justify-center text-gray-300 hover:text-white hover:bg-brand-600 transition-colors">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="#" className="w-9 h-9 rounded-lg bg-gray-800 flex items-center justify-center text-gray-300 hover:text-white hover:bg-brand-600 transition-colors">
              <Linkedin className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-gray-800/60 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 gap-4">
        <p>© {new Date().getFullYear()} AI Interview Simulator. Built for production excellence.</p>
        <div className="flex items-center gap-1">
          <span>Crafted with</span>
          <Heart className="w-3.5 h-3.5 text-red-500 fill-current inline" />
          <span>using React 19 & TailwindCSS</span>
        </div>
      </div>
    </footer>
  );
};
