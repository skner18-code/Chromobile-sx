import React, { useState } from 'react';
import { HelpCircle, CheckCircle, XCircle, Award, RotateCcw, ArrowRight } from 'lucide-react';
import { QuizQuestion } from '../types';

export const SecurityQuiz: React.FC = () => {
  const questions: QuizQuestion[] = [
    {
      id: 1,
      question: "What is the primary objective of Per-page Suborigins?",
      options: [
        "To replace HTTPS encryption certificates entirely",
        "To allow sites to easily separate content into synthetic origins while serving from a single physical origin",
        "To allow cookies to be shared across completely different top-level domains",
        "To speed up DNS lookup times by caching hostname records"
      ],
      correctIndex: 1,
      explanation: "Per-page suborigins allow sites to compartmentalize content into predictable synthetic origins while serving from a single physical origin, avoiding DNS latency and SOP rigidity."
    },
    {
      id: 2,
      question: "Why does event.origin get set to 'null' when receiving a postMessage from a suborigin?",
      options: [
        "Because suborigins are disabled",
        "To prevent legacy applications from blindly accepting messages from a suborigin believing they came from the root origin",
        "Because JavaScript is disabled in suborigins",
        "To encrypt the message payload"
      ],
      correctIndex: 1,
      explanation: "Setting event.origin to 'null' prevents legacy applications that only check event.origin from accidentally trusting messages from suborigins. Developers must use event.finerorigin instead."
    },
    {
      id: 3,
      question: "Which API is explicitly prohibited in execution contexts where is_suborigin is set?",
      options: [
        "console.log",
        "document.cookie",
        "setTimeout",
        "JSON.stringify"
      ],
      correctIndex: 1,
      explanation: "Suborigin contexts cannot access document.cookie to simplify compartmentalization and prevent information leaks. Any cookie data needed must be transmitted via postMessage."
    },
    {
      id: 4,
      question: "What CORS headers are required for requests originating from a suborigin execution context?",
      options: [
        "Origin: <domain>",
        "Suborigin: <name> and Finer-Origin: <origin>",
        "Access-Control-Allow-All: true",
        "X-Custom-Auth: token"
      ],
      correctIndex: 1,
      explanation: "CORS requests from suborigins must specify Suborigin and Finer-Origin headers while explicitly omitting the standard Origin header to avoid legacy CORS acceptance issues."
    },
    {
      id: 5,
      question: "Why are <embed>, <object>, and <applet> tags forbidden in suborigin contexts?",
      options: [
        "Because plugins are too slow",
        "Because plugins use questionable methods to determine embedding page origin and might bestow unverified privileges",
        "Because Adobe Flash is deprecated",
        "Because they cause CSS layout bugs"
      ],
      correctIndex: 1,
      explanation: "Plugins often use questionable methods to determine the origin of the embedding page and might bestow privileges associated with that origin, violating suborigin isolation."
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>(Array(questions.length).fill(-1));
  const [showResults, setShowResults] = useState(false);

  const currentQ = questions[currentIndex];
  const selectedAnswer = selectedAnswers[currentIndex];

  const handleSelectOption = (index: number) => {
    const updated = [...selectedAnswers];
    updated[currentIndex] = index;
    setSelectedAnswers(updated);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setShowResults(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const score = selectedAnswers.filter((ans, idx) => ans === questions[idx].correctIndex).length;

  const restartQuiz = () => {
    setSelectedAnswers(Array(questions.length).fill(-1));
    setCurrentIndex(0);
    setShowResults(false);
  };

  if (showResults) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-xl">
          <div className="w-20 h-20 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-3xl mx-auto flex items-center justify-center shadow-lg">
            <Award className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Quiz Completed!</h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              You scored <span className="font-bold text-blue-600 text-lg">{score}</span> out of <span className="font-bold">{questions.length}</span>
            </p>
          </div>

          <div className="flex justify-center pt-4">
            <button
              onClick={restartQuiz}
              className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold text-sm shadow-lg transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Security Quiz</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white rounded-2xl p-8 shadow-2xl border border-slate-800 space-y-3">
        <div className="inline-flex items-center space-x-2 bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 px-3 py-1 rounded-full text-xs font-medium">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Security Knowledge Assessment</span>
        </div>
        <h1 className="text-3xl font-extrabold">Chromium Suborigins Quiz</h1>
        <p className="text-slate-300 text-sm">
          Test your mastery of browser security boundaries, Same Origin Policy extensions, and synthetic origin constraints.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <div className="w-32 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-blue-600 h-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>

        <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-snug">
          {currentQ.question}
        </h2>

        <div className="space-y-3">
          {currentQ.options.map((option, idx) => {
            const isSelected = selectedAnswer === idx;
            return (
              <button
                key={idx}
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-900 dark:text-blue-200 font-semibold shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                <span className="text-sm">{option}</span>
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                  isSelected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-400'
                }`}>
                  {isSelected && <div className="w-2 h-2 rounded-full bg-white"></div>}
                </div>
              </button>
            );
          })}
        </div>

        {selectedAnswer !== -1 && (
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Explanation</p>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{currentQ.explanation}</p>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Previous
          </button>
          <button
            onClick={handleNext}
            disabled={selectedAnswer === -1}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl text-xs font-semibold shadow-md transition-all"
          >
            <span>{currentIndex === questions.length - 1 ? 'View Results' : 'Next Question'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
