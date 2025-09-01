// src/components/Navbar.tsx
import Link from 'next/link';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import AuthButtons from './AuthButtons';

export default async function Navbar() {
  const session = await getServerSession(authOptions);

  return (
    <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-2xl font-bold text-gray-800 hover:text-blue-600 transition-colors">
              CertifyMe
            </Link>
            <div className="hidden md:flex space-x-6">
               <Link href="/exams" className="text-gray-600 hover:text-gray-900 font-medium">
                Browse Exams
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <AuthButtons session={session} />
          </div>
        </div>
      </nav>
    </header>
  );
}

