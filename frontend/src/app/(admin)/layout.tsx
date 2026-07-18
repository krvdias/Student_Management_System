'use client'

import React from 'react';
import Header from './_components/header';
import Sidebar from './_components/sidebar';
import { ToastContainer } from 'react-toastify';
import { getAuthToken, isSuperAdmin, getUserPermissions } from '@/utils/auth';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

// Map URL segments to permission keys
const ROUTE_PERMISSIONS: Record<string, string> = {
  'Home': 'home',
  'Students': 'students',
  'OldStudents': 'oldStudents',
  'Teachers': 'teachers',
  'Marks': 'marks',
  'Class-Subject': 'classSubject',
  'Payments': 'payments',
  'TermConfig': 'termConfig',
  'UserManagement': 'userManagement',
};

interface LayoutProps {
  children: React.ReactNode;
}

function Layout({ children }: LayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.push('/');
      return;
    }

    // Check route-level permissions for regular admins
    const superAdmin = isSuperAdmin();
    const permissions = getUserPermissions();

    // Get the first path segment (e.g., "Payments" from "/Payments/...")
    const segment = pathname.split('/').filter(Boolean)[0] || '';

    const requiredPermKey = ROUTE_PERMISSIONS[segment];
    if (!superAdmin && requiredPermKey && !permissions[requiredPermKey]) {
      setAccessDenied(true);
      setIsAuthenticated(true);
      return;
    }

    setAccessDenied(false);
    setIsAuthenticated(true);
  }, [pathname, router]);

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          {accessDenied ? (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <div className="text-6xl">🚫</div>
              <h1 className="text-2xl font-bold text-gray-800">Access Denied</h1>
              <p className="text-gray-500">You don't have permission to view this section.</p>
              <p className="text-gray-400 text-sm">Contact your super admin to request access.</p>
            </div>
          ) : (
            children
          )}
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </main>
      </div>
    </div>
  );
}

export default Layout;