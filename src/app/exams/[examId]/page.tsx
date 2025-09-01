// src/app/exams/[examId]/page.tsx
import { getExamById } from "@/lib/data";
import ExamClient from "@/components/ExamClient";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { Lock } from "lucide-react";

interface ExamPageProps {
  params: {
    examId: string;
  };
}

export default async function ExamPage({ params }: ExamPageProps) {
  const session = await getServerSession(authOptions);
  
  // A user must be logged in to even attempt to view an exam
  if (!session?.user?.id) {
    redirect("/api/auth/signin");
  }

  const examData = await getExamById(params.examId, session.user.id);

  if (!examData) {
    redirect("/"); // Redirect if the exam ID is invalid
  }

  // ✅ CRITICAL FIX:
  // Allow access if the user has paid OR if the exam is the free trial.
  const isTrial = examData.title.includes("Free Trial");
  if (!examData.hasAccess && !isTrial) {
    return (
      <main className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] text-center p-8">
        <Lock className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-3xl font-bold mb-4">Access Denied</h1>
        <p className="text-lg text-gray-600 mb-8 max-w-md">
          You must purchase this exam category to gain access to this mock exam.
        </p>
        <Link href={`/category/${examData.categoryId}`}>
          <button className="bg-green-600 text-white font-bold py-3 px-8 rounded-lg text-lg hover:bg-green-700 transition-transform hover:scale-105">
            View Category to Purchase
          </button>
        </Link>
      </main>
    );
  }

  // Transform the data types for the client component
  const transformedExam = {
    ...examData,
    questions: examData.questions.map(q => ({
      ...q,
      options: (Array.isArray(q.options) ? q.options : []) as string[],
      correctAnswer: (Array.isArray(q.correctAnswer) ? q.correctAnswer : []) as string[],
    })),
  };

  // Render the exam if the user has successfully passed the access check above
  return <ExamClient exam={transformedExam} />;
}
