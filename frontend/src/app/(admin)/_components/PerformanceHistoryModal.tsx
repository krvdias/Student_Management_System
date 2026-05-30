'use client'

import React, { useState, useEffect } from 'react'
import { getGPAHistory, getAverageHistory } from '@/service/adminRoutes'
import { GPAHistoryRecord, AverageHistoryRecord } from '@/constants/types'
import { toast } from 'react-toastify'
import { FaSearch } from 'react-icons/fa'

interface PerformanceHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    studentId: number;
    type: 'GPA' | 'AVERAGE';
}

const PerformanceHistoryModal: React.FC<PerformanceHistoryModalProps> = ({
    isOpen,
    onClose,
    studentId,
    type
}) => {
    const [records, setRecords] = useState<(GPAHistoryRecord | AverageHistoryRecord)[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const itemsPerPage = 8;

    const fetchHistory = async () => {
        try {
            setLoading(true);
            const response = type === 'GPA' 
                ? await getGPAHistory(studentId, { searchTerm }) 
                : await getAverageHistory(studentId, { searchTerm });
            
            if (response.data.success) {
                setRecords(response.data.data);
                setTotalPages(Math.ceil(response.data.data.length / itemsPerPage));
                setCurrentPage(1);
            }
        } catch (error) {
            console.error(`Error fetching ${type} history:`, error);
            toast.error(`Error fetching ${type} history`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen && studentId) {
            fetchHistory();
        }
    }, [isOpen, studentId, searchTerm]);

    const paginatedRecords = records.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-3xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className='flex justify-between items-center mb-4'>
                    <h2 className='text-2xl font-semibold'>{type} History</h2>
                    <button 
                        className='text-black hover:text-gray-700 text-3xl font-light focus:outline-none'
                        onClick={onClose}
                    >
                     &times;
                    </button>
                </div>

                <div className="relative mb-4">
                    <FaSearch className='absolute left-3 top-2.5 text-black' />
                    <input
                        type='text'
                        placeholder='Search by class name...'
                        className='w-full pl-10 pr-3 py-1.5 border-3 border-yellow-400 rounded-xl focus:outline-none focus:ring-0 text-sm shadow-lg'
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className='bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 mb-4'>
                    <div className='overflow-x-auto'>
                        <table className='min-w-full divide-y divide-gray-200'>
                            <thead className='bg-yellow-400/70'>
                                <tr>
                                    <th className='px-6 py-3 text-center text-sm font-medium text-black tracking-wider'>Class</th>
                                    <th className='px-6 py-3 text-center text-sm font-medium text-black tracking-wider'>Year</th>
                                    <th className='px-6 py-3 text-center text-sm font-medium text-black tracking-wider'>Term</th>
                                    <th className='px-6 py-3 text-center text-sm font-medium text-black tracking-wider'>Value</th>
                                </tr>
                            </thead>
                            <tbody className='bg-white divide-y divide-gray-200'>
                                {loading ? (
                                    <tr>
                                        <td colSpan={4} className='px-6 py-4 text-center text-sm'>Loading...</td>
                                    </tr>
                                ) : paginatedRecords.length > 0 ? (
                                    paginatedRecords.map((record) => {
                                        const className = type === 'GPA' 
                                            ? (record as GPAHistoryRecord).classGPA?.name 
                                            : (record as AverageHistoryRecord).classAvarage?.name;
                                        return (
                                            <tr key={record.id} className='hover:bg-gray-50'>
                                                <td className='px-6 py-4 text-center whitespace-nowrap text-sm text-gray-900'>{className || 'N/A'}</td>
                                                <td className='px-6 py-4 text-center whitespace-nowrap text-sm text-gray-900'>{record.year || 'N/A'}</td>
                                                <td className='px-6 py-4 text-center whitespace-nowrap text-sm text-gray-900'>{record.term || 'N/A'}</td>
                                                <td className='px-6 py-4 text-center whitespace-nowrap text-sm text-gray-900 font-bold'>
                                                    {parseFloat(record.count).toFixed(2)}
                                                </td>
                                            </tr>
                                        )
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={4} className='px-6 py-4 text-center text-sm text-black'>
                                            No {type} history found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {records.length > 0 && (
                    <div className='flex items-center justify-between'>
                        <div>
                            <p className='text-sm text-gray-700'>
                                Showing <span className='font-medium'>{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                                <span className='font-medium'>{Math.min(currentPage * itemsPerPage, records.length)}</span>{' '}
                                of <span className='font-medium'>{records.length}</span> results
                            </p>
                        </div>
                        <div className='flex justify-end gap-1'>
                            <button
                                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className='px-4 py-1 text-sm font-semibold rounded-l-lg text-white bg-[#1346DD] hover:bg-blue-700 shadow-lg disabled:opacity-50'
                            >
                                &lt;
                            </button>
                            <button
                                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className='px-4 py-1 text-sm font-semibold rounded-r-lg text-white bg-[#1346DD] hover:bg-blue-700 shadow-lg disabled:opacity-50'
                            >
                                &gt;
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default PerformanceHistoryModal;
