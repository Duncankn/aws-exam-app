"use client";

import { signIn, signOut } from 'next-auth/react';
import Link from 'next/link';
import { Session } from 'next-auth';
import { useState } from 'react';

// This is the new User Profile Dropdown component
function UserProfile({ session }: { session: Session | null }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative" onMouseLeave={() => setIsOpen(false)}>
      <button onMouseEnter={() => setIsOpen(true)} className="flex items-center space-x-2">
        {session?.user?.image && (
          <img
            src={session.user.image}
            alt={session.user.name || 'User avatar'}
            className="w-10 h-10 rounded-full border-2 border-transparent hover:border-blue-500 transition"
          />
        )}
      </button>
      {isOpen && (
        <div 
          className="absolute right-0 mt-0 w-48 bg-white rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5"
        >
          <div className="px-4 py-2 text-sm text-gray-700">
            Signed in as <br/>
            <span className="font-semibold">{session?.user?.name}</span>
          </div>
          <div className="border-t border-gray-100"></div>
          <Link href="/dashboard" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
            Dashboard
          </Link>
          <button
            onClick={() => signOut()}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

export default function AuthButtons({ session }: { session: Session | null }) {
  if (session?.user) {
    return <UserProfile session={session} />;
  }

  return (
    <div className="flex items-center space-x-2">
       <button
        onClick={() => signIn()}
        className="text-gray-600 hover:text-blue-600 px-4 py-2 rounded-md text-sm font-medium"
      >
        Login
      </button>
      <button
        onClick={() => signIn()}
        className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700"
      >
        Sign Up
      </button>
    </div>
  );
}
