import React, { useState } from 'react';
import { FaTimes, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { feesTStudent } from '@/constants/types';

interface PaymentHistoryModalProps {
  payments: feesTStudent[];
  studentData: any;
  onClose: () => void;
  onPrintBill?: (transactionData: any, paymentData: feesTStudent) => void;
}

const PaymentHistoryModal: React.FC<PaymentHistoryModalProps> = ({ payments, studentData, onClose, onPrintBill }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedRows, setExpandedRows] = useState<number[]>([]);
  const itemsPerPage = 5;

  const toggleRow = (id: number) => {
    setExpandedRows(prev => prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]);
  };

  const totalPages = Math.ceil(payments.length / itemsPerPage);
  const paginatedPayments = payments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className='w-full h-full flex flex-col'>
      <div className='flex items-center justify-between mb-4'>
        <h2 className='text-2xl font-bold text-gray-800'>
          Payment History
        </h2>
        <button 
          className='text-gray-500 hover:text-gray-800 transition-colors bg-gray-100 rounded-lg px-4 py-2 font-semibold'
          onClick={onClose}
        >
          Back to Form
        </button>
      </div>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-yellow-50 p-4 rounded-xl mb-4 border border-yellow-200">
            <div>
                <span className="text-gray-600 font-semibold text-sm uppercase">Student Reg No:</span>
                <span className="ml-2 font-bold text-gray-900">{studentData?.register_no}</span>
            </div>
            <div>
                <span className="text-gray-600 font-semibold text-sm uppercase">Name:</span>
                <span className="ml-2 font-bold text-gray-900">{studentData?.first_name} {studentData?.last_name}</span>
            </div>
        </div>

        <div className='flex-1 overflow-auto bg-white rounded-xl shadow-sm border border-gray-200'>
          <div className='overflow-x-auto min-h-[300px]'>
            <table className='min-w-full divide-y divide-gray-200'>
              <thead className='bg-yellow-400'>
                <tr>
                  <th className='px-4 py-3 text-center text-xs font-bold text-gray-800 uppercase tracking-wider'>Term</th>
                  <th className='px-4 py-3 text-center text-xs font-bold text-gray-800 uppercase tracking-wider'>Bill ID</th>
                  <th className='px-4 py-3 text-center text-xs font-bold text-gray-800 uppercase tracking-wider'>Payment Date</th>
                  <th className='px-4 py-3 text-center text-xs font-bold text-gray-800 uppercase tracking-wider'>Fee (After Discount)</th>
                  <th className='px-4 py-3 text-center text-xs font-bold text-gray-800 uppercase tracking-wider'>Paid Amount</th>
                  <th className='px-4 py-3 text-center text-xs font-bold text-gray-800 uppercase tracking-wider'>Method</th>
                  <th className='px-4 py-3 text-center text-xs font-bold text-gray-800 uppercase tracking-wider'>Status</th>
                </tr>
              </thead>
              <tbody className='bg-white divide-y divide-gray-200'>
                {paginatedPayments.length > 0 ? (
                  paginatedPayments.map((payment) => (
                    payment && (
                      <React.Fragment key={payment.id}>
                        <tr className='hover:bg-gray-50 transition-colors'>
                          <td className='px-4 py-3 text-center whitespace-nowrap text-sm text-gray-900'>
                            <div className="flex items-center justify-center gap-2">
                              {payment.transactions && payment.transactions.length > 0 && (
                                <button
                                  onClick={() => toggleRow(payment.id)}
                                  className="text-gray-400 hover:text-gray-700 transition-colors focus:outline-none"
                                >
                                  {expandedRows.includes(payment.id) ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
                                </button>
                              )}
                              <span>{payment.term || 'N/A'}</span>
                            </div>
                          </td>
                          <td className='px-4 py-3 text-center whitespace-nowrap text-sm text-gray-900'>
                            {payment.bill_id || 'Not Available'}
                          </td>
                          <td className='px-4 py-3 text-center whitespace-nowrap text-sm text-gray-900'>
                            {payment.payed_date ? new Date(payment.payed_date).toLocaleDateString() : 'Not Available'}
                          </td>
                          <td className='px-4 py-3 text-center whitespace-nowrap text-sm text-gray-900'>
                            {payment.discounted_amount !== null && payment.discounted_amount !== undefined
                              ? `Rs. ${Number(payment.discounted_amount).toLocaleString()}`
                              : (payment.fees !== null && payment.fees !== undefined ? `Rs. ${Number(payment.fees).toLocaleString()}` : 'N/A')}
                          </td>
                          <td className='px-4 py-3 text-center whitespace-nowrap text-sm'>
                            {(() => {
                              const paid = Number(payment.paid_amount || 0);
                              const due = payment.discounted_amount !== null && payment.discounted_amount !== undefined 
                                ? Number(payment.discounted_amount) 
                                : Number(payment.fees || 0);
                              const remaining = due - paid;
                              if (payment.status?.toLowerCase() === 'paid') {
                                return <span className="text-green-700 font-semibold">Rs. {paid.toLocaleString()}</span>;
                              } else if (paid > 0) {
                                return (
                                  <div className="flex flex-col items-center">
                                    <span className="text-green-700 font-semibold text-xs">Paid: Rs. {paid.toLocaleString()}</span>
                                    <span className="text-red-600 font-semibold text-xs">Due: Rs. {remaining.toLocaleString()}</span>
                                  </div>
                                );
                              } else {
                                return <span className="text-red-600 font-semibold">Rs. {due.toLocaleString()}</span>;
                              }
                            })()}
                          </td>
                          <td className='px-4 py-3 text-center whitespace-nowrap text-sm text-gray-900 capitalize'>
                            {payment.method || 'Not Available'}
                          </td>
                          <td className='px-4 py-3 text-center whitespace-nowrap text-sm font-medium'>
                            {payment.status ? (
                              <span className={`px-3 py-2 rounded-xl text-xs font-medium capitalize ${
                                payment.status.toLowerCase() === 'paid' 
                                  ? 'bg-green-200 text-green-800' 
                                  : payment.status.toLowerCase() === 'pending' 
                                  ? 'bg-yellow-200 text-yellow-800' 
                                  : payment.status.toLowerCase() === 'partial paid' || payment.status.toLowerCase() === 'partial'
                                  ? 'bg-orange-200 text-orange-800'
                                  : payment.status.toLowerCase() === 'not paid' || payment.status.toLowerCase() === 'not payed'
                                    ? 'bg-red-200 text-red-800'
                                    : 'bg-gray-100 text-gray-800'
                              }`}>
                                {payment.status.toUpperCase()}
                              </span>
                            ) : (
                              <span className="text-gray-500">Not Available</span>
                            )}
                          </td>
                        </tr>
                        {payment.transactions && payment.transactions.length > 0 && expandedRows.includes(payment.id) && (
                          <tr className="bg-gray-50/50">
                            <td colSpan={7} className='bg-gray-50 px-0 py-0'>
                              <div className="border-t border-gray-200">
                                <div className="px-6 py-1 text-xs text-gray-500 font-semibold uppercase tracking-wide bg-gray-100 border-b border-gray-200">
                                  Transaction History
                                </div>
                                <table className="w-full text-xs">
                                  <thead>
                                    <tr className="text-gray-500 bg-gray-50">
                                      <th className="px-4 py-1.5 text-center font-semibold w-[14%]">–</th>
                                      <th className="px-4 py-1.5 text-center font-semibold w-[14%]">Bill ID</th>
                                      <th className="px-4 py-1.5 text-center font-semibold w-[14%]">Date</th>
                                      <th className="px-4 py-1.5 text-center font-semibold w-[14%]">Fee (After Discount)</th>
                                      <th className="px-4 py-1.5 text-center font-semibold w-[14%]">Paid</th>
                                      <th className="px-4 py-1.5 text-center font-semibold w-[14%]">Method</th>
                                      <th className="px-4 py-1.5 text-center font-semibold w-[14%]">–</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-100">
                                    {payment.transactions.map((tx: any) => (
                                      <tr key={tx.id} className="hover:bg-yellow-50 transition-colors">
                                        <td className="px-4 py-1.5 text-center text-gray-400">↳</td>
                                        <td className="px-4 py-1.5 text-center text-gray-700 font-medium">{tx.bill_id || '–'}</td>
                                        <td className="px-4 py-1.5 text-center text-gray-700">{tx.payed_date ? new Date(tx.payed_date).toLocaleDateString() : '–'}</td>
                                        <td className="px-4 py-1.5 text-center text-gray-400">–</td>
                                        <td className="px-4 py-1.5 text-center text-green-700 font-bold">+ Rs. {Number(tx.amount_paid).toLocaleString()}</td>
                                        <td className="px-4 py-1.5 text-center text-gray-700">{tx.method || '–'}</td>
                                        <td className="px-4 py-1.5 text-center">
                                          {onPrintBill && (
                                            <button 
                                              onClick={() => onPrintBill(tx, payment)}
                                              className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-2 py-1 rounded font-medium transition-colors"
                                            >
                                              Print Bill
                                            </button>
                                          )}
                                        </td>
                                      </tr>
                                    ))}
                                </tbody>
                              </table>
                            </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    )
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className='px-6 py-8 text-center text-gray-500 font-medium text-lg'>
                      No payments found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        
        {payments.length > 0 && (
          <div className='flex items-center justify-between pt-4 mt-2 border-t border-gray-200'>
            <p className='text-sm text-gray-700'>
              Showing <span className='font-medium'>{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
              <span className='font-medium'>
                {Math.min(currentPage * itemsPerPage, payments.length)}
              </span>{' '}
              of <span className='font-medium'>{payments.length}</span> results
            </p>
            <div className='flex gap-1'>
              <button
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  currentPage === 1 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <button
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  currentPage === totalPages 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
  );
};

export default PaymentHistoryModal;
