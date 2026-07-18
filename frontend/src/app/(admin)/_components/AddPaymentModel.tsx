'use client'

import React, { useState, useEffect } from 'react'
import { PaymentForm, PayData, feesTStudent, Student } from '@/constants/types'
import { getPayment, getFees, searchStudents, getTermConfigs } from '@/service/adminRoutes'
import PaymentHistoryModal from './PaymentHistoryModal'

interface AddPaymentModalProps {
    isOpen: boolean
    isSubmitting: boolean
    onClose: () => void
    onSubmit: (e: React.FormEvent, discountedAmount: number, actualPayAmount: number, serviceCharge: number) => Promise<void>
    formData: PaymentForm
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
    isAddMode: boolean
    studentId: number | null
    lockedTerm?: string
    onPrintBill?: (tx: any, payment: any, studentData: any, serviceCharge?: number) => void
}

const AddPaymentModal: React.FC<AddPaymentModalProps> = ({
  isOpen,
  isSubmitting,
  onClose,
  onSubmit,
  formData,
  handleInputChange,
  isAddMode,
  studentId,
  lockedTerm,
  onPrintBill
}) => {
    const [payments, setPayments] = useState<feesTStudent[]>([]);
    const [studentData, setStudentData] = useState<PayData | null>(null);
    const [loading, setLoading] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [amount, setAmount] = useState<number>(0);
    const [serviceCharge, setServiceCharge] = useState<number>(0);
    const [discountedAmount, setDiscountedAmount] = useState<number>(0);
    const [terms, setTerms] = useState<string[]>(["1st Term", "2nd Term", "3rd Term"]);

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
            setLoading(true);
            // Reset stale data immediately so the button is correctly disabled
            // while the fresh data loads from the database
            setPayments([]);
            setStudentData(null);

            const response = await getPayment(id);
            if (response.data.success) {
                setStudentData(response.data.data);
                fetchTerms(response.data.data.class);
                
                const paymentList = response.data.data.feesTStudent || [];
                setPayments(paymentList);

                // Pre-fill form if there's a target payment
                let targetPayment = null;
                if (lockedTerm) {
                    targetPayment = paymentList.find((p: feesTStudent) => p.term === lockedTerm);
                } else {
                    targetPayment = paymentList.find((p: feesTStudent) => 
                        ['pending', 'not paid', 'not payed', 'partial paid', 'partial'].includes(p.status.toLowerCase())
                    );
                }

                if (targetPayment) {
                    // Update form data in parent through handleInputChange
                    // We simulate event objects to use the existing handler
                    const updates = [
                        { name: 'term', value: targetPayment.term || '' },
                        { name: 'method', value: targetPayment.method || '' },
                    ];
                    
                    if (['partial paid', 'partial'].includes(targetPayment.status.toLowerCase())) {
                        updates.push({ name: 'payment_type', value: 'arrears' });
                        updates.push({ name: 'discount', value: '0' });
                    }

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
            setLoading(false);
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
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-hidden relative flex flex-col">
                <div className="relative flex-1 overflow-hidden h-full">
                    <div 
                        className={`flex w-[200%] h-full transition-transform duration-500 ease-in-out`}
                        style={{ transform: isHistoryOpen ? 'translateX(-50%)' : 'translateX(0)' }}
                    >
                        {/* LEFT SIDE: FORM */}
                        <div className="w-1/2 p-6 overflow-y-auto h-full relative">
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
                                if (formData.payment_type === 'arrears') {
                                    const arrears = studentData?.arrears || 0;
                                    return `Arrears Due: Rs. ${Math.max(0, arrears).toFixed(2)}`;
                                }
                                const selectedTermPayment = payments.find(p => p.term === formData.term);
                                const isTermInDatabase = !!selectedTermPayment;
                                const arrears = studentData?.arrears || 0;

                                // If the term exists in DB with a partial payment,
                                // the real remaining balance is already captured in student.arrears.
                                // Do NOT add discountedAmount again — that would double-count.
                                let totalDue: number;
                                if (isTermInDatabase) {
                                    // Term exists: only the arrears (remaining balance) is owed
                                    totalDue = Math.max(0, arrears);
                                } else {
                                    // New term: fee + any prior arrears
                                    const currentTermFee = typeof discountedAmount === 'number' ? discountedAmount : 0;
                                    totalDue = Math.max(0, currentTermFee + arrears);
                                }
                                return `Total Due: Rs. ${totalDue.toFixed(2)}`;
                            })()}
                        </div>
                        {payments.find(p => p.term === formData.term)?.status?.toLowerCase() === 'paid' && (
                            <div className='text-sm font-bold mt-2 text-green-600 bg-green-100 p-2 rounded'>
                                This term is already fully paid.
                            </div>
                        )}
                    </div>
                </div>

                <form onSubmit={(e) => {
                    // Determine the actual amount that will be collected:
                    // - partial/arrears: the user-entered amount
                    // - full payment on existing (partial-paid) term: only the remaining arrears
                    // - full payment on new term: the full discountedAmount
                    const selectedTermPayment = payments.find(p => p.term === formData.term);
                    const isTermInDatabase = !!selectedTermPayment;
                    let actualPayAmount: number;
                    if (formData.payment_type === 'partial' || formData.payment_type === 'arrears') {
                        actualPayAmount = Number(formData.amount_paid) || 0;
                    } else if (isTermInDatabase) {
                        // Settling remaining balance of a partially-paid term
                        actualPayAmount = Math.max(0, studentData?.arrears || 0);
                    } else {
                        // Brand-new term full payment
                        actualPayAmount = discountedAmount;
                    }
                    onSubmit(e, discountedAmount, actualPayAmount, serviceCharge);
                }}>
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
                                    className={`w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none ${lockedTerm ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                                    aria-label='term'
                                    required
                                    disabled={!!lockedTerm}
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

                            {formData.payment_type !== 'arrears' && (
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
                            )}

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
                                            checked={formData.payment_type !== 'partial' && formData.payment_type !== 'arrears'} 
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
                                    {studentData?.arrears && studentData.arrears > 0 ? (
                                        <label className="flex items-center text-sm">
                                            <input 
                                                type="radio" 
                                                name="payment_type" 
                                                value="arrears" 
                                                checked={formData.payment_type === 'arrears'} 
                                                onChange={(e) => {
                                                    handleInputChange(e);
                                                    if (studentData?.arrears) {
                                                        handleInputChange({
                                                            target: { name: 'amount_paid', value: studentData.arrears.toString(), type: 'number' }
                                                        } as any);
                                                    }
                                                }}
                                                className="mr-2 text-blue-600"
                                            />
                                            Arrears Only
                                        </label>
                                    ) : null}
                                </div>
                            </div>

                            {(formData.payment_type === 'partial' || formData.payment_type === 'arrears') && (
                                <div>
                                    <label className="block text-sm font-medium">
                                    Amount Paying Now*
                                    </label>
                                    <p className="text-xs text-gray-500">Enter {formData.payment_type === 'arrears' ? 'arrears ' : 'partial '}amount</p>
                                    <input
                                    type="number"
                                    name="amount_paid"
                                    min={1}
                                    max={(() => {
                                        if (formData.payment_type === 'arrears' && studentData?.arrears) {
                                            return studentData.arrears;
                                        }
                                        if (formData.payment_type === 'partial') {
                                            const due = typeof discountedAmount === 'number' ? discountedAmount : 0;
                                            const arrears = studentData?.arrears || 0;
                                            const total = due + arrears;
                                            return total > 0 ? total : undefined;
                                        }
                                        return undefined;
                                    })()}
                                    value={formData.amount_paid || ''}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none"
                                    placeholder="Amount"
                                    required={formData.payment_type === 'partial' || formData.payment_type === 'arrears'}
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
                            className={`w-full py-1.5 text-sm font-medium text-white rounded-lg shadow-lg transition-colors ${
                                (loading ||
                                 isSubmitting || 
                                 payments.find(p => p.term === formData.term)?.status?.toLowerCase() === 'paid' ||
                                 Number(payments.find(p => p.term === formData.term)?.discount) === 100)
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-[#1346DD] hover:bg-blue-800'
                            }`}
                            disabled={
                                loading ||
                                isSubmitting || 
                                payments.find(p => p.term === formData.term)?.status?.toLowerCase() === 'paid' ||
                                Number(payments.find(p => p.term === formData.term)?.discount) === 100
                            }
                        >
                        {isSubmitting ? 'Processing...' : (formData.billId || formData.term ? 'Update Payment' : 'Add Payment')}
                        </button>
                    </div>

                    <div className="mt-4">
                        <button
                            type="button"
                            onClick={() => setIsHistoryOpen(true)}
                            className="w-full py-2 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors border border-gray-300 shadow-sm flex items-center justify-center gap-2"
                        >
                            <span>View Payment History</span>
                        </button>
                    </div>
                </form>
                        </div>
                        
                        {/* RIGHT SIDE: HISTORY */}
                        <div className="w-1/2 p-6 overflow-y-auto h-full bg-gray-50 border-l relative">
                            <PaymentHistoryModal 
                                payments={payments}
                                studentData={studentData}
                                onClose={() => setIsHistoryOpen(false)}
                                onPrintBill={onPrintBill ? (tx, payment) => onPrintBill(tx, payment, studentData, serviceCharge) : undefined}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AddPaymentModal;