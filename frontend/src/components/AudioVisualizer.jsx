import React from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';

export const AudioVisualizer = ({ isListening, isSpeaking, onMicToggle }) => {
  return (
    <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-gray-800/40 border border-gray-700/60 shadow-glass space-y-4">
      {/* Dynamic Animated Bars */}
      <div className="flex items-center justify-center gap-1.5 h-16 w-full">
        {[40, 70, 30, 90, 50, 80, 45, 95, 60, 35, 75, 50].map((height, i) => (
          <div
            key={i}
            className={`w-1.5 rounded-full transition-all duration-300 ${
              isListening
                ? 'bg-gradient-to-t from-emerald-500 to-teal-400 animate-wave-bar'
                : isSpeaking
                ? 'bg-gradient-to-t from-brand-500 to-purple-400 animate-pulse'
                : 'bg-gray-700 h-3'
            }`}
            style={{
              animationDelay: isListening ? `${i * 0.1}s` : '0s',
              height: isListening || isSpeaking ? `${height}%` : '12px',
            }}
          />
        ))}
      </div>

      {/* Status Badge */}
      <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border">
        {isListening ? (
          <span className="flex items-center gap-1.5 text-emerald-400 border-emerald-500/30 bg-emerald-500/10">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Listening to your answer...
          </span>
        ) : isSpeaking ? (
          <span className="flex items-center gap-1.5 text-indigo-400 border-indigo-500/30 bg-indigo-500/10">
            <Volume2 className="w-3.5 h-3.5 animate-bounce" />
            AI Interviewer Speaking...
          </span>
        ) : (
          <span className="text-gray-400 border-gray-700 bg-gray-800/60">
            Mic Ready — Click Record to Answer
          </span>
        )}
      </div>

      {/* Mic Trigger Button */}
      <button
        onClick={onMicToggle}
        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all transform active:scale-95 shadow-glow ${
          isListening
            ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse'
            : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white'
        }`}
      >
        {isListening ? (
          <>
            <MicOff className="w-5 h-5" />
            Stop Recording
          </>
        ) : (
          <>
            <Mic className="w-5 h-5" />
            Start Speaking
          </>
        )}
      </button>
    </div>
  );
};
