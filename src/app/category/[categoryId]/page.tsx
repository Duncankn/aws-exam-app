// src/app/category/[categoryId]/page.tsx
import { getCategoryWithExams } from "@/lib/data";
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma"; // Use the singleton prisma instance
import PurchaseButton from "@/components/PurchaseButton";
import { Star } from "lucide-react";

// A simple breadcrumb component for better navigation and sitemap structure
function Breadcrumbs({ category }: { category: { name: string; provider: string; } }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-gray-500">
      <ol className="list-none p-0 inline-flex">
        <li className="flex items-center">
          <Link href="/" className="hover:underline">Home</Link>
        </li>
        <li className="flex items-center mx-2">/</li>
        <li className="flex items-center">
          <span className="font-semibold text-gray-700">{category.name}</span>
        </li>
      </ol>
    </nav>
  );
}

interface CategoryPageProps {
  params: {
    categoryId: string;
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const session = await getServerSession(authOptions);
  const category = await getCategoryWithExams(params.categoryId);

  if (!category) {
    redirect('/');
  }

  let hasAccess = false;
  if (session?.user?.id) {
    const entitlement = await prisma.entitlement.findUnique({
      where: {
        userId_categoryId: {
          userId: session.user.id,
          categoryId: params.categoryId,
        }
      }
    });
    hasAccess = !!entitlement;
  }

  return (
    <main className="p-4 md:p-8 max-w-5xl mx-auto">
      <Breadcrumbs category={category} />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold mr-2 px-2.5 py-0.5 rounded-full mb-2 w-fit">
            {category.provider}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{category.name}</h1>
          <p className="text-lg text-gray-600">{category.description}</p>
        </div>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg">
        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Available Mock Exams</h2>
        <div className="flex flex-col gap-4">
          {category.exams.length > 0 ? (
            category.exams.map((exam) => {
              const isTrial = exam.title.includes("Free Trial");
              return (
                <div key={exam.id} className={`p-4 border rounded-lg flex flex-col md:flex-row justify-between md:items-center bg-white shadow-sm transition-shadow hover:shadow-md ${isTrial ? 'border-yellow-400 border-2' : ''}`}>
                  <div className="flex items-center">
                    {isTrial && <Star className="w-5 h-5 text-yellow-500 mr-2" fill="currentColor" />}
                    <p className="font-semibold text-lg mb-2 md:mb-0">{exam.title}</p>
                  </div>
                  {isTrial ? (
                     <Link href={`/exams/${exam.id}`}>
                        <button className="bg-yellow-500 text-white font-bold py-2 px-4 rounded hover:bg-yellow-600 transition-colors w-full md:w-auto">
                          Start Free Trial
                        </button>
                      </Link>
                  ) : hasAccess ? (
                    <Link href={`/exams/${exam.id}`}>
                      <button className="bg-blue-500 text-white font-bold py-2 px-4 rounded hover:bg-blue-700 transition-colors w-full md:w-auto">
                        Start Exam
                      </button>
                    </Link>
                  ) : (
                    <span className="text-sm text-gray-500 flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      Requires Purchase
                    </span>
                  )}
                </div>
              )
            })
          ) : (
            <p className="text-gray-500">No exams available for this category yet.</p>
          )}
        </div>
        
        {!hasAccess && (
          <div className="mt-8 text-center p-6 bg-blue-50 border-2 border-dashed border-blue-200 rounded-lg">
            <h3 className="text-xl font-bold text-gray-800">Unlock This Category</h3>
            <p className="my-2 text-gray-600">Get lifetime access to all mock exams for {category.name}.</p>
            <div className="mt-4">
              <PurchaseButton />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
