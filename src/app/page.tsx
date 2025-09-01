// src/app/page.tsx
import { getCategories } from "@/lib/data";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

// A simple Footer component for reuse
function Footer() {
  return (
    <footer className="bg-gray-100 mt-16">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500">
        <p>&copy; 2025 CertifyMe. All rights reserved.</p>
        <div className="mt-2 space-x-4">
          <Link href="#" className="hover:underline">About</Link>
          <Link href="#" className="hover:underline">Contact</Link>
          <Link href="#" className="hover:underline">Privacy Policy</Link>
        </div>
      </div>
    </footer>
  );
}

export default async function HomePage() {
  const categories = await getCategories();

  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="text-center py-24">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-gray-900">
            Prepare for Top Tech Certifications
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-gray-600">
            Ace your AWS, Microsoft, and Google Cloud exams with realistic mock tests designed by industry experts.
          </p>
          <div className="mt-8">
            <Link href="/dashboard">
              <button className="bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg text-lg hover:bg-blue-700 transition-transform hover:scale-105">
                Get Started
              </button>
            </Link>
          </div>
        </div>

        {/* Featured Certifications Section */}
        <div>
          <h2 className="text-3xl font-bold text-center mb-12">Featured Certifications</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((category) => (
              <Link href={`/category/${category.id}`} key={category.id} className="block group">
                <div className="p-8 border bg-gray-50 rounded-xl hover:shadow-xl hover:-translate-y-2 transition-all h-full flex flex-col">
                  <span className="inline-block bg-gray-200 text-gray-800 text-sm font-semibold px-3 py-1 rounded-full mb-4 w-fit">
                    {category.provider}
                  </span>
                  <h3 className="text-2xl font-bold mb-3 text-gray-800">{category.name}</h3>
                  <p className="text-gray-600 flex-grow mb-4">{category.description}</p>
                  <div className="mt-auto text-blue-600 font-semibold flex items-center group-hover:underline">
                    View Exams <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}