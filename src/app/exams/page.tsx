// src/app/exams/page.tsx
import { getAllExamsWithCategory } from "@/lib/data";
import Link from "next/link";
import { Book, ChevronRight, Filter } from "lucide-react";

// A placeholder for the filter UI. We can add functionality later.
function ExamFilters() {
  return (
    <div className="p-6 bg-gray-50 rounded-lg border mb-8">
      <h3 className="text-lg font-semibold flex items-center mb-4">
        <Filter className="w-5 h-5 mr-2" />
        Filter Exams
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <label htmlFor="provider" className="block text-sm font-medium text-gray-700">Provider</label>
          <select id="provider" name="provider" className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
            <option>All</option>
            <option>AWS</option>
            <option>Google Cloud</option>
            <option>Microsoft</option>
          </select>
        </div>
        {/* Add more filters for difficulty, etc. here */}
      </div>
    </div>
  );
}


export default async function ExamSelectionPage() {
  const exams = await getAllExamsWithCategory();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-left mb-10">
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
          Browse All Exams
        </h1>
        <p className="mt-2 text-lg text-gray-600">
          Select a mock exam from our library to begin your practice.
        </p>
      </div>

      <ExamFilters />

      <div className="flex flex-col gap-4">
        {exams.map((exam) => (
          <Link href={`/exams/${exam.id}`} key={exam.id} className="block group">
            <div className="p-6 border bg-white rounded-lg flex items-center justify-between transition-all hover:shadow-lg hover:border-blue-500">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg mr-4">
                  <Book className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-lg text-gray-800">{exam.category.name}: {exam.title}</p>
                  <span className="text-sm text-gray-500">{exam.category.provider}</span>
                </div>
              </div>
              <ChevronRight className="w-6 h-6 text-gray-400 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </div>
      {/* We can add pagination controls here in the future */}
    </main>
  );
}
