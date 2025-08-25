'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white shadow">
      <div className="container mx-auto px-4 py-6 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-primary">
          Simple Blog
        </Link>
        
        <nav>
          <ul className="flex space-x-6">
            <li>
              <Link href="/" className="text-gray-600 hover:text-primary">
                Home
              </Link>
            </li>
            {user && (
              <>
                <li>
                  <Link href="/dashboard" className="text-gray-600 hover:text-primary">
                    Dashboard
                  </Link>
                </li>
                {user.role === 'admin' && (
                  <li>
                    <Link href="/admin" className="text-gray-600 hover:text-primary">
                      Admin
                    </Link>
                  </li>
                )}
              </>
            )}
          </ul>
        </nav>
        
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <span className="text-gray-700">Welcome, {user.name}</span>
              <button
                onClick={logout}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="bg-primary text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Login
              </Link>
              <Link
                href="/auth/register"
                className="bg-secondary text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}