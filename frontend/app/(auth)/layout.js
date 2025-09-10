'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContexts';

export default function AuthLayout({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push('/dashboard'); // Redirect authenticated users away from auth pages
    }
  }, [isAuthenticated, loading, router]);

  // Show a loader while auth state is being determined
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <p className="text-gray-700">Checking authentication...</p>
      </div>
    );
  }

  // If already authenticated, block rendering auth pages (avoid flicker)
  if (isAuthenticated) {
    return null;
  }

  // Otherwise render children (login/register/etc.)
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md p-6 bg-white rounded-2xl shadow-lg">
        {children}
      </div>
    </div>
  );
}
