'use client'

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { Class, Home, Marks, Payments, Students, Teachers } from '@/resource/icons/index';
import { isSuperAdmin, getUserPermissions } from '@/utils/auth';
import { FaUsers } from 'react-icons/fa';

const ALL_MENU_ITEMS = [
  { name: 'Home',               path: '/Home',          icon: Home,     permKey: 'home' },
  { name: 'Students',           path: '/Students',      icon: Students, permKey: 'students' },
  { name: 'Old Students',       path: '/OldStudents',   icon: Students, permKey: 'oldStudents' },
  { name: 'Teachers',           path: '/Teachers',      icon: Teachers, permKey: 'teachers' },
  { name: 'Marks',              path: '/Marks',         icon: Marks,    permKey: 'marks' },
  { name: 'Classes & Subjects', path: '/Class-Subject', icon: Class,    permKey: 'classSubject' },
  { name: 'Payments',           path: '/Payments',      icon: Payments, permKey: 'payments' },
  { name: 'Term Configuration', path: '/TermConfig',    icon: Payments, permKey: 'termConfig' },
];

function Sidebar() {
  const pathname = usePathname();
  const [superAdmin, setSuperAdmin] = useState(false);
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSuperAdmin(isSuperAdmin());
    setPermissions(getUserPermissions());
  }, []);

  const visibleItems = superAdmin
    ? ALL_MENU_ITEMS
    : ALL_MENU_ITEMS.filter(item => permissions[item.permKey] === true);

  const isActive = (path: string) => pathname.startsWith(path);

  return (
    <aside className="w-64 bg-[#09358B] shadow-sm">
      <div className="h-full overflow-y-auto">
        <nav className="px-4 py-10">
          <ul className="space-y-2">
            {visibleItems.map((item) => {
              const active = isActive(item.path);
              return (
                <li key={item.name}>
                  <Link
                    href={item.path}
                    className={`flex items-center px-4 py-2 rounded-lg transition-colors shadow-lg ${
                      active
                        ? 'bg-[#1346DD] text-white'
                        : 'bg-white text-black hover:bg-gray-100'
                    }`}
                  >
                    <Image
                      src={item.icon}
                      alt={item.name}
                      className={`w-7 h-7 ${active ? 'filter brightness-0 invert' : ''}`}
                      width={20}
                      height={20}
                    />
                    <span className="ml-3 text-sm font-semibold">{item.name}</span>
                  </Link>
                </li>
              );
            })}

            {/* User Management — superadmin only */}
            {superAdmin && (
              <li>
                <Link
                  href="/UserManagement"
                  className={`flex items-center px-4 py-2 rounded-lg transition-colors shadow-lg ${
                    isActive('/UserManagement')
                      ? 'bg-[#1346DD] text-white'
                      : 'bg-white text-black hover:bg-gray-100'
                  }`}
                >
                  <FaUsers
                    className={`w-6 h-6 text-xl ${isActive('/UserManagement') ? 'text-white' : 'text-gray-700'}`}
                  />
                  <span className="ml-3 text-sm font-semibold">User Management</span>
                </Link>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;