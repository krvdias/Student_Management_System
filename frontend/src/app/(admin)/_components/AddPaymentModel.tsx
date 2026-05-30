'use client'

import React, { useState, useEffect } from 'react'
import { PaymentForm, PayData, feesTStudent, Student } from '@/constants/types'
import { getPayment, getFees, searchStudents, getTermConfigs } from '@/service/adminRoutes'

interface AddPaymentModalProps {
    isOpen: boolean
    isSubmitting: boolean
    onClose: () => void
    onSubmit: (e: React.FormEvent) => Promise<void>
    formData: PaymentForm
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
    isAddMode: boolean
    studentId: number | null
}

const AddPaymentModal: React.FC<AddPaymentModalProps> = ({
  isOpen,
  isSubmitting,
  onClose,
  onSubmit,
  formData,
  handleInputChange,
  isAddMode,
  studentId
}) => {
    const [payments, setPayments] = useState<feesTStudent[]>([]);
    const [studentData, setStudentData] = useState<PayData | null>(null);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [amount, setAmount] = useState<number>(0);
    const [serviceCharge, setServiceCharge] = useState<number>(0);
    const [discountedAmount, setDiscountedAmount] = useState<number>(0);
    const [terms, setTerms] = useState<string[]>(["1st Term", "2nd Term", "3rd Term"]);
    const itemsPerPage = 3;

    const fetchTerms = async (classId?: number | null) => {
        try {
            const response = await getTermConfigs({ searchTerm: "" });
            if (response.data.success) {
                let termCount = 3;
                let currentTerm = "1st Term";
                
                if (classId) {
                    const config = response.data.data.find((c: any) => c.class_id === Number(classId));
                    if (config) {
                        termCount = config.terms_count;
                        
                        // Auto-calculate current term based on date
                        const today = new Date();
                        const month = today.toLocaleString('default', { month: 'long' });
                        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
                        
                        const isMonthInRange = (currentMonth: string, startMonth: string, endMonth: string) => {
                            if (!startMonth || !endMonth) return false;
                            const startIdx = monthNames.indexOf(startMonth);
                            const endIdx = monthNames.indexOf(endMonth);
                            const currentIdx = monthNames.indexOf(currentMonth);
                            if (startIdx === -1 || endIdx === -1) return false;
                            
                            if (startIdx <= endIdx) {
                                return currentIdx >= startIdx && currentIdx <= endIdx;
                            } else {
                                return currentIdx >= startIdx || currentIdx <= endIdx;
                            }
                        };

                        if (isMonthInRange(month, config.term_1_start, config.term_1_end)) {
                            currentTerm = "1st Term";
                        } else if (isMonthInRange(month, config.term_2_start, config.term_2_end)) {
                            currentTerm = "2nd Term";
                        } else if (termCount === 3 && isMonthInRange(month, config.term_3_start, config.term_3_end)) {
                            currentTerm = "3rd Term";
                        }
                    }
                }

                const termOptions: string[] = [];
                for (let i = 1; i <= termCount; i++) {
                    termOptions.push(i === 1 ? "1st Term" : i === 2 ? "2nd Term" : "3rd Term");
                }
                setTerms(termOptions);
                
                // Set default term if not already set by a pending payment
                if (!formData.term) {
                    handleInputChange({ target: { name: 'term', value: currentTerm } } as any);
                }
            }
        } catch (error) {
            console.error('Error fetching terms:', error);
            setTerms(["1st Term", "2nd Term", "3rd Term"]);
        }
    };

    const fetchPayments = async (id: number | null) => {
        if (!id) return;
        
        try {
            setLoading(true)
            const response = await getPayment(id);
            if (response.data.success) {
                setStudentData(response.data.data);
                fetchTerms(response.data.data.class);
                
                const paymentList = response.data.data.feesTStudent || [];
                setPayments(paymentList);
                setTotalPages(Math.ceil(paymentList.length / itemsPerPage))
                setCurrentPage(1) 

                // Pre-fill form if there's an unpaid/pending payment
                const pendingPayment = paymentList.find((p: feesTStudent) => 
                    ['pending', 'not paid', 'not payed'].includes(p.status.toLowerCase())
                );

                if (pendingPayment) {
                    // Update form data in parent through handleInputChange
                    // We simulate event objects to use the existing handler
                    const updates = [
                        { name: 'billId', value: pendingPayment.bill_id || '' },
                        { name: 'term', value: pendingPayment.term || '' },
                        { name: 'method', value: pendingPayment.method || '' },
                    ];

                    updates.forEach(update => {
                        handleInputChange({
                            target: { name: update.name, value: update.value }
                        } as any);
                    });

                    // If it has a discount but we don't have it in the record, 
                    // we might want to calculate it if we have 'fees' and 'amount'
                }
            } 
        } catch (error) {
            console.error('Error fetching payment:', error);
        } finally {
            setLoading(false)
        }
    };

    const fetchAmount = async (id: number | null) => {
        if (!id) return;

        try {
            const responce = await getFees(id);
            if (responce.data.success && responce.data.data) {
                const feeAmount = responce.data.data.amount || 0;
                const feeServiceCharge = responce.data.data.service_charge || 0;
                setAmount(parseFloat(feeAmount));
                setServiceCharge(parseFloat(feeServiceCharge));
                setDiscountedAmount(parseFloat(feeAmount) + parseFloat(feeServiceCharge)); // Initialize with full amount
            } else {
                setAmount(0);
                setServiceCharge(0);
                setDiscountedAmount(0);
            }
        } catch (error) {
            console.error('Error fetching fee:', error);
            setAmount(0);
            setServiceCharge(0);
            setDiscountedAmount(0);
        }
    };

    useEffect(() => {
        if (isOpen && studentId) {
            fetchPayments(studentId);
            fetchAmount(studentId);
        }
    }, [isOpen, studentId]);

    // Added: Fetch student by Register No
    useEffect(() => {
        const lookupStudent = async () => {
            if (isOpen && !studentId && formData.registerNo && formData.registerNo.length >= 3) {
                try {
                    const response = await searchStudents({ searchTerm: formData.registerNo, classId: "" });
                    if (response.data.success && response.data.data.length > 0) {
                        const student = response.data.data.find((s: Student) => s.register_no === formData.registerNo);
                        if (student) {
                            // Update parent state with student ID
                            handleInputChange({
                                target: { name: 'student', value: student.id }
                            } as any);
                            
                            fetchPayments(student.id);
                            fetchAmount(student.id);
                        }
                    }
                } catch (error) {
                    console.error('Error looking up student:', error);
                }
            }
        };

        const timer = setTimeout(lookupStudent, 500);
        return () => clearTimeout(timer);
    }, [formData.registerNo, isOpen, studentId]);

    // Calculate discounted amount when discount changes
    useEffect(() => {
        const total = amount + serviceCharge;
        if (amount > 0 && formData.discount) {
            const discountValue = parseFloat(formData.discount.toString());
            if (formData.discount_type === 'without_service_charge') {
                const discountAmount = (amount * discountValue) / 100;
                setDiscountedAmount((amount - discountAmount) + serviceCharge);
            } else {
                const discountAmount = (total * discountValue) / 100;
                setDiscountedAmount(total - discountAmount);
            }
        } else {
            setDiscountedAmount(total);
        }
    }, [formData.discount, formData.discount_type, amount, serviceCharge]);

    const handleDiscountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        handleInputChange(e);
        const total = amount + serviceCharge;
        if (amount > 0 && e.target.value) {
            const discountValue = parseFloat(e.target.value);
            if (formData.discount_type === 'without_service_charge') {
                const discountAmount = (amount * discountValue) / 100;
                setDiscountedAmount((amount - discountAmount) + serviceCharge);
            } else {
                const discountAmount = (total * discountValue) / 100;
                setDiscountedAmount(total - discountAmount);
            }
        } else {
            setDiscountedAmount(total);
        }
    };

    const paginatedPayments = Array.isArray(payments) ? payments.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    ) : [];

    // Function to render discount description with different colors
    const renderDiscountDescription = () => {
        if (!studentData) return null;
        
        const elements = [];
        
        if (studentData.religion === "Adventist" || studentData.religion === "adventist") {
            elements.push(
                <span key="religion" className="text-blue-600 font-medium">
                    Adventist  
                </span>
            );
        }
        
        if (studentData.thired_or_upper) {
            if (elements.length > 0) elements.push(<span key="sep1">, </span>);
            elements.push(
                <span key="third_upper" className="text-green-600 font-medium">
                    3rd or Upper
                </span>
            );
        }
        
        if (studentData.teacher_child) {
            if (elements.length > 0) elements.push(<span key="sep2">, </span>);
            elements.push(
                <span key="teacher_child" className="text-purple-600 font-medium">
                    Teachers Child (Serve 10yr)
                </span>
            );
        }
        
        if (elements.length === 0) {
            return <span className="text-gray-500">No special discounts</span>;
        }
        
        return (
            <p className="text-xs text-gray-500">
                Add Discount for: {elements}
            </p>
        );
    };

    if (!isOpen) return null;

    const title = isAddMode ? 'Payment Update' : 'Payment Update';

    return (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-3xl shadow-lg w-full max-w-4xl max-h-[100vh] overflow-y-auto">
                <div className='flex justify-between items-center mb-2'>
                    <h2 className="text-2xl font-semibold">{title}</h2>
                    <button 
                        onClick={onClose}
                        className="text-black hover:text-gray-700 text-3xl font-light focus:outline-none"
                        aria-label="Close"
                    >
                        &times;
                    </button>
                </div>

                <div className='flex justify-between items-start'>
                    {/* Student Info */}
                    {studentData && (
                        <div>
                            <div className='flex items-center mt-3'>
                                <label className='text-sm font-medium w-40'>Student Reg No:</label>
                                <p className='text-sm '>{studentData.register_no}</p>
                            </div>
                            <div className='flex items-center gap-2 mb-3'>
                                <label className='text-sm font-medium w-38'>Name:</label>
                                <p className='text-sm'>{studentData.first_name} {studentData.last_name}</p>
                            </div>
                        </div>
                    )}
                    
                    {/* Fee Amount Preview */}
                    <div className='bg-yellow-100 p-3 rounded-xl border border-yellow-300'>
                        <div className='text-sm font-medium text-gray-700'>Fees: Rs. {amount.toFixed(2)}</div>
                        <div className='text-sm font-medium text-gray-700'>Service Charge: Rs. {serviceCharge.toFixed(2)}</div>
                        <div className='text-sm font-bold mt-1'>Sum Amount: Rs. {(amount + serviceCharge).toFixed(2)}</div>
                        <div className='text-2xl font-bold mt-2 text-blue-700'>
                            Total: Rs. {typeof discountedAmount === 'number' ? discountedAmount.toFixed(2) : '0.00'}
                        </div>
                        {formData.discount && parseFloat(formData.discount.toString()) > 0 && (
                            <div className='text-xs text-green-600 mt-1'>
                                After {formData.discount}% discount
                                <span> (Original: Rs. {(amount + serviceCharge).toFixed(2)})</span>
                            </div>
                        )}
                        {studentData?.arrears ? (
                            studentData.arrears > 0 ? (
                                <div className='text-sm font-bold mt-2 text-red-600'>
                                    Previous Arrears: Rs. {studentData.arrears.toFixed(2)}
                                </div>
                            ) : studentData.arrears < 0 ? (
                                <div className='text-sm font-bold mt-2 text-green-600'>
                                    Credit / Overpaid: Rs. {Math.abs(studentData.arrears).toFixed(2)}
                                </div>
                            ) : null
                        ) : null}
                        <div className='text-xl font-bold mt-2 text-purple-700'>
                            {(() => {
                                const selectedTermPayment = payments.find(p => p.term === formData.term);
                                const isTermPaid = selectedTermPayment?.status.toLowerCase() === 'paid';
                                const arrears = studentData?.arrears || 0;
                                const currentTermFee = isTermPaid ? 0 : (typeof discountedAmount === 'number' ? discountedAmount : 0);
                                const totalDue = Math.max(0, currentTermFee + arrears);
                                return `Total Due: Rs. ${totalDue.toFixed(2)}`;
                            })()}
                        </div>
                    </div>
                </div>

                <form onSubmit={onSubmit}>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
                        {/* Left Column */}
                        <div className="space-y-1">
                            {!studentId && (
                                <div>
                                    <label className="block text-sm font-medium">
                                        Student Reg No*
                                    </label>
                                    <p className="text-xs text-gray-500">Student registration number</p>
                                    <input
                                        type="text"
                                        name="registerNo"
                                        value={formData.registerNo || ''}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none"
                                        placeholder="Enter Reg No"
                                        required
                                    />
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium">
                                Term*
                                </label>
                                <p className="text-xs text-gray-500">Payment assign term</p>
                                <select
                                    name="term"
                                    value={formData.term || ''}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none"
                                    aria-label='term'
                                    required
                                    >
                                    <option value="">Select Term</option>
                                    {terms.map((t, index) => (
                                        <option key={index} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium">
                                Payment Method*
                                </label>
                                <p className="text-xs text-gray-500">Select payment method</p>
                                <select
                                    name="method"
                                    value={formData.method || ''}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none"
                                    aria-label='method'
                                    required
                                    >
                                    <option value="">Select Method</option>
                                    <option value="VISA">VISA</option>
                                    <option value="MASTER">MASTER</option>
                                    <option value="CASH">CASH</option>
                                    <option value="CHEQUE">CHEQUE</option>
                                    <option value="BANK TRANSFER">BANK TRANSFER</option>
                                </select>
                            </div>
                        </div>

                        {/* Right Column */}
                        <div className="space-y-1">
                            <div>
                                <label className="block text-sm font-medium">
                                Bill ID*
                                </label>
                                <p className="text-xs text-gray-500">Bill identification number</p>
                                <input
                                type="text"
                                name="billId"
                                value={formData.billId || ''}
                                onChange={handleInputChange}
                                className="w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none"
                                aria-label="billId"
                                required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium">
                                Discount*
                                </label>
                                {renderDiscountDescription()}
                                <input
                                type="number"
                                name="discount"
                                min="0"
                                max="100"
                                value={formData.discount || ''}
                                onChange={handleDiscountChange}
                                className="w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none mb-2"
                                placeholder="Discount percentage"
                                required
                                />
                                
                                <div className="flex gap-4 mt-2">
                                    <label className="flex items-center text-sm">
                                        <input 
                                            type="radio" 
                                            name="discount_type" 
                                            value="full_amount" 
                                            checked={formData.discount_type !== 'without_service_charge'} 
                                            onChange={handleInputChange}
                                            className="mr-2 text-blue-600"
                                        />
                                        Full Amount
                                    </label>
                                    <label className="flex items-center text-sm">
                                        <input 
                                            type="radio" 
                                            name="discount_type" 
                                            value="without_service_charge" 
                                            checked={formData.discount_type === 'without_service_charge'} 
                                            onChange={handleInputChange}
                                            className="mr-2 text-blue-600"
                                        />
                                        Without Service Charge
                                    </label>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium">
                                Payment Type*
                                </label>
                                <div className="flex gap-4 mt-2">
                                    <label className="flex items-center text-sm">
                                        <input 
                                            type="radio" 
                                            name="payment_type" 
                                            value="full" 
                                            checked={formData.payment_type !== 'partial'} 
                                            onChange={handleInputChange}
                                            className="mr-2 text-blue-600"
                                        />
                                        Full Payment
                                    </label>
                                    <label className="flex items-center text-sm">
                                        <input 
                                            type="radio" 
                                            name="payment_type" 
                                            value="partial" 
                                            checked={formData.payment_type === 'partial'} 
                                            onChange={handleInputChange}
                                            className="mr-2 text-blue-600"
                                        />
                                        Partial Payment
                                    </label>
                                </div>
                            </div>

                            {formData.payment_type === 'partial' && (
                                <div>
                                    <label className="block text-sm font-medium">
                                    Amount Paying Now*
                                    </label>
                                    <p className="text-xs text-gray-500">Enter partial amount</p>
                                    <input
                                    type="number"
                                    name="amount_paid"
                                    min="1"
                                    value={formData.amount_paid || ''}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none"
                                    placeholder="Amount"
                                    required={formData.payment_type === 'partial'}
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex mt-5 mb-5 gap-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full py-1.5 text-sm font-medium bg-yellow-400 rounded-lg hover:bg-yellow-500 shadow-lg transition-colors"
                        >
                        Cancel
                        </button>
                        <button
                            type="submit"
                            className="w-full py-1.5 text-sm font-medium bg-[#1346DD] text-white rounded-lg hover:bg-blue-800 shadow-lg transition-colors"
                            disabled={isSubmitting}
                        >
                        {isSubmitting ? 'Processing...' : (formData.billId || formData.term ? 'Update Payment' : 'Add Payment')}
                        </button>
                    </div>
                </form>

                <div className='bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200'>
                    <div className='overflow-x-auto'>
                        <table className='min-w-full divide-y divide-gray-200'>
                            <thead className='bg-yellow-400/70'>
                                <tr>
                                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Term</th>
                                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Bill ID</th>
                                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Payment Date</th>
                                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Amount</th>
                                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Method</th>
                                <th className='px-4 py-2 text-center text-sm font-medium text-black tracking-wider'>Status</th>
                                </tr>
                            </thead>
                            <tbody className='bg-white divide-y divide-gray-200'>
                                {loading ? (
                                <tr>
                                    <td colSpan={6} className='px-6 py-4 text-center'>
                                    Loading...
                                    </td>
                                </tr>
                                ) : paginatedPayments.length > 0 ? (
                                paginatedPayments.map((payment) => (
                                    payment && (
                                    <tr key={payment.id} className='hover:bg-gray-50'>
                                        <td className='px-4 py-3 text-center whitespace-nowrap text-sm text-gray-900'>{payment.term || 'N/A'}</td>
                                        <td className='px-4 py-3 text-center whitespace-nowrap text-sm text-gray-900'>
                                            {payment.bill_id || 'Not Available'}
                                        </td>
                                        <td className='px-4 py-3 text-center whitespace-nowrap text-sm text-gray-900'>
                                            {payment.payed_date ? new Date(payment.payed_date).toLocaleDateString() : 'Not Available'}
                                        </td>
                                        <td className='px-4 py-3 text-center whitespace-nowrap text-sm text-gray-900'>
                                            {payment.fees !== null && payment.fees !== undefined ? `Rs. ${payment.fees}` : 'Not Available'}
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
                                    )
                                ))
                                ) : (
                                <tr>
                                    <td colSpan={6} className='px-6 py-4 text-center text-sm text-black'>
                                    No payments found
                                    </td>
                                </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
                      
                {payments.length > 0 && (
                <div className='hidden sm:flex-1 sm:flex sm:items-center sm:justify-between'>
                    <div>
                        <p className='text-sm text-gray-700'>
                        Showing <span className='font-medium'>{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                        <span className='font-medium'>
                            {Math.min(currentPage * itemsPerPage, payments.length)}
                        </span>{' '}
                        of <span className='font-medium'>{payments.length}</span> results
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
            </div>
        </div>
    )
}

export default AddPaymentModal;