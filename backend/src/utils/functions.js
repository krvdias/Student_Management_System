
export function formatMobileNumber(mobile) {
    if (!mobile) return null;
    
    // Remove all non-digit characters
    const digitsOnly = mobile.replace(/\D+/g, '');
    
    // Handle empty string after cleanup
    if (!digitsOnly) return null;
    
    // Check if number starts with country code (94)
    if (digitsOnly.startsWith('94')) {
        // If it's exactly 11 digits (94 + 9 digits), return as is
        if (digitsOnly.length === 11) {
            return digitsOnly;
        }
        // If longer than 11 digits, truncate or handle as needed
        return digitsOnly.length > 11 ? digitsOnly.substring(0, 11) : digitsOnly;
    }
    
    // Handle numbers starting with 0 (local format)
    if (digitsOnly.startsWith('0') && digitsOnly.length === 10) {
        return '94' + digitsOnly.substring(1);
    }
    
    // Handle 9-digit numbers (without 0 or country code)
    if (digitsOnly.length === 9) {
        return '94' + digitsOnly;
    }
    
    // For any other format, return as digits only (or handle error)
    return digitsOnly.length > 11 ? digitsOnly.substring(0, 11) : digitsOnly;
};

export function GPACalculator(mark, subjectCount, gpa) {
    if (!mark) return null;
    // Convert mark to float
    const numericMark = parseFloat(mark);
    const subjects = parseFloat(subjectCount);
    const existingGPA = parseFloat(gpa);
    
    // Determine the grade and its value
    let gradeValue = 0;
    
    if (numericMark >= 80 && numericMark <= 100) {
        gradeValue = 4; // A
    } else if (numericMark >= 65 && numericMark < 80) {
        gradeValue = 3; // B
    } else if (numericMark >= 50 && numericMark < 65) {
        gradeValue = 2; // C
    } else if (numericMark >= 35 && numericMark < 50) {
        gradeValue = 1; // D
    } else if (numericMark >= 29 && numericMark < 35) {
        gradeValue = 0; // E
    } else if (numericMark >= 0 && numericMark < 29) {
        gradeValue = 0; // U
    }
    
    // If grade value is 0, ignore this mark (return existing GPA)
    if (gradeValue === 0) {
        return gpa;
    }
    
    // Calculate new GPA
    const calculatedGPA = gradeValue / subjects;
    const newGPA = existingGPA + calculatedGPA;
    
    return newGPA;
};

export function gradeGenerator(mark) {
    if (!mark) return null;

    // Convert mark to float
    const numericMark = parseFloat(mark);

    let grade = '';
    if (numericMark >= 80 && numericMark <= 100) {
        grade = 'A'; 
    } else if (numericMark >= 65 && numericMark < 80) {
        grade = 'B';
    } else if (numericMark >= 50 && numericMark < 65) {
        grade = 'C'; 
    } else if (numericMark >= 35 && numericMark < 50) {
        grade = 'D';
    } else if (numericMark >= 29 && numericMark < 35) {
        grade = 'E';
    } else if (numericMark >= 0 && numericMark < 29) {
        grade = 'U';
    }

    return grade;
};

export function GPACalculatorUpdate(mark, oldMark, subjectCount, gpa) {
    // Convert mark to float
    const numericMark = parseFloat(mark);
    const numericOldMark = parseFloat(oldMark);
    const subjects = parseFloat(subjectCount);
    const existingGPA = parseFloat(gpa);

    let oldGradeValue = 0;
    if (numericOldMark >= 80 && numericOldMark <= 100) {
        oldGradeValue = 4; // A
    } else if (numericOldMark >= 65 && numericOldMark < 80) {
        oldGradeValue = 3; // B
    } else if (numericOldMark >= 50 && numericOldMark < 65) {
        oldGradeValue = 2; // C
    } else if (numericOldMark >= 35 && numericOldMark < 50) {
        oldGradeValue = 1; // D
    } else if (numericOldMark >= 29 && numericOldMark < 35) {
        oldGradeValue = 0; // E
    } else if (numericOldMark >= 0 && numericOldMark < 29) {
        oldGradeValue = 0; // U
    }

    if (oldGradeValue !== 0) {
        const oldGPA = oldGradeValue / subjectCount;
        const changedGPA = existingGPA - oldGPA; 

        // Determine the grade and its value
        let gradeValue = 0;
        
        if (numericMark >= 80 && numericMark <= 100) {
            gradeValue = 4; // A
        } else if (numericMark >= 65 && numericMark < 80) {
            gradeValue = 3; // B
        } else if (numericMark >= 50 && numericMark < 65) {
            gradeValue = 2; // C
        } else if (numericMark >= 35 && numericMark < 50) {
            gradeValue = 1; // D
        } else if (numericMark >= 29 && numericMark < 35) {
            gradeValue = 0; // E
        } else if (numericMark >= 0 && numericMark < 29) {
            gradeValue = 0; // U
        }
        
        // If grade value is 0, ignore this mark (return existing GPA)
        if (gradeValue === 0) {
            return changedGPA;
        }
        
        // Calculate new GPA
        const calculatedGPA = gradeValue / subjects;
        const newGPA = changedGPA + calculatedGPA;
        
        return newGPA;
    }
};

export function avarageCalculator(mark, subjectCount, avarage) {
    if(!mark) return null;

    const numericMark = parseFloat(mark);
    const subjects = parseFloat(subjectCount);
    const existingAvarage = parseFloat(avarage);

    if (numericMark === 0) {
        return avarage;
    }

    const calculatedAvarage = numericMark / subjects;
    const newAvarage = existingAvarage + calculatedAvarage;

    return newAvarage;
};

export function avarageCalculatUpdate(mark, oldMark, subjectCount, avarage) {

    const numericMark = parseFloat(mark);
    const numaricOldMark = parseFloat(oldMark);
    const subjects = parseFloat(subjectCount);
    const existingAvarage = parseFloat(avarage);

    if (numaricOldMark !== 0) {
        const oldAvarage = numaricOldMark / subjects;
        const changeAvarage = existingAvarage - oldAvarage;

        if (numericMark === 0) {
            return changeAvarage;
        }

        const calculatedAvarage = numericMark / subjects;
        const newAvarage = changeAvarage + calculatedAvarage;

        return newAvarage;
    }
};

export function calculateFees(amount, discount, discountType, serviceCharge) {
    const numaricAmount = parseFloat(amount) || 0;
    const numaricServiceCharge = parseFloat(serviceCharge) || 0;

    // if there is no discount return sum of amount and service charge
    if (!discount) {
        return numaricAmount + numaricServiceCharge;
    }

    const numaricDiscount = parseInt(discount);
    let finalAmount = 0;

    if (discountType === 'without_service_charge') {
        const discountAmount = (numaricAmount * numaricDiscount) / 100;
        finalAmount = (numaricAmount - discountAmount) + numaricServiceCharge;
    } else {
        const totalAmount = numaricAmount + numaricServiceCharge;
        const discountAmount = (totalAmount * numaricDiscount) / 100;
        finalAmount = totalAmount - discountAmount;
    }

    return finalAmount;
}

export function checkCurrentTerm(termConfig = null) {
    const today = new Date();
    const month = today.toLocaleString('default', { month: 'long' }); // e.g., "September"
    const monthIndex = today.getMonth() + 1;
    const year = today.getFullYear();
    
    if (termConfig) {
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        
        const isMonthInRange = (currentMonth, startMonth, endMonth) => {
            if (!startMonth || !endMonth) return false;
            const startIdx = monthNames.indexOf(startMonth);
            const endIdx = monthNames.indexOf(endMonth);
            const currentIdx = monthNames.indexOf(currentMonth);
            if (startIdx === -1 || endIdx === -1) return false;
            
            if (startIdx <= endIdx) {
                return currentIdx >= startIdx && currentIdx <= endIdx;
            } else {
                // e.g., September to April
                return currentIdx >= startIdx || currentIdx <= endIdx;
            }
        };

        if (isMonthInRange(month, termConfig.term_1_start, termConfig.term_1_end)) {
            return { term: "1st Term", year: year };
        } else if (isMonthInRange(month, termConfig.term_2_start, termConfig.term_2_end)) {
            return { term: "2nd Term", year: year };
        } else if (termConfig.terms_count === 3 && isMonthInRange(month, termConfig.term_3_start, termConfig.term_3_end)) {
            return { term: "3rd Term", year: year };
        }
    }

    // Default fallback
    if (monthIndex >= 9 && monthIndex <= 12) {
        return { term: "1st Term", year: year };
    } else if (monthIndex >= 1 && monthIndex <= 4) {
        return { term: "2nd Term", year: year };
    } else if (monthIndex >= 5 && monthIndex <= 8) {
        return { term: "3rd Term", year: year };
    } else {
        return { term: "Unknown Term", year: year };
    }
}

export function getAcademicYear() {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth(); // 0-indexed: 0=Jan, 7=Aug

    // Academic year starts in August (month 7)
    // If current month is August (7) or later (Sept-Dec), the academic year is the current calendar year.
    if (currentMonth >= 9) {
        return currentYear; // e.g., Aug 2025 -> Academic Year 2025
    } else {
        // If current month is Jan-July, the marks belong to the previous academic year.
        return currentYear - 1; // e.g., Jan 2025 -> Academic Year 2024 (for 2024-2025)
    }
}