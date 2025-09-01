// src/app/dashboard/page.tsx
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUserSubmissions, getEntitledCategories } from "@/lib/data";
import Link from "next/link";

// ✅ FIX: This line tells Next.js to always render this page dynamically,
// ensuring it fetches fresh data on every visit.
export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/api/auth/signin");
  }

  const entitledCategories = await getEntitledCategories(session.user.id);
  const submissions = await getUserSubmissions(session.user.id);

  return (
    <main className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Welcome, {session.user?.name}!</h1>
      
      <div className="mb-12">
        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">My Purchased Exams</h2>
        {entitledCategories.length > 0 ? (
          <div className="flex flex-col gap-4">
            {entitledCategories.map(category => (
              <div key={category.id} className="p-4 border rounded-lg bg-white shadow-sm">
                <h3 className="font-bold text-lg mb-2">{category.name}</h3>
                {category.exams.map(exam => (
                  <div key={exam.id} className="flex justify-between items-center py-2 border-t">
                    <p>{exam.title}</p>
                    <Link href={`/exams/${exam.id}`}>
                      <button className="bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-700 transition-colors">
                        Start Exam
                      </button>
                    </Link>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 px-6 bg-gray-50 rounded-lg">
            <p className="text-gray-600">You haven&apos;t purchased any exam categories yet.</p>
            <Link href="/exams" className="mt-4 inline-block text-blue-600 font-semibold hover:underline">
              Browse All Exams to Get Started
            </Link>
          </div>
        )}
      </div>

      {submissions.length > 0 && (
        <div>
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">My Exam History</h2>
          <div className="flex flex-col gap-4">
            {submissions.map((sub) => (
              <div key={sub.id} className="p-4 border rounded-lg flex justify-between items-center bg-white shadow-sm">
                <div>
                  <p className="font-semibold">{sub.exam.category.name}: {sub.exam.title}</p>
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
