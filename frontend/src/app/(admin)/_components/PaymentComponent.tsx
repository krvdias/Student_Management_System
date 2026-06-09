/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import React, { useState, useEffect } from 'react'
import { FaEllipsisH } from 'react-icons/fa'
import { toast } from 'react-toastify'
import { addPayment, searchPayment, syncPayments } from '@/service/adminRoutes'
import { PaymentData } from '@/constants/types'
import AddPaymentModel from './AddPaymentModel'
import { getUserId } from '@/utils/auth'

interface PaymentComponentProps {
  searchTerm: string;
}

function PaymentComponent({ searchTerm }: PaymentComponentProps) {
  const [payment, setPayment] = useState<PaymentData[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isAddMode, setIsAddMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [studentId, setStudentId] = useState(null as number | null);
  const [formData, setFormData] = useState({
    student: null as number | null,
    registerNo: "",
    user_id: getUserId(),
    billId: "",
    term: "",
    method: "",
    discount: 0,
    discount_type: "full_amount",
    payment_type: "full",
    amount_paid: 0
  });
  const itemsPerPage = 8;

  const fetchPayments = async (term: string = '') => {
    try {
      setLoading(true)
      const response = await searchPayment({ searchTerm: term });
      if (response.data.success) {
        setPayment(response.data.data);
        setTotalPages(Math.ceil(response.data.data.length / itemsPerPage))
        setCurrentPage(1) 
      } 
    } catch (error) {
      console.error('Error fetching students:', error)
    } finally {
      setLoading(false)
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPayments(searchTerm)
    }, 500) // Debounce delay of 500ms

    return () => clearTimeout(timer)
  }, [searchTerm]);

  const paginatedPayments = payment.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleViewpay = (id: number) => {
    if (id) {
      setStudentId(id);
      setIsAddMode(true);
      setFormData({
        student: id,
        registerNo: "",
        user_id: getUserId(),
        billId: "",
        term: "",
        method: "",
        discount: 0,
        discount_type: "full_amount",
        payment_type: "full",
        amount_paid: 0
      });
    }
  };

  const handleSync = async () => {
    try {
      setLoading(true);
      const response = await syncPayments();
      if (response.data.success) {
        toast.success(response.data.message || 'Payment statuses synced successfully');
        fetchPayments(searchTerm);
      } else {
        toast.error(response.data.message || 'Sync failed');
      }
    } catch (error: any) {
      console.error('Sync error:', error);
      toast.error(error.response?.data?.message || 'Sync failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAddClick = () => {
    setStudentId(null);
    setIsAddMode(true);
    setFormData({
      student: null,
      registerNo: "",
      user_id: getUserId(),
      billId: "",
      term: "",
      method: "",
      discount: 0,
      discount_type: "full_amount",
      payment_type: "full",
      amount_paid: 0
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isAddMode) {
        const response = await addPayment(formData);
        if (response.data.success) {
          toast.success(response.data.message || 'payment added successfully');
          fetchPayments();
          setIsAddMode(false);
          setFormData({
            student: null as number | null,
            registerNo: "",
            user_id: getUserId(),
            billId: "",
            term: "",
            method: "",
            discount: 0,
            discount_type: "full_amount",
            payment_type: "full",
            amount_paid: 0
          });
        } else {
          toast.error(response.data.message || 'Failed to add payment');
        }
      }
    } catch (error: any) {
      console.error('Error saving payment:', error?.message || error);
      toast.error(error.response?.data?.message || 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className='max-w-7xl mx-auto'>
      <div className="flex justify-end mb-6">
        <button 
          onClick={handleSync}
          disabled={loading}
          className='bg-[#1346DD] hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-xl transition shadow-lg flex items-center gap-2'
        >
          {loading ? 'Syncing...' : 'SYNC'}
        </button>
      </div>
      <div className='bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200'>
        <div className='overflow-x-auto'>
          <table className='min-w-full divide-y divide-gray-200'>
            <thead className='bg-yellow-400/70'>
              <tr>
                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>pay Reg. No</th>
                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Term</th>
                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Bill ID</th>
                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Payment Date</th>
                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Fee</th>
                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Final Amount</th>
                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Paid</th>
                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Method</th>
                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Status</th>
                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'></th>
              </tr>
            </thead>
            <tbody className='bg-white divide-y divide-gray-200'>
              {loading ? (
                <tr>
                  <td colSpan={6} className='px-4 py-2 text-center'>
                    Loading...
                  </td>
                </tr>
              ) : paginatedPayments.length > 0 ? (
                paginatedPayments.map((pay) => (
                  <tr key={pay.id} className='hover:bg-gray-50'>
                    <td className='px-4 py-2 text-center whitespace-nowrap text-sm text-gray-900'>{pay.studentTFees.register_no || 'Not Available'}</td>
                    <td className='px-4 py-2 text-center whitespace-nowrap text-sm text-gray-900'>
                      {pay.term || 'Not Available'}
                    </td>
                    <td className='px-4 py-2 text-center whitespace-nowrap text-sm text-gray-900'>
                      {pay.bill_id || 'Not Available'}
                    </td>
                    <td className='px-4 py-2 text-center whitespace-nowrap text-sm text-gray-900'>{pay?.payed_date && pay.payed_date !== null ? new Date(pay.payed_date).toLocaleDateString() : 'Not Available'}</td>
                    <td className='px-4 py-2 text-center whitespace-nowrap text-sm text-gray-900'>
                      <div className="flex items-center justify-center gap-2">
                        <span>{pay.fees !== null && pay.fees !== undefined ? `Rs. ${pay.fees}` : 'Not Available'}</span>
                        {pay.discount !== null && pay.discount !== undefined && pay.discount > 0 && (
                          <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-0.5 rounded-full flex items-center justify-center shadow-sm">
                            -{pay.discount}%
                          </span>
                        )}
                      </div>
                    </td>
                    <td className='px-4 py-2 text-center whitespace-nowrap text-sm text-gray-900'>{pay.discounted_amount !== null && pay.discounted_amount !== undefined ? `Rs. ${pay.discounted_amount}` : `Rs. ${pay.fees || 0}`}</td>
                    <td className='px-4 py-2 text-center whitespace-nowrap text-sm text-gray-900'>
                      <div className="flex flex-col items-center justify-center gap-1">
                        <span>{pay.paid_amount !== null && pay.paid_amount !== undefined ? `Rs. ${pay.paid_amount}` : 'Rs. 0'}</span>
                        {(() => {
                          const expectedAmount = pay.discounted_amount !== undefined && pay.discounted_amount !== null ? Number(pay.discounted_amount) : Number(pay.fees || 0);
                          const paidAmount = pay.paid_amount !== undefined && pay.paid_amount !== null ? Number(pay.paid_amount) : 0;
                          const arrears = expectedAmount - paidAmount;

                          if (arrears > 0) {
                            return (
                              <span className="bg-red-100 text-red-800 text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
                                Arrears: Rs. {arrears}
                              </span>
                            );
                          } else if (arrears < 0) {
                            return (
                              <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
                                Advance : Rs. {Math.abs(arrears)}
                              </span>
                            );
                          }
                          return null;
                        })()}
                      </div>
                    </td>
                    <td className='px-4 py-2 text-center whitespace-nowrap text-sm text-gray-900 capitalize'>{pay.method || 'Not Available'}</td>
                    <td className='px-4 py-2 text-center whitespace-nowrap text-sm'>
                      {pay.status ? (
                        <span className={`px-2 py-1 rounded-xl text-xs font-medium capitalize ${
                          pay.status.toLowerCase() === 'paid' 
                            ? 'bg-green-200 text-green-800' 
                            : pay.status.toLowerCase() === 'pending' 
                              ? 'bg-yellow-200 text-yellow-800' 
                              : pay.status.toLowerCase() === 'partial paid' || pay.status.toLowerCase() === 'partial'
                              ? 'bg-orange-200 text-orange-800'
                              : pay.status.toLowerCase() === 'not paid' || pay.status.toLowerCase() === 'not payed'
                                ? 'bg-red-200 text-red-800'
                                : 'bg-gray-100 text-gray-800'
                        }`}>
                          {pay.status.toUpperCase()}
                        </span>
                      ) : (
                        <span className="text-gray-500">Not Available</span>
                      )}
                    </td>
                    <td className='px-4 py-2 flex items-center justify-center whitespace-nowrap text-right text-sm font-medium'>
                      <button title='view' className='text-black text-lg font-bold' onClick={() => handleViewpay(pay.studentTFees.id)}>
                        <FaEllipsisH />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className='px-4 py-2 text-center text-sm text-black'>
                    No payment found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {payment.length > 0 && (
        <div className='hidden sm:flex-1 sm:flex sm:items-center sm:justify-between'>
          <div>
            <p className='text-sm text-gray-700'>
              Showing <span className='font-medium'>{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
              <span className='font-medium'>
                {Math.min(currentPage * itemsPerPage, payment.length)}
              </span>{' '}
              of <span className='font-medium'>{payment.length}</span> results
            </p>
          </div>
          <div className='flex-1 flex justify-end mt-2 gap-1'>
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className='relative inline-flex items-center px-6 py-1 text-sm font-semibold rounded-l-lg text-white bg-[#1346DD] hover:bg-blue-700 shadow-lg'
            >
                &lt;
            </button>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className='relative inline-flex items-center px-6 py-1 text-sm font-semibold rounded-r-lg text-white bg-[#1346DD] hover:bg-blue-700 shadow-lg'
            >
              &gt;
            </button>
          </div>
        </div>
      )}

      <AddPaymentModel 
        isOpen={isAddMode}
        isSubmitting={isSubmitting}
        onClose={() => setIsAddMode(false)}
        onSubmit={handleSubmit}
        formData={formData}
        handleInputChange={handleInputChange}
        isAddMode={isAddMode}
        studentId={studentId}
      />

    </div>
  )
}

export default PaymentComponent
