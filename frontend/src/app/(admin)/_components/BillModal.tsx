'use client'

import React, { useRef } from 'react';
import Image from 'next/image';
import { logo } from '@/resource/logo';

interface BillModalProps {
    isOpen: boolean;
    onClose: () => void;
    billData: {
        studentName: string;
        studentId: string;
        amountPaid: number;
        term: string;
        className: string;
        cashier: string;
        paymentMethod: string;
        cmNo: string;
        isPartial: boolean;
        isArrears?: boolean;
        serviceCharge?: number;
        payedDate?: string | null;
    } | null;
}

// Utility to convert number to words
const numberToWords = (num: number): string => {
    if (num === 0) return 'Zero Only';
    const a = ['','One ','Two ','Three ','Four ','Five ','Six ','Seven ','Eight ','Nine ','Ten ','Eleven ','Twelve ','Thirteen ','Fourteen ','Fifteen ','Sixteen ','Seventeen ','Eighteen ','Nineteen '];
    const b = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
    const numStr = num.toString().replace(/[, ]/g,'');
    if (numStr != parseFloat(numStr).toString()) return 'Not a number';
    const n = ('000000000' + numStr).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return '';
    let str = '';
    str += (Number(n[1]) != 0) ? (a[Number(n[1])] || b[Number(n[1][0])] + ' ' + a[Number(n[1][1])]) + 'Crore ' : '';
    str += (Number(n[2]) != 0) ? (a[Number(n[2])] || b[Number(n[2][0])] + ' ' + a[Number(n[2][1])]) + 'Lakh ' : '';
    str += (Number(n[3]) != 0) ? (a[Number(n[3])] || b[Number(n[3][0])] + ' ' + a[Number(n[3][1])]) + 'Thousand ' : '';
    str += (Number(n[4]) != 0) ? (a[Number(n[4])] || b[Number(n[4][0])] + ' ' + a[Number(n[4][1])]) + 'Hundred ' : '';
    str += (Number(n[5]) != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[Number(n[5][0])] + ' ' + a[Number(n[5][1])]) + 'Only' : 'Only';
    return str.trim();
};

// Format date as DD / MM / YYYY
const formatBillDate = (dateStr?: string | null): string => {
    const d = dateStr ? new Date(dateStr) : new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd} / ${mm} / ${yyyy}`;
};

const BillModal: React.FC<BillModalProps> = ({ isOpen, onClose, billData }) => {
    const billRef = useRef<HTMLDivElement>(null);

    if (!isOpen || !billData) return null;

    const formattedDate = formatBillDate(billData.payedDate);
    const cmNoFormatted = billData.cmNo 
        ? String(billData.cmNo).replace(/\D/g, '').padStart(5, '0') 
        : '00001';

    const serviceCharge = billData.serviceCharge || 0;
    const amountPaid = billData.amountPaid || 0;
    let termFees = 0, stampDuty = 0, other = 0;
    if (billData.isArrears) {
        termFees = amountPaid;
        stampDuty = 0;
        other = 0;
    } else {
        termFees = amountPaid - serviceCharge;
        stampDuty = 25;
        other = serviceCharge - 25;
    }
    const formatRsCts = (amount: number) => {
        const parts = Number(amount).toFixed(2).split('.');
        return { rs: parts[0], cts: parts[1] };
    };
    const tf = formatRsCts(termFees);
    const sd = formatRsCts(stampDuty);
    const ot = formatRsCts(other);
    const tot = formatRsCts(amountPaid);

    // Bill HTML for print/download
    const getBillHTML = () => {
        // Get absolute URL so the logo resolves in the print popup window
        const rawLogoSrc = typeof logo === 'string' ? logo : (logo as { src: string }).src;
        const logoSrc = rawLogoSrc.startsWith('http') ? rawLogoSrc : `${window.location.origin}${rawLogoSrc}`;
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8"/>
    <title>Bill - CM No. ${cmNoFormatted}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            background: #fff; 
            display: flex; 
            justify-content: center; 
            align-items: center;
            min-height: 100vh;
        }
        @media print {
            @page { size: A5 landscape; margin: 0; }
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; width: 210mm; height: 148mm; display: block; }
        }
        .bill {
            width: 794px;
            min-height: 520px;
            background: #fff;
            padding: 28px 36px 20px 36px;
            font-family: 'Times New Roman', Times, serif;
            display: flex;
            flex-direction: column;
            gap: 0;
        }
        .header {
            display: flex;
            align-items: center;
            gap: 18px;
            border-bottom: 2px solid #1a1a6e;
            padding-bottom: 10px;
            margin-bottom: 18px;
        }
        .logo-block { text-align: center; min-width: 80px; }
        .logo-block img { width: 72px; height: 72px; object-fit: contain; }
        .logo-block .est { font-size: 10px; font-weight: bold; font-family: Arial, sans-serif; margin-top: 3px; }
        .school-name-block { 
            border-left: 3px solid #222; 
            padding-left: 14px;
            flex: 1;
        }
        .school-name {
            font-family: 'Monotype Corsiva', cursive, 'Times New Roman', serif;
            font-size: 34px;
            font-weight: bold;
            font-style: italic;
            color: #1a1a6e;
            line-height: 1.1;
            letter-spacing: 0.5px;
        }
        .school-name-block .address { font-size: 12px; color: #222; margin-top: 4px; font-family: Arial, sans-serif; }
        .date-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 16px;
            margin-bottom: 14px;
        }
        .date-row .date-label { font-style: italic; }
        .date-row .date-val { 
            border-bottom: 1.5px dotted #000; 
            display: inline-block; 
            padding: 0 12px; 
            min-width: 180px; 
            text-align: center;
        }
        .date-row .cm-no { font-weight: bold; font-size: 16px; }
        .received-label { font-style: italic; font-size: 15px; margin-bottom: 8px; }
        .student-row {
            display: flex;
            align-items: flex-end;
            gap: 8px;
            margin-bottom: 12px;
        }
        .dotted-line {
            border-bottom: 1.5px dotted #000;
            display: inline-block;
        }
        .student-name { flex: 1; text-align: center; padding: 0 8px; font-size: 15px; }
        .student-no-label { font-style: italic; font-size: 15px; white-space: nowrap; }
        .student-id { min-width: 160px; text-align: center; padding: 0 8px; font-size: 15px; }
        .rupees-row {
            display: flex;
            align-items: flex-end;
            gap: 6px;
            margin-bottom: 12px;
            font-size: 15px;
        }
        .rupees-label { font-style: italic; white-space: nowrap; }
        .rupees-val { flex: 1; text-align: center; padding: 0 8px; font-size: 15px; }
        .for-row {
            display: flex;
            align-items: flex-end;
            justify-content: space-between;
            margin-bottom: 12px;
            font-size: 15px;
        }
        .for-left { display: flex; align-items: flex-end; flex: 1; gap: 6px; }
        .for-label { font-style: italic; }
        .for-val { flex: 1; text-align: center; padding: 0 8px; font-size: 12px; }
        .cashier-right { display: flex; align-items: flex-end; gap: 6px; min-width: 260px; }
        .cashier-label { font-style: italic; }
        .cashier-val { flex: 1; text-align: center; padding: 0 8px; min-width: 130px; }
        .payment-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 15px;
            margin-bottom: 16px;
        }
        .payment-method { font-weight: bold; margin-left: 12px; }
        .vat-no { font-size: 15px; }
        .total-bar {
            background: #b8d9a0;
            padding: 12px 18px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 17px;
            font-weight: bold;
            margin-bottom: 10px;
        }
        .total-bar.partial { background: #fde68a; }
        .footer {
            text-align: center;
            font-style: italic;
            font-size: 13px;
            font-family: Arial, sans-serif;
            color: #444;
            margin-top: 6px;
        }
        .bottom-section {
            display: flex;
            gap: 20px;
            align-items: flex-start;
        }
        .bottom-left {
            flex: 1;
        }
        .breakdown-table {
            border-collapse: collapse;
            width: 220px;
            font-size: 13px;
            text-align: center;
            font-family: Arial, sans-serif;
        }
        .breakdown-table th, .breakdown-table td {
            border: 1px solid #000;
            padding: 4px;
        }
        .breakdown-table th {
            background-color: #e5e7eb;
            font-weight: normal;
        }
        .breakdown-table .total-row {
            background-color: #b8d9a0;
        }
        .breakdown-table .label-col {
            text-align: left;
        }
    </style>
</head>
<body>
<div class="bill">
    <div class="header">
        <div class="logo-block">
            <img src="${logoSrc}" alt="School Logo" />
            <div class="est">Established 1984</div>
        </div>
        <div class="school-name-block">
            <h1 class="school-name">Adventist International School</h1>
            <div class="address">103/A, St. Jude Mawatha, Mahahunupitiya, Negombo.</div>
            <div class="address">031-2237181/ 031-2233548/ 031-4873248/ 031-4929931-3</div>
        </div>
    </div>

    <div class="date-row">
        <div>
            <span class="date-label">Date : </span>
            <span class="dotted-line date-val">${formattedDate}</span>
        </div>
        <div class="cm-no">CM No. ${cmNoFormatted}</div>
    </div>

    <div class="received-label">Received with thanks from</div>

    <div class="student-row">
        <span class="dotted-line student-name">${billData.studentName}</span>
        <span class="student-no-label">student No.</span>
        <span class="dotted-line student-id">${billData.studentId}</span>
    </div>

    <div class="rupees-row">
        <span class="rupees-label">Rupees </span>
        <span class="dotted-line rupees-val">${numberToWords(billData.amountPaid)}</span>
    </div>

    <div class="for-row">
        <div class="for-left">
            <span class="for-label">for </span>
            <span class="dotted-line for-val">${billData.term}${billData.className ? ' of ' + billData.className : ''}</span>
        </div>
        <div class="cashier-right">
            <span class="cashier-label">Cashier </span>
            <span class="dotted-line cashier-val">${billData.cashier}</span>
        </div>
    </div>

    <div class="bottom-section">
        <div class="bottom-left">
            <div class="payment-row">
                <div>
                    <span>Cash / Cheque / Credit Card</span>
                    <span class="payment-method">${billData.paymentMethod.toUpperCase()}</span>
                </div>
                <div class="vat-no">VAT No: 409114725 – 7000</div>
            </div>

            <div class="total-bar${billData.isPartial ? ' partial' : ''}">
                <span>${billData.isPartial ? 'Partially Payed' : 'Fully Payed'}</span>
                <span>Rs. ${billData.amountPaid.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
        </div>
        
        <table class="breakdown-table">
            <thead>
                <tr>
                    <th class="label-col"></th>
                    <th>Rs.</th>
                    <th>Cts.</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="label-col">Term Fees</td>
                    <td>${tf.rs}</td>
                    <td>${tf.cts}</td>
                </tr>
                <tr>
                    <td class="label-col">Stamp Duty</td>
                    <td>${sd.rs}</td>
                    <td>${sd.cts}</td>
                </tr>
                <tr>
                    <td class="label-col">Other</td>
                    <td>${ot.rs}</td>
                    <td>${ot.cts}</td>
                </tr>
                <tr class="total-row">
                    <td class="label-col">Total</td>
                    <td>${tot.rs}</td>
                    <td>${tot.cts}</td>
                </tr>
            </tbody>
        </table>
    </div>

    <div class="footer">This is a system-generated document.</div>
</div>
</body>
</html>`;
    };

    const handlePrint = () => {
        const windowPrint = window.open('', '_blank', 'width=900,height=650');
        if (windowPrint) {
            windowPrint.document.write(getBillHTML());
            windowPrint.document.close();
            windowPrint.focus();
            setTimeout(() => {
                windowPrint.print();
                windowPrint.close();
            }, 600);
        }
    };

    const handleDownloadPDF = async () => {
        try {
            const { default: html2canvas } = await import('html2canvas');
            const { jsPDF } = await import('jspdf');
            const element = billRef.current;
            if (!element) return;

            const canvas = await html2canvas(element, {
                scale: 3,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
            });
            const imgData = canvas.toDataURL('image/png');

            // A5 landscape: 210mm x 148mm
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'mm',
                format: 'a5',
            });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Bill_CM${cmNoFormatted}.pdf`);
        } catch (err) {
            console.error('Error generating PDF:', err);
            alert('Failed to generate PDF. Please try printing instead.');
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex flex-col items-center justify-center z-[100] p-4 overflow-y-auto">
            {/* Action Buttons */}
            <div className="flex gap-3 mb-4">
                <button
                    onClick={handlePrint}
                    className="bg-blue-600 text-white px-5 py-2 rounded-lg shadow-md hover:bg-blue-700 font-semibold text-sm transition-colors"
                >
                    🖨️ Print
                </button>
                <button
                    onClick={handleDownloadPDF}
                    className="bg-green-600 text-white px-5 py-2 rounded-lg shadow-md hover:bg-green-700 font-semibold text-sm transition-colors"
                >
                    ⬇️ Download PDF
                </button>
                <button
                    onClick={onClose}
                    className="bg-gray-600 text-white px-5 py-2 rounded-lg shadow-md hover:bg-gray-700 font-semibold text-sm transition-colors"
                >
                    ✕ Close
                </button>
            </div>

            {/* Bill Preview */}
            <div className="bg-white shadow-2xl overflow-hidden border border-gray-200">
                <div
                    ref={billRef}
                    style={{
                        width: '794px',
                        minHeight: '520px',
                        background: '#fff',
                        padding: '28px 36px 20px 36px',
                        fontFamily: "'Times New Roman', Times, serif",
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 0,
                    }}
                >
                    {/* Header */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '18px',
                        borderBottom: '2px solid #1a1a6e',
                        paddingBottom: '10px',
                        marginBottom: '18px',
                    }}>
                        <div style={{ textAlign: 'center', minWidth: '80px' }}>
                            <Image
                                src={logo}
                                alt="School Logo"
                                width={72}
                                height={72}
                                style={{ objectFit: 'contain', width: '72px', height: '72px' }}
                                unoptimized
                            />
                            <div style={{ fontSize: '10px', fontWeight: 'bold', fontFamily: 'Arial, sans-serif', marginTop: '3px' }}>
                                Established 1984
                            </div>
                        </div>
                        <div style={{ borderLeft: '3px solid #222', paddingLeft: '14px', flex: 1 }}>
                            <h1 style={{ 
                                margin: 0, 
                                fontFamily: "'Monotype Corsiva', cursive, 'Times New Roman', serif", 
                                fontSize: '34px', 
                                fontWeight: 'bold', 
                                fontStyle: 'italic',
                                lineHeight: 1.1,
                                letterSpacing: '0.5px',
                            }}>
                                Adventist International School
                            </h1>
                            <div style={{ fontSize: '12px', color: '#222', marginTop: '4px', fontFamily: 'Arial, sans-serif' }}>
                                103/A, St. Jude Mawatha, Mahahunupitiya, Negombo.
                            </div>
                            <div style={{ fontSize: '12px', color: '#222', fontFamily: 'Arial, sans-serif' }}>
                                031-2237181/ 031-2233548/ 031-4873248/ 031-4929931-3
                            </div>
                        </div>
                    </div>

                    {/* Date & CM No. */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '16px', marginBottom: '14px' }}>
                        <div>
                            <span style={{ fontStyle: 'italic' }}>Date : </span>
                            <span style={{ borderBottom: '1.5px dotted #000', display: 'inline-block', padding: '0 12px', minWidth: '180px', textAlign: 'center' }}>
                                {formattedDate}
                            </span>
                        </div>
                        <div style={{ fontWeight: 'bold', fontSize: '16px' }}>
                            CM No. {cmNoFormatted}
                        </div>
                    </div>

                    {/* Received with thanks from */}
                    <div style={{ fontStyle: 'italic', fontSize: '15px', marginBottom: '8px' }}>
                        Received with thanks from
                    </div>

                    {/* Student Name & ID */}
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', marginBottom: '12px' }}>
                        <span style={{ flex: 1, borderBottom: '1.5px dotted #000', textAlign: 'center', padding: '0 8px', fontSize: '15px', display: 'inline-block' }}>
                            {billData.studentName}
                        </span>
                        <span style={{ fontStyle: 'italic', fontSize: '15px', whiteSpace: 'nowrap' }}>student No.</span>
                        <span style={{ minWidth: '160px', borderBottom: '1.5px dotted #000', textAlign: 'center', padding: '0 8px', fontSize: '15px', display: 'inline-block' }}>
                            {billData.studentId}
                        </span>
                    </div>

                    {/* Rupees in words */}
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', marginBottom: '12px', fontSize: '15px' }}>
                        <span style={{ fontStyle: 'italic', whiteSpace: 'nowrap' }}>Rupees </span>
                        <span style={{ flex: 1, borderBottom: '1.5px dotted #000', textAlign: 'center', padding: '0 8px', fontSize: '15px', display: 'inline-block' }}>
                            {numberToWords(billData.amountPaid)}
                        </span>
                    </div>

                    {/* For term / Cashier */}
                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '12px', fontSize: '15px' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1, gap: '6px' }}>
                            <span style={{ fontStyle: 'italic' }}>for </span>
                            <span style={{ flex: 1, borderBottom: '1.5px dotted #000', textAlign: 'center', padding: '0 8px', fontSize: '12px', display: 'inline-block' }}>
                                {billData.term}{billData.className ? ` of ${billData.className}` : ''}
                            </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', minWidth: '260px' }}>
                            <span style={{ fontStyle: 'italic' }}>Cashier </span>
                            <span style={{ flex: 1, borderBottom: '1.5px dotted #000', textAlign: 'center', padding: '0 8px', minWidth: '130px', display: 'inline-block' }}>
                                {billData.cashier}
                            </span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                        <div style={{ flex: 1 }}>
                            {/* Payment Method & VAT */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '15px', marginBottom: '16px' }}>
                                <div>
                                    <span>Cash / Cheque / Credit Card</span>
                                    <span style={{ fontWeight: 'bold', marginLeft: '12px' }}>{billData.paymentMethod.toUpperCase()}</span>
                                </div>
                                <div>VAT No: 409114725 – 7000</div>
                            </div>

                            {/* Total Bar */}
                            <div style={{
                                background: billData.isPartial ? '#fde68a' : '#b8d9a0',
                                padding: '12px 18px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                fontSize: '17px',
                                fontWeight: 'bold',
                                marginBottom: '10px',
                            }}>
                                <span>{billData.isPartial ? 'Partially Payed' : 'Fully Payed'}</span>
                                <span>Rs. {billData.amountPaid.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>
                        </div>

                        {/* Breakdown Table */}
                        {(() => {
                            const serviceCharge = billData.serviceCharge || 0;
                            const amountPaid = billData.amountPaid || 0;
                            let termFees = 0, stampDuty = 0, other = 0;
                            
                            if (billData.isArrears) {
                                termFees = amountPaid;
                                stampDuty = 0;
                                other = 0;
                            } else {
                                termFees = amountPaid - serviceCharge;
                                stampDuty = 25;
                                other = serviceCharge - 25;
                            }

                            const formatRsCts = (amount: number) => {
                                const parts = Number(amount).toFixed(2).split('.');
                                return { rs: parts[0], cts: parts[1] };
                            };

                            const tf = formatRsCts(termFees);
                            const sd = formatRsCts(stampDuty);
                            const ot = formatRsCts(other);
                            const tot = formatRsCts(amountPaid);

                            const cellStyle = { border: '1px solid #000', padding: '4px', textAlign: 'center' as const };
                            const thStyle = { ...cellStyle, backgroundColor: '#e5e7eb', fontWeight: 'normal' };
                            const leftCellStyle = { ...cellStyle, textAlign: 'left' as const };

                            return (
                                <table style={{ borderCollapse: 'collapse', width: '220px', fontSize: '13px', fontFamily: 'Arial, sans-serif' }}>
                                    <thead>
                                        <tr>
                                            <th style={{ ...thStyle, textAlign: 'left' }}></th>
                                            <th style={thStyle}>Rs.</th>
                                            <th style={thStyle}>Cts.</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td style={leftCellStyle}>Term Fees</td>
                                            <td style={cellStyle}>{tf.rs}</td>
                                            <td style={cellStyle}>{tf.cts}</td>
                                        </tr>
                                        <tr>
                                            <td style={leftCellStyle}>Stamp Duty</td>
                                            <td style={cellStyle}>{sd.rs}</td>
                                            <td style={cellStyle}>{sd.cts}</td>
                                        </tr>
                                        <tr>
                                            <td style={leftCellStyle}>Other</td>
                                            <td style={cellStyle}>{ot.rs}</td>
                                            <td style={cellStyle}>{ot.cts}</td>
                                        </tr>
                                        <tr style={{ backgroundColor: '#b8d9a0' }}>
                                            <td style={leftCellStyle}>Total</td>
                                            <td style={cellStyle}>{tot.rs}</td>
                                            <td style={cellStyle}>{tot.cts}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            );
                        })()}
                    </div>

                    {/* Footer */}
                    <div style={{ textAlign: 'center', fontStyle: 'italic', fontSize: '13px', fontFamily: 'Arial, sans-serif', color: '#444', marginTop: '6px' }}>
                        This is a system-generated document.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BillModal;
