import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Mic,
  Send,
  Volume2,
  VolumeX,
  Clock,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Code,
  Layers,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { AudioVisualizer } from '../components/AudioVisualizer';
import { MonacoCodeEditor } from '../components/MonacoCodeEditor';
import { SystemDesignCanvas } from '../components/SystemDesignCanvas';
import { useSpeech } from '../hooks/useSpeech';
import { interviewAPI } from '../services/api';

export const InterviewSession = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userText, setUserText] = useState('');
  const [userCode, setUserCode] = useState('');
  const [userDiagram, setUserDiagram] = useState('');
  const [showHint, setShowHint] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(1800); // 30 mins timer

  const {
    isListening,
    transcript,
    isSpeaking,
    startListening,
    stopListening,
    speakText,
    stopSpeaking,
  } = useSpeech();

  // Load session
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await interviewAPI.getById(id);
        setSession(res.data);
        setCurrentIndex(res.data.currentQuestionIndex || 0);

        // Auto speak question
        const q = res.data.questions[res.data.currentQuestionIndex || 0];
        if (q && (res.data.mode === 'Voice' || res.data.mode === 'Mixed')) {
          speakText(q.questionText);
        }
      } catch (err) {
        console.error('[Session Load Error]', err);
      }
    };
    fetchSession();
  }, [id, speakText]);

  // Sync speech recognition transcript
  useEffect(() => {
    if (transcript) {
      setUserText(transcript);
    }
  }, [transcript]);

  // Countdown Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      stopSpeaking();
      startListening();
    }
  };

  const handleSubmitAnswer = async () => {
    if (isListening) stopListening();
    stopSpeaking();
    setIsSubmitting(true);
    setEvaluationResult(null);

    try {
      const res = await interviewAPI.submitAnswer(id, {
        questionIndex: currentIndex,
        userAnswer: userText,
        userCode,
        userArchitectureDiagram: userDiagram,
      });

      setEvaluationResult(res.data.evaluation);

      // Reset input fields for next question
      setTimeout(() => {
        if (res.data.isCompleted) {
          handleFinishInterview();
        } else {
          const nextIdx = res.data.nextQuestionIndex;
          setCurrentIndex(nextIdx);
          setUserText('');
          setUserCode('');
          setUserDiagram('');
          setEvaluationResult(null);
          setShowHint(false);

          // Speak next question
          const nextQ = session.questions[nextIdx];
          if (nextQ && (session.mode === 'Voice' || session.mode === 'Mixed')) {
            speakText(nextQ.questionText);
          }
        }
      }, 3000);
    } catch (err) {
      console.error('[Submit Answer Error]', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinishInterview = async () => {
    try {
      await interviewAPI.finish(id);
      navigate(`/report/${id}`);
    } catch (err) {
      console.error('[Finish Interview Error]', err);
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-dark-900 text-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <Sparkles className="w-8 h-8 text-brand-500 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-gray-400">Loading AI Simulation Environment...</p>
        </div>
      </div>
    );
  }

  const currentQ = session.questions[currentIndex];

  return (
    <div className="min-h-screen bg-dark-900 text-white flex flex-col">
      <Navbar />

      {/* Top Session Bar */}
      <div className="px-6 py-3 bg-gray-950 border-b border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-brand-600/20 border border-brand-500/30 text-indigo-400 font-bold text-xs">
            {session.category} ({session.difficulty})
          </span>
          <span className="text-xs font-semibold text-gray-300">
            Question {currentIndex + 1} of {session.questions.length}
          </span>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTimer(timeLeft)}</span>
          </div>

          <button
            onClick={handleFinishInterview}
            className="px-4 py-1.5 rounded-lg text-xs font-bold text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 transition-colors"
          >
            End Interview & View Report
          </button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="flex-1 max-w-7xl mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: AI Question & Hints */}
        <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            {/* AI Speaker Card */}
            <div className="p-6 rounded-3xl glass-panel border border-gray-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-purple-600 flex items-center justify-center shadow-glow">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-bold text-sm text-white">AI Technical Evaluator</span>
                </div>

                <button
                  onClick={() => (isSpeaking ? stopSpeaking() : speakText(currentQ.questionText))}
                  className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-indigo-400 transition-colors"
                  title="Re-play Speech"
                >
                  {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>

              {/* Question Text */}
              <div className="p-4 rounded-2xl bg-gray-900/80 border border-gray-800 text-sm font-medium text-slate-200 leading-relaxed">
                {currentQ.questionText}
              </div>

              {currentQ.codeSnippet && (
                <pre className="p-3 rounded-xl bg-black/60 border border-gray-800 text-xs font-mono text-indigo-300 whitespace-pre-wrap">
                  {currentQ.codeSnippet}
                </pre>
              )}
            </div>

            {/* Hint Drawer */}
            {currentQ.hints && currentQ.hints.length > 0 && (
              <div className="p-4 rounded-2xl glass-card border border-gray-800 space-y-2">
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="flex items-center gap-2 text-xs font-bold text-amber-400 hover:underline"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>{showHint ? 'Hide System Hint' : 'Need a System Hint?'}</span>
                </button>

                {showHint && (
                  <p className="text-xs text-gray-300 leading-relaxed pt-2 border-t border-gray-800">
                    💡 {currentQ.hints[0]}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Audio Visualizer Widget */}
          <AudioVisualizer
            isListening={isListening}
            isSpeaking={isSpeaking}
            onMicToggle={handleMicToggle}
          />
        </div>

        {/* Right Column: Interaction Workspaces (Text / Live Monaco Code / Whiteboard) */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          {/* Conditional Editor Selector */}
          {currentQ.type === 'coding' ? (
            <MonacoCodeEditor
              initialCode={currentQ.codeSnippet || '// Write your solution here\n'}
              language="javascript"
              onChange={(val) => setUserCode(val)}
              testCases={currentQ.testCases}
            />
          ) : currentQ.type === 'system-design' ? (
            <SystemDesignCanvas onChange={(val) => setUserDiagram(val)} />
          ) : (
            <div className="flex-1 flex flex-col p-6 rounded-3xl glass-panel border border-gray-800 space-y-4">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                Candidate Spoken / Text Response
              </label>
              <textarea
                value={userText}
                onChange={(e) => setUserText(e.target.value)}
                placeholder="Speak using microphone above or type your structured answer here..."
                className="w-full flex-1 bg-gray-900/80 border border-gray-700/80 rounded-2xl p-4 text-sm text-white focus:outline-none focus:border-brand-500 resize-none leading-relaxed"
                rows={10}
              />
            </div>
          )}

          {/* Real-time Evaluation Notification */}
          {evaluationResult && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs space-y-1 animate-fadeIn">
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Score Awarded: {evaluationResult.score}/100
              </div>
              <p className="text-gray-300">{evaluationResult.feedback}</p>
            </div>
          )}

          {/* Submit Trigger */}
          <button
            onClick={handleSubmitAnswer}
            disabled={isSubmitting}
            className="w-full py-4 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-brand-600 via-purple-600 to-emerald-600 hover:from-brand-500 hover:to-emerald-500 shadow-glow flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-95"
          >
            <span>{isSubmitting ? 'AI Evaluating Answer...' : 'Submit & Continue to Next Question'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
