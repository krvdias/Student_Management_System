/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import React, { useState, useEffect } from 'react'
import { FaEllipsisH } from 'react-icons/fa'
import { toast } from 'react-toastify'
import { addPayment, searchPayment, syncPayments, getNextBillId } from '@/service/adminRoutes'
import { PaymentData } from '@/constants/types'
import AddPaymentModel from './AddPaymentModel'
import BillModal from './BillModal'
import { getUserId, getUserName } from '@/utils/auth'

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
  const [viewTerm, setViewTerm] = useState<string>("");
  const [billModalOpen, setBillModalOpen] = useState(false);
  const [billData, setBillData] = useState<any>(null);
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

  const fetchNextBillId = async (): Promise<string> => {
    try {
      const response = await getNextBillId();
      if (response.data.success) {
        return response.data.next_bill_id;
      }
    } catch (error) {
      console.error('Error fetching next bill ID:', error);
    }
    // Fallback to client-side calculation
    let max = 0;
    payment.forEach(p => {
      const num = parseInt(p.bill_id, 10);
      if (!isNaN(num) && num > max) max = num;
    });
    return String(max + 1).padStart(5, '0');
  };

  const handleAddClick = async () => {
    setStudentId(null);
    setIsAddMode(true);
    setViewTerm("");
    const nextId = await fetchNextBillId();
    setFormData({
      student: null,
      registerNo: "",
      user_id: getUserId(),
      billId: nextId,
      term: "",
      method: "",
      discount: 0,
      discount_type: "full_amount",
      payment_type: "full",
      amount_paid: 0
    });
  };

  const handleViewpay = async (id: number, term?: string) => {
    if (id) {
      setStudentId(id);
      setIsAddMode(true);
      setViewTerm(term || "");
      const nextId = await fetchNextBillId();
      setFormData({
        student: id,
        registerNo: "",
        user_id: getUserId(),
        billId: nextId,
        term: term || "",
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handlePrintPastBill = (tx: any, paymentItem: any, studentData: any, serviceChargeFromModal: number = 250) => {
    const cashierName = getUserName() || 'Admin';
    // A transaction is for a partial payment if the parent fee record status is not 'paid'
    const parentStatus = paymentItem.status?.toLowerCase();
    const isPartialReceipt = parentStatus === 'partial paid' || parentStatus === 'partial';
    
    // Check if this transaction is the FIRST transaction for this term
    let isArrears = false;
    if (paymentItem.transactions && paymentItem.transactions.length > 0) {
      // Find the first transaction (lowest ID)
      const firstTx = paymentItem.transactions.reduce((min: any, t: any) => (t.id < min.id ? t : min), paymentItem.transactions[0]);
      isArrears = tx.id !== firstTx.id;
    } else {
      isArrears = false;
    }

    // CM No. uses the transaction's auto-increment id (not bill_id)
    const cmNo = tx.id ? String(tx.id).padStart(5, '0') : (tx.bill_id || paymentItem.bill_id);
    setBillData({
      studentName: `${studentData.first_name} ${studentData.last_name}`,
      studentId: studentData.register_no,
      amountPaid: Number(tx.amount_paid) || 0,
      term: paymentItem.term,
      className: studentData.class_name || '',
      cashier: cashierName,
      paymentMethod: tx.method || paymentItem.method,
      cmNo: cmNo,
      isPartial: isPartialReceipt,
      isArrears: isArrears,
      serviceCharge: serviceChargeFromModal,
      payedDate: tx.payed_date || paymentItem.payed_date || null,
    });
    setBillModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent, discountedAmount: number = 0, actualPayAmount: number = 0, serviceCharge: number = 0) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isAddMode) {
        const response = await addPayment(formData);
        if (response.data.success) {
          toast.success(response.data.message || 'payment added successfully');
          
          // Generate Bill Data
          const cashierName = getUserName() || 'Admin';
          
          // Try to find student in list for name, or default
          let sName = formData.registerNo;
          const foundPay = payment.find(p => p.studentTFees?.id === formData.student || p.studentTFees?.register_no === formData.registerNo);
          if (foundPay) {
             sName = `${foundPay.studentTFees.first_name} ${foundPay.studentTFees.last_name}`;
          }

          // Use actualPayAmount (passed from modal) which correctly reflects:
          // - partial/arrears: the user-entered amount
          // - full payment on existing partial-paid term: only the remaining arrears balance
          // - full payment on new term: the full discounted fee
          const billAmount = actualPayAmount || discountedAmount || Number(formData.amount_paid) || 0;

          // CM No. will be updated after we know the transaction id; use billId as fallback
          setBillData({
              studentName: sName,
              studentId: formData.registerNo || foundPay?.studentTFees?.register_no || '',
              amountPaid: billAmount,
              term: formData.term,
              className: (foundPay as any)?.studentTFees?.classStudent?.name || '',
              cashier: cashierName,
              paymentMethod: formData.method,
              cmNo: formData.billId,
              isPartial: formData.payment_type === 'partial',
              isArrears: formData.payment_type === 'arrears',
              serviceCharge: serviceCharge,
              payedDate: new Date().toISOString(),
          });
          
          fetchPayments();
          setIsAddMode(false);
          setBillModalOpen(true);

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
                      <button title='view' className='text-black text-lg font-bold' onClick={() => handleViewpay(pay.studentTFees.id, pay.term)}>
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
        lockedTerm={viewTerm}
        onPrintBill={handlePrintPastBill}
      />

      <BillModal 
        isOpen={billModalOpen}
        onClose={() => setBillModalOpen(false)}
        billData={billData}
      />

    </div>
  )
}

export default PaymentComponent
