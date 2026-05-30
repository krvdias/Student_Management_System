/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useCallback } from 'react';
import { FaSearch, FaTrash } from 'react-icons/fa';
import { FiEdit } from 'react-icons/fi';
import { TermConfigData, TermConfigForm, ClassData } from '@/constants/types';
import { addTermConfig, deleteTermConfig, editTermConfig, getTermConfigs } from '@/service/adminRoutes';
import { getClasses } from '@/service/adminRoutes';
import { toast } from 'react-toastify';

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function TermConfigComponent() {
  const [searchTerm, setSearchTerm] = useState('');
  const [termConfigs, setTermConfigs] = useState<TermConfigData[]>([]);
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedConfig, setSelectedConfig] = useState<TermConfigData | null>(null);
  const [configToDelete, setConfigToDelete] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [formData, setFormData] = useState<TermConfigForm>({
      class_id: null,
      terms_count: 3,
      term_1_start: '',
      term_1_end: '',
      term_2_start: '',
      term_2_end: '',
      term_3_start: '',
      term_3_end: '',
  });

  const itemsPerPage = 5;

  const fetchConfigs = async (term: string = '') => {
      try {
          setLoading(true);
          const response = await getTermConfigs({ searchTerm: term });
          if (response.data.success) {
              setTermConfigs(response.data.data);
              setTotalPages(Math.ceil(response.data.data.length / itemsPerPage));
              setCurrentPage(1);
          }
      } catch (error) {
          console.error('Error fetching term configs:', error);
          toast.error('Failed to fetch term configurations');
      } finally {
          setLoading(false);
      }
  };

  useEffect(() => {
      const timer = setTimeout(() => {
          fetchConfigs(searchTerm);
      }, 500);
      return () => clearTimeout(timer);
  }, [searchTerm]);

  const paginatedConfigs = termConfigs.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
  );

  const fetchClassesData = useCallback(async () => {
    try {
      const response = await getClasses();
      if (response.data.success) {
        setClasses(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  }, []);

  useEffect(() => {
    fetchClassesData();
  }, [fetchClassesData]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setFormData(prev => ({
          ...prev,
          [name]: value
      }));
  };

  const handleEditClick = (config: TermConfigData) => {
      setSelectedConfig(config);
      setIsEditMode(true);
      setFormData({
          class_id: config.class_id,
          terms_count: config.terms_count,
          term_1_start: config.term_1_start || '',
          term_1_end: config.term_1_end || '',
          term_2_start: config.term_2_start || '',
          term_2_end: config.term_2_end || '',
          term_3_start: config.term_3_start || '',
          term_3_end: config.term_3_end || '',
      });
  };

  const handleCancel = () => {
      setFormData({
          class_id: null,
          terms_count: 3,
          term_1_start: '',
          term_1_end: '',
          term_2_start: '',
          term_2_end: '',
          term_3_start: '',
          term_3_end: '',
      });
      setIsEditMode(false);
      setSelectedConfig(null);
  };

  const checkOverlappingMonths = (data: TermConfigForm) => {
      const ranges = [];
      if (data.term_1_start && data.term_1_end) ranges.push([monthNames.indexOf(data.term_1_start), monthNames.indexOf(data.term_1_end)]);
      if (data.term_2_start && data.term_2_end) ranges.push([monthNames.indexOf(data.term_2_start), monthNames.indexOf(data.term_2_end)]);
      if (data.terms_count === 3 && data.term_3_start && data.term_3_end) ranges.push([monthNames.indexOf(data.term_3_start), monthNames.indexOf(data.term_3_end)]);

      for (let i = 0; i < ranges.length; i++) {
          for (let j = i + 1; j < ranges.length; j++) {
              const [s1, e1] = ranges[i];
              const [s2, e2] = ranges[j];
              
              const range1 = s1 <= e1 ? Array.from({length: e1 - s1 + 1}, (_, k) => s1 + k) : [...Array.from({length: 11 - s1 + 1}, (_, k) => s1 + k), ...Array.from({length: e1 + 1}, (_, k) => k)];
              const range2 = s2 <= e2 ? Array.from({length: e2 - s2 + 1}, (_, k) => s2 + k) : [...Array.from({length: 11 - s2 + 1}, (_, k) => s2 + k), ...Array.from({length: e2 + 1}, (_, k) => k)];
              
              const overlap = range1.some(r => range2.includes(r));
              if (overlap) return true;
          }
      }
      return false;
  };

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

      if (checkOverlappingMonths(formData)) {
          toast.error("Term months are overlapping. Please adjust the term slots.");
          return;
      }

      setIsSubmitting(true);
      try {
          if (isEditMode && selectedConfig) {
              const response = await editTermConfig(formData, selectedConfig.id);
              if (response.data.success) {
                  toast.success('Term config updated successfully');
                  fetchConfigs();
                  handleCancel();
              } else {
                  toast.error(response.data.message || 'Failed to update term config');
              }
          } else {
              const response = await addTermConfig(formData);
              if (response.data.success) {
                  toast.success('Term config added successfully');
                  fetchConfigs();
                  handleCancel();
              } else {
                  toast.error(response.data.message || 'Failed to add term config');
              }
          }
      } catch (error: any) {
          console.error('Error:', error);
          toast.error(error.response?.data?.message || 'An error occurred');
      } finally {
          setIsSubmitting(false);
      }
  };

  const confirmDelete = async () => {
      if (!configToDelete) return;
      try {
          const response = await deleteTermConfig(configToDelete);
          if (response.data.success) {
              toast.success('Term config deleted successfully');
              fetchConfigs();
          } else {
              toast.error(response.data.message || 'Failed to delete term config');
          }
      } catch (error: any) {
          console.error('Error deleting term config:', error);
          toast.error(error.response?.data?.message || 'An error occurred');
      } finally {
          setShowDeleteConfirm(false);
          setConfigToDelete(null);
      }
  };

  const renderDeleteConfirm = () => (
      <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-3xl shadow-lg w-full max-w-sm">
              <div className='flex justify-between items-center mb-4'>
                  <h2 className="text-2xl font-semibold">Confirm Delete</h2>
                  <button onClick={() => setShowDeleteConfirm(false)} className="text-black hover:text-gray-700 text-3xl font-light">&times;</button>
              </div>
              <p className="mb-6">Do you want to delete this configuration?</p>
              <div className="flex flex-col space-y-2">
                  <button onClick={() => setShowDeleteConfirm(false)} className="px-4 py-2 bg-gray-200 rounded-xl hover:bg-gray-300 shadow-lg">No, Cancel</button>
                  <button onClick={confirmDelete} className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 shadow-lg">Yes, Delete</button>
              </div>
          </div>
      </div>
  );

  return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-2">
          {/* Left side */}
          <div className="lg:col-span-2 mt-2">
              <div className='relative mb-4 shadow-lg'>
                  <FaSearch className='absolute left-3 top-2.5 text-gray-500' />
                  <input
                      type='text'
                      placeholder='Search class...'
                      className='w-full pl-10 pr-3 py-2 border-3 border-yellow-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-300 text-sm shadow-sm'
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                  />
              </div>

              <div className='bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200'>
                  <div className='overflow-x-auto'>
                      <table className='min-w-full divide-y divide-gray-200'>
                          <thead className='bg-yellow-400/70'>
                              <tr>
                                  <th className='px-6 py-3 text-center text-sm font-medium text-black tracking-wider'>Class</th>
                                  <th className='px-6 py-3 text-center text-sm font-medium text-black tracking-wider'>Terms Count</th>
                                  <th className='px-6 py-3 text-center text-sm font-medium text-black tracking-wider'>Actions</th>
                              </tr>
                          </thead>
                          <tbody className='bg-white divide-y divide-gray-200'>
                              {loading ? (
                                  <tr><td colSpan={3} className='px-6 py-4 text-center'>Loading...</td></tr>
                              ) : paginatedConfigs.length > 0 ? (
                                  paginatedConfigs.map((config) => (
                                      <tr key={config.id} className='hover:bg-gray-50'>
                                          <td className='px-6 py-4 text-center whitespace-nowrap text-sm text-gray-900'>{config.classTermConfig?.name}</td>
                                          <td className='px-6 py-4 text-center whitespace-nowrap text-sm text-gray-900'>{config.terms_count}</td>
                                          <td className='px-6 py-4 flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium'>
                                              <button className='bg-[#1346DD] hover:bg-blue-700 text-white font-semibold p-2 rounded-lg transition shadow-lg' onClick={() => handleEditClick(config)}><FiEdit className="w-4 h-4"/></button>
                                              <button className='bg-[#DD1313] hover:bg-red-700 text-white font-semibold p-2 rounded-lg transition shadow-lg' onClick={() => { setConfigToDelete(config.id); setShowDeleteConfirm(true); }}><FaTrash className="w-4 h-4"/></button>
                                          </td>
                                      </tr>
                                  ))
                              ) : (
                                  <tr><td colSpan={3} className='px-6 py-4 text-center text-sm text-black'>No Configurations found</td></tr>
                              )}
                          </tbody>
                      </table>
                  </div>
              </div>
          </div>

          {/* Right side - Form */}
          <div className="bg-white rounded-3xl shadow-lg p-6 border border-gray-200">
              <h2 className="text-xl text-center font-bold mb-4">{isEditMode ? 'Edit Term Config' : 'New Term Config Add'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                      <label className="block text-sm font-medium mb-1">Class*</label>
                      <select name="class_id" value={formData.class_id || ''} onChange={handleInputChange} className="w-full px-3 py-1.5 text-sm border-3 border-yellow-400 rounded-lg" required>
                        <option value="">Select Class</option>
                        {classes.map((cls) => (<option key={cls.id} value={cls.id}>{cls.name}</option>))}
                      </select>
                  </div>
                  <div>
                      <label className="block text-sm font-medium mb-1">Terms Count*</label>
                      <select name="terms_count" value={formData.terms_count} onChange={handleInputChange} className="w-full px-3 py-1.5 text-sm border-3 border-yellow-400 rounded-lg" required>
                          <option value={2}>2</option>
                          <option value={3}>3</option>
                      </select>
                  </div>
                  <div className="space-y-2">
                      <label className="block text-sm font-medium mb-1">1st Term Slot</label>
                      <div className="flex gap-2">
                          <select name="term_1_start" value={formData.term_1_start || ''} onChange={handleInputChange} className="w-full px-2 py-1 text-sm border-2 border-yellow-400 rounded-lg" required><option value="">Start</option>{monthNames.map(m => <option key={m} value={m}>{m}</option>)}</select>
                          <select name="term_1_end" value={formData.term_1_end || ''} onChange={handleInputChange} className="w-full px-2 py-1 text-sm border-2 border-yellow-400 rounded-lg" required><option value="">End</option>{monthNames.map(m => <option key={m} value={m}>{m}</option>)}</select>
                      </div>
                  </div>
                  <div className="space-y-2">
                      <label className="block text-sm font-medium mb-1">2nd Term Slot</label>
                      <div className="flex gap-2">
                          <select name="term_2_start" value={formData.term_2_start || ''} onChange={handleInputChange} className="w-full px-2 py-1 text-sm border-2 border-yellow-400 rounded-lg" required><option value="">Start</option>{monthNames.map(m => <option key={m} value={m}>{m}</option>)}</select>
                          <select name="term_2_end" value={formData.term_2_end || ''} onChange={handleInputChange} className="w-full px-2 py-1 text-sm border-2 border-yellow-400 rounded-lg" required><option value="">End</option>{monthNames.map(m => <option key={m} value={m}>{m}</option>)}</select>
                      </div>
                  </div>
                  {Number(formData.terms_count) === 3 && (
                      <div className="space-y-2">
                          <label className="block text-sm font-medium mb-1">3rd Term Slot</label>
                          <div className="flex gap-2">
                              <select name="term_3_start" value={formData.term_3_start || ''} onChange={handleInputChange} className="w-full px-2 py-1 text-sm border-2 border-yellow-400 rounded-lg" required><option value="">Start</option>{monthNames.map(m => <option key={m} value={m}>{m}</option>)}</select>
                              <select name="term_3_end" value={formData.term_3_end || ''} onChange={handleInputChange} className="w-full px-2 py-1 text-sm border-2 border-yellow-400 rounded-lg" required><option value="">End</option>{monthNames.map(m => <option key={m} value={m}>{m}</option>)}</select>
                          </div>
                      </div>
                  )}

                  <div className="flex flex-col gap-3 pt-4">
                      <button type="button" onClick={handleCancel} className="w-full py-1.5 bg-yellow-400 rounded-lg shadow-sm" disabled={isSubmitting}>Cancel</button>
                      <button type="submit" className="w-full py-1.5 bg-blue-600 text-white rounded-lg shadow-sm" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save'}</button>
                  </div>
              </form>
          </div>
          {showDeleteConfirm && renderDeleteConfirm()}
      </div>
  );
}

export default TermConfigComponent;
