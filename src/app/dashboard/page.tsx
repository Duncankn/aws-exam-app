// src/app/page.tsx
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getExams, getUserSubmissions } from "@/lib/data"; // 1. Import the new function
import Link from "next/link";
import PurchaseButton from "@/components/PurchaseButton";
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/api/auth/signin");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { hasPaid: true },
  });

  if (!user?.hasPaid) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen text-center p-8">
        <h1 className="text-4xl font-bold mb-4">Welcome, {session.user?.name}!</h1>
        <p className="text-xl mb-8 text-gray-600">
          Get unlimited access to all AWS AI Practitioner mock exams.
        </p>
        <PurchaseButton />
      </main>
    );
  }

  if (!user?.hasPaid) {
    redirect("/"); // Redirect to the new homepage if not paid
  }

  // 2. Fetch both exams and past submissions
  const exams = await getExams();
  const submissions = await getUserSubmissions(session.user.id);

  return (
    <main className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Welcome, {session.user?.name}!</h1>
      
      <div className="mb-12">
        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Available Exams</h2>
        <div className="flex flex-col gap-4">
          {exams.map((exam) => (
            <div key={exam.id} className="p-4 border rounded-lg flex justify-between items-center bg-white shadow-sm">
              <p className="font-semibold">{exam.title}</p>
              <Link href={`/exams/${exam.id}`}>
                <button className="bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-700 transition-colors">
                  Start Exam
                </button>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Conditionally render the past attempts section */}
      {submissions.length > 0 && (
        <div>
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Your Past Attempts</h2>
          <div className="flex flex-col gap-4">
            {submissions.map((sub) => (
              <div key={sub.id} className="p-4 border rounded-lg flex justify-between items-center bg-white shadow-sm">
                <div>
                  <p className="font-semibold">{sub.exam.title}</p>
                  <p className="text-sm text-gray-600">
                    Taken on: {new Date(sub.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`font-bold text-lg ${sub.score >= 70 ? 'text-green-600' : 'text-red-600'}`}>
                    {sub.score.toFixed(2)}%
                  </p>
                  <Link href={`/results/${sub.id}`}>
                    <span className="text-blue-500 hover:underline text-sm">Review Answers</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
