// src/components/ExamClient.tsx
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Flag, CheckSquare, Square, AlertTriangle } from 'lucide-react';

// Define types for our props
type Question = {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string[];
};

type Exam = {
  id: string;
  title: string;
  categoryId: string;
  questions: Question[];
};

type ExamClientProps = {
  exam: Exam;
};

export default function ExamClient({ exam }: ExamClientProps) {
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(90 * 60); // Default 90 minutes

  useEffect(() => {
    if (timeLeft <= 0) {
      handleFinish();
    }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  const handleAnswerSelect = (questionId: string, selectedOption: string, isMultiSelect: boolean) => {
    const currentAnswers = answers[questionId] || [];
    if (isMultiSelect) {
      const newAnswers = currentAnswers.includes(selectedOption)
        ? currentAnswers.filter(ans => ans !== selectedOption)
        : [...currentAnswers, selectedOption];
      setAnswers({ ...answers, [questionId]: newAnswers });
    } else {
      setAnswers({ ...answers, [questionId]: [selectedOption] });
    }
  };

  const handleFlagQuestion = (questionId: string) => {
    if (flaggedQuestions.includes(questionId)) {
      setFlaggedQuestions(flaggedQuestions.filter(id => id !== questionId));
    } else {
      setFlaggedQuestions([...flaggedQuestions, questionId]);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < exam.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleFinish = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId: exam.id, answers }),
      });
      if (!response.ok) throw new Error('Failed to submit exam.');
      const result = await response.json();
      router.push(`/results/${result.submissionId}`);
    } catch (error) {
      console.error(error);
      alert('There was an error submitting your exam. Please try again.');
      setIsSubmitting(false);
    }
  };

  const currentQuestion = exam.questions[currentQuestionIndex];
  if (!currentQuestion) return <div>Loading exam...</div>;

  const isMultiSelect = currentQuestion.correctAnswer.length > 1;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="flex flex-col md:flex-row h-screen bg-gray-50">
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-bold text-gray-800">{exam.title}</h1>
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => handleFlagQuestion(currentQuestion.id)}
                className={`flex items-center space-x-2 text-sm font-medium p-2 rounded-md transition-colors ${
                  flaggedQuestions.includes(currentQuestion.id)
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Flag className="w-4 h-4" />
                <span>{flaggedQuestions.includes(currentQuestion.id) ? 'Flagged' : 'Flag Question'}</span>
              </button>
              <button
                onClick={handleFinish}
                className="bg-red-500 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-600"
              >
                Submit Exam
              </button>
            </div>
          </div>
           <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700 p-4 rounded-md mb-6" role="alert">
              <div className="flex">
                <div className="py-1"><AlertTriangle className="h-5 w-5 text-yellow-500 mr-3"/></div>
                <div>
                  <p className="font-bold">Disclaimer</p>
                  <p className="text-sm">This is an unofficial practice exam. The questions are designed to be similar to the real exam but are not official content. This tool is for learning and preparation purposes only.</p>
                </div>
              </div>
            </div>
          <div className="border bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-start">
              <p className="text-sm text-gray-500 mb-2">Question {currentQuestionIndex + 1} of {exam.questions.length}</p>
              {isMultiSelect && (
                <span className="text-xs font-semibold bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  Select all that apply
                </span>
              )}
            </div>
            <h2 className="text-lg font-semibold mb-4 text-gray-900">{currentQuestion.text}</h2>
            <div className="flex flex-col gap-3">
              {currentQuestion.options.map((option, index) => {
                const isSelected = answers[currentQuestion.id]?.includes(option);
                return (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(currentQuestion.id, option, isMultiSelect)}
                    className={`p-4 text-left border rounded-lg transition-all flex items-center ${
                      isSelected
                        ? 'bg-blue-50 border-2 border-blue-500 font-semibold'
                        : 'bg-white hover:bg-gray-50'
                    }`}
                  >
                    {isMultiSelect ? (
                      isSelected ? <CheckSquare className="w-5 h-5 mr-3 text-blue-600" /> : <Square className="w-5 h-5 mr-3 text-gray-400" />
                    ) : (
                      <span className="font-bold mr-3">{String.fromCharCode(65 + index)}.</span>
                    )}
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-6 flex justify-between">
            <button 
              onClick={() => setCurrentQuestionIndex(currentQuestionIndex - 1)}
              disabled={currentQuestionIndex === 0}
              className="px-6 py-2 border rounded-md text-sm font-medium bg-white hover:bg-gray-100 disabled:opacity-50"
            >
              Previous
            </button>
            {currentQuestionIndex === exam.questions.length - 1 ? (
              <button 
                onClick={handleFinish}
                disabled={isSubmitting}
                className="bg-green-500 text-white font-bold py-2 px-4 rounded disabled:bg-gray-400"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Exam'}
              </button>
            ) : (
              <button 
                onClick={handleNext}
                className="px-6 py-2 border rounded-md text-sm font-medium bg-white hover:bg-gray-100"
              >
                Next
              </button>
            )}
          </div>
        </div>
      </main>

      <aside className="w-full md:w-64 bg-white border-l p-6 flex-shrink-0">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">Question Navigator</h3>
            <div className="text-xl font-mono bg-gray-100 px-3 py-1 rounded-md">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </div>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {exam.questions.map((q, index) => {
            const isAnswered = answers[q.id] !== undefined && answers[q.id].length > 0;
            const isFlagged = flaggedQuestions.includes(q.id);
            const isCurrent = index === currentQuestionIndex;
            let statusClass = 'bg-gray-200 hover:bg-gray-300';
            if (isCurrent) statusClass = 'bg-blue-500 text-white font-bold ring-2 ring-blue-300';
            else if (isAnswered) statusClass = 'bg-green-600 text-white';
            return (
              <button
                key={q.id}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`relative w-10 h-10 rounded-md text-sm flex items-center justify-center transition-colors ${statusClass}`}
              >
                {isFlagged && <Flag className="absolute top-0.5 right-0.5 w-3 h-3 text-yellow-400" fill="yellow" />}
                {index + 1}
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
