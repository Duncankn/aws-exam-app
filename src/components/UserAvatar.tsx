// src/components/UserAvatar.tsx
"use client";

import { useState } from 'react';
import Image from 'next/image'; // 1. Import the Next.js Image component

interface UserAvatarProps {
  name?: string | null;
  image?: string | null;
  className?: string;
}

// A simple function to generate a color from a string (user's name)
const generateColor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color = `hsl(${hash % 360}, 75%, 60%)`;
  return color;
};

export default function UserAvatar({ name, image, className = 'w-10 h-10' }: UserAvatarProps) {
  const [imageError, setImageError] = useState(false);

  // If the image prop exists AND there hasn't been an error loading it, render the Image component.
  if (image && !imageError) {
    return (
      <Image
        src={image}
        alt={name || 'User avatar'}
        width={40} // 2. Provide explicit width and height (w-10 h-10 is 40px)
        height={40}
        className={`${className} rounded-full border-2 border-transparent hover:border-blue-500 transition`}
        // If the image fails to load, set the error state to true to show the fallback.
        onError={() => setImageError(true)}
      />
    );
  }

  // Fallback to initials if there is no image OR if the image failed to load.
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
    : '';
  
  const backgroundColor = name ? generateColor(name) : '#cccccc'; // Default gray if no name

  return (
    <div
      className={`${className} rounded-full flex items-center justify-center text-white font-bold border-2 border-transparent hover:border-blue-500 transition`}
      style={{ backgroundColor }}
    >
      {initials}
    </div>
  );
}
