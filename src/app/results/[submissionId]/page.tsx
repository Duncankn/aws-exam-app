// src/app/results/[submissionId]/page.tsx
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import _ from 'lodash';
import Link from 'next/link';
import { CheckCircle, XCircle, BookOpen, RefreshCw, LayoutDashboard } from 'lucide-react';
import ResultsChart from '@/components/ResultsChart';

const prisma = new PrismaClient();

interface ResultsPageProps {
  params: {
    submissionId: string;
  };
}

async function getSubmissionDetails(submissionId: string, userId: string) {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      exam: {
        include: {
          questions: true,
        },
      },
      answers: true,
    },
  });

  if (!submission || submission.userId !== userId) {
    return null;
  }
  return submission;
}

export default async function ResultsPage({ params }: ResultsPageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect('/api/auth/signin');
  }

  const submission = await getSubmissionDetails(params.submissionId, session.user.id);

  if (!submission) {
    return <div className="p-8 text-center">Submission not found or you do not have permission to view it.</div>;
  }

  const answersByQuestionId = _.keyBy(submission.answers, 'questionId');
  const totalQuestions = submission.exam.questions.length;
  const correctAnswers = submission.answers.filter(a => a.isCorrect).length;
  const incorrectAnswers = totalQuestions - correctAnswers;
  const isPass = submission.score >= 70; // Assuming 70% is the passing score

  return (
    <main className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-2">Exam Results</h1>
          <p className="text-lg text-gray-600 mb-8">{submission.exam.title}</p>
          
          {/* Results Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center mb-10">
            <div className={`p-6 rounded-lg ${isPass ? 'bg-green-100' : 'bg-red-100'}`}>
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Result</h3>
              <p className={`text-3xl font-bold mt-1 ${isPass ? 'text-green-700' : 'text-red-700'}`}>{isPass ? 'PASS' : 'FAIL'}</p>
            </div>
            <div className="p-6 rounded-lg bg-blue-100">
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Score</h3>
              <p className="text-3xl font-bold mt-1 text-blue-700">{submission.score.toFixed(2)}%</p>
            </div>
             <div className="p-6 rounded-lg bg-gray-100">
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Correct / Incorrect</h3>
              <div className="flex justify-center items-center space-x-4 mt-1">
                <span className="text-2xl font-bold text-green-600 flex items-center"><CheckCircle className="w-6 h-6 mr-1"/>{correctAnswers}</span>
                <span className="text-2xl font-bold text-red-600 flex items-center"><XCircle className="w-6 h-6 mr-1"/>{incorrectAnswers}</span>
              </div>
            </div>
          </div>

          {/* Performance Breakdown Chart */}
          <div className="mb-10">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Performance Breakdown</h2>
            <ResultsChart />
            <p className="text-xs text-gray-500 mt-2">*Note: This is placeholder data. Domain-specific scoring will be implemented in a future update.</p>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center gap-4 mb-10 border-t pt-8">
            <Link href={`#review`} className="flex items-center bg-gray-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-900 transition">
              <BookOpen className="w-5 h-5 mr-2"/> Review Answers
            </Link>
            <Link href={`/exams/${submission.examId}`} className="flex items-center bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition">
              <RefreshCw className="w-5 h-5 mr-2"/> Retake Exam
            </Link>
            <Link href="/dashboard" className="flex items-center bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition">
              <LayoutDashboard className="w-5 h-5 mr-2"/> Back to Dashboard
            </Link>
          </div>

          {/* Detailed Answer Review */}
          <div id="review">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Detailed Answer Review</h2>
            <div className="flex flex-col gap-6">
              {submission.exam.questions.map((question, index) => {
                const userAnswer = answersByQuestionId[question.id];
                const isCorrect = userAnswer?.isCorrect;
                const userAnswerText = Array.isArray(userAnswer?.selectedAnswer) ? userAnswer.selectedAnswer.join(', ') : 'Not Answered';
                const correctAnswerText = Array.isArray(question.correctAnswer) ? question.correctAnswer.join(', ') : '';

                return (
                  <div key={question.id} className={`p-6 border-l-4 rounded-r-lg ${isCorrect ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}>
                    <p className="font-bold mb-2 text-gray-800">Question {index + 1}: {question.text}</p>
                    <p className="font-medium"><strong>Your Answer:</strong> <span className={isCorrect ? 'text-green-700' : 'text-red-700'}>{userAnswerText}</span></p>
                    {!isCorrect && <p className="font-medium"><strong>Correct Answer:</strong> <span className="text-green-700">{correctAnswerText}</span></p>}
                    {!isCorrect && (
                      <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                        <strong>Rationale:</strong> {question.rationale}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
