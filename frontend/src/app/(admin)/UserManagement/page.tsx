'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { getAllAdmins, createAdminUser, updateAdminPermissions, deleteAdminUser } from '@/service/adminRoutes';
import { toast } from 'react-toastify';
import { FaUserShield, FaTrash, FaPlus, FaSave, FaTimes, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { MdAdminPanelSettings } from 'react-icons/md';

interface AdminUser {
  id: number;
  username: string;
  email: string;
  role: 'superadmin' | 'admin';
  permissions: Record<string, boolean>;
  createdAt: string;
}

const SECTIONS = [
  { key: 'home',           label: 'Home' },
  { key: 'students',       label: 'Students' },
  { key: 'oldStudents',    label: 'Old Students' },
  { key: 'teachers',       label: 'Teachers' },
  { key: 'marks',          label: 'Marks' },
  { key: 'classSubject',   label: 'Classes & Subjects' },
  { key: 'payments',       label: 'Payments' },
  { key: 'termConfig',     label: 'Term Configuration' },
  { key: 'userManagement', label: 'User Management' },
];

const DEFAULT_PERMISSIONS: Record<string, boolean> = {
  home: false, students: false, oldStudents: false,
  teachers: false, marks: false, classSubject: false,
  payments: false, termConfig: false, userManagement: false,
};

export default function UserManagementPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [editingPerms, setEditingPerms] = useState<Record<number, Record<string, boolean>>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    username: '', email: '', password: '',
    permissions: { ...DEFAULT_PERMISSIONS }
  });
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllAdmins();
      if (res.data.success) setAdmins(res.data.data);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAdmins(); }, [fetchAdmins]);

  const toggleExpand = (admin: AdminUser) => {
    if (admin.role === 'superadmin') return;
    const id = admin.id;
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
      // Pre-populate editing state
      setEditingPerms(prev => ({
        ...prev,
        [id]: { ...DEFAULT_PERMISSIONS, ...(admin.permissions || {}) }
      }));
    }
  };

  const togglePerm = (adminId: number, key: string) => {
    setEditingPerms(prev => ({
      ...prev,
      [adminId]: { ...prev[adminId], [key]: !prev[adminId]?.[key] }
    }));
  };

  const handleSavePermissions = async (adminId: number) => {
    setSavingId(adminId);
    try {
      const perms = editingPerms[adminId];
      await updateAdminPermissions(adminId, perms);
      toast.success('Permissions updated!');
      setExpandedId(null);
      fetchAdmins();
    } catch {
      toast.error('Failed to update permissions');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (admin: AdminUser) => {
    if (!confirm(`Delete user "${admin.username}"? This cannot be undone.`)) return;
    setDeletingId(admin.id);
    try {
      await deleteAdminUser(admin.id);
      toast.success('User deleted');
      fetchAdmins();
    } catch {
      toast.error('Failed to delete user');
    } finally {
      setDeletingId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await createAdminUser(createForm);
      toast.success('Admin user created!');
      setShowCreateModal(false);
      setCreateForm({ username: '', email: '', password: '', permissions: { ...DEFAULT_PERMISSIONS } });
      fetchAdmins();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to create user');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <FaUserShield className="text-[#09358B]" />
            User Management
          </h1>
          <p className="text-gray-500 mt-1 text-sm">Manage admin accounts and section access permissions</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-[#1346DD] hover:bg-blue-800 text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg transition-colors"
        >
          <FaPlus />
          New User
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Users', value: admins.length, color: 'bg-blue-50 border-blue-200', text: 'text-blue-700' },
          { label: 'Super Admins', value: admins.filter(a => a.role === 'superadmin').length, color: 'bg-purple-50 border-purple-200', text: 'text-purple-700' },
          { label: 'Regular Admins', value: admins.filter(a => a.role === 'admin').length, color: 'bg-green-50 border-green-200', text: 'text-green-700' },
        ].map(stat => (
          <div key={stat.label} className={`${stat.color} border rounded-xl p-4`}>
            <div className={`text-3xl font-bold ${stat.text}`}>{stat.value}</div>
            <div className="text-gray-600 text-sm mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Users List */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-500">Loading users...</div>
        ) : admins.length === 0 ? (
          <div className="flex items-center justify-center py-20 text-gray-500">No users found</div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {admins.map(admin => {
              const isExpanded = expandedId === admin.id;
              const perms = editingPerms[admin.id] || { ...DEFAULT_PERMISSIONS, ...(admin.permissions || {}) };
              const isSA = admin.role === 'superadmin';

              return (
                <li key={admin.id} className="transition-colors">
                  {/* User Row */}
                  <div className="flex items-center px-6 py-4 hover:bg-gray-50 gap-4">
                    {/* Avatar */}
                    <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-white text-lg shadow
                      ${isSA ? 'bg-gradient-to-br from-purple-600 to-purple-800' : 'bg-gradient-to-br from-blue-500 to-blue-700'}`}>
                      {admin.username[0].toUpperCase()}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-800">{admin.username}</span>
                        {isSA ? (
                          <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <MdAdminPanelSettings /> Super Admin
                          </span>
                        ) : (
                          <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">Admin</span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500 truncate">{admin.email}</div>
                    </div>

                    {/* Permissions summary */}
                    {!isSA && (
                      <div className="hidden md:flex gap-1 flex-wrap max-w-xs">
                        {SECTIONS.map(s => {
                          const granted = admin.permissions?.[s.key];
                          return granted ? (
                            <span key={s.key} className="bg-green-100 text-green-700 text-xs px-1.5 py-0.5 rounded font-medium">
                              {s.label}
                            </span>
                          ) : null;
                        })}
                        {!Object.values(admin.permissions || {}).some(Boolean) && (
                          <span className="text-xs text-red-400 italic">No access granted</span>
                        )}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {!isSA && (
                        <>
                          <button
                            onClick={() => toggleExpand(admin)}
                            className="flex items-center gap-1 text-sm text-[#1346DD] hover:text-blue-800 font-medium px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                          >
                            {isExpanded ? <><FaChevronUp size={12} /> Close</> : <><FaChevronDown size={12} /> Permissions</>}
                          </button>
                          <button
                            onClick={() => handleDelete(admin)}
                            disabled={deletingId === admin.id}
                            className="text-red-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            <FaTrash size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Permissions Panel */}
                  {isExpanded && !isSA && (
                    <div className="bg-gray-50 border-t border-gray-100 px-6 py-5">
                      <h3 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">Section Access</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                        {SECTIONS.map(section => (
                          <label
                            key={section.key}
                            className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer border-2 transition-all select-none
                              ${perms[section.key]
                                ? 'bg-blue-50 border-blue-400'
                                : 'bg-white border-gray-200 hover:border-gray-300'}`}
                          >
                            <div className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-colors flex-shrink-0
                              ${perms[section.key]
                                ? 'bg-[#1346DD] border-[#1346DD]'
                                : 'border-gray-300 bg-white'}`}
                              onClick={() => togglePerm(admin.id, section.key)}
                            >
                              {perms[section.key] && (
                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </div>
                            <span
                              className={`text-sm font-medium ${perms[section.key] ? 'text-blue-800' : 'text-gray-600'}`}
                              onClick={() => togglePerm(admin.id, section.key)}
                            >
                              {section.label}
                            </span>
                          </label>
                        ))}
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleSavePermissions(admin.id)}
                          disabled={savingId === admin.id}
                          className="flex items-center gap-2 bg-[#1346DD] hover:bg-blue-800 text-white text-sm font-semibold px-5 py-2 rounded-lg shadow transition-colors disabled:bg-gray-400"
                        >
                          <FaSave />
                          {savingId === admin.id ? 'Saving...' : 'Save Permissions'}
                        </button>
                        <button
                          onClick={() => setExpandedId(null)}
                          className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
                        >
                          <FaTimes /> Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
            <div className="bg-[#09358B] px-6 py-4 flex items-center justify-between">
              <h2 className="text-white font-bold text-lg flex items-center gap-2">
                <FaPlus /> Create New Admin User
              </h2>
              <button onClick={() => setShowCreateModal(false)} className="text-white/70 hover:text-white">
                <FaTimes size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username *</label>
                <input
                  type="text"
                  required
                  value={createForm.username}
                  onChange={e => setCreateForm(f => ({ ...f, username: e.target.value }))}
                  className="w-full px-3 py-2 border-2 border-yellow-400 rounded-lg text-sm focus:outline-none focus:border-yellow-500"
                  placeholder="Enter username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={createForm.email}
                  onChange={e => setCreateForm(f => ({ ...f, email: e.target.value }))}
                  className="w-full px-3 py-2 border-2 border-yellow-400 rounded-lg text-sm focus:outline-none focus:border-yellow-500"
                  placeholder="Enter email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                <input
                  type="password"
                  required
                  value={createForm.password}
                  onChange={e => setCreateForm(f => ({ ...f, password: e.target.value }))}
                  className="w-full px-3 py-2 border-2 border-yellow-400 rounded-lg text-sm focus:outline-none focus:border-yellow-500"
                  placeholder="Enter password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Initial Section Access</label>
                <div className="grid grid-cols-2 gap-2">
                  {SECTIONS.map(section => (
                    <label key={section.key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!createForm.permissions[section.key]}
                        onChange={() => setCreateForm(f => ({
                          ...f,
                          permissions: { ...f.permissions, [section.key]: !f.permissions[section.key] }
                        }))}
                        className="w-4 h-4 rounded accent-blue-600"
                      />
                      <span className="text-sm text-gray-700">{section.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 bg-[#1346DD] hover:bg-blue-800 text-white font-semibold py-2 rounded-lg shadow transition-colors disabled:bg-gray-400"
                >
                  {creating ? 'Creating...' : 'Create User'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
