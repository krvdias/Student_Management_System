'use client'

import { ClassData, MarkData, SubjectData } from "@/constants/types";
import { getClasses, getSubjects, getTermConfigs } from "@/service/adminRoutes";
import React, { useState, useEffect } from "react";

interface AddMarkModalProps {
    isOpen: boolean;
    isSubmitting: boolean;
    onClose: () => void;
    onSubmit: (e: React.FormEvent) => Promise<void>;
    formData: MarkData
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    isAddMode: boolean;
    className?: string;
}

const AddMarkModal: React.FC<AddMarkModalProps> = ({
    isOpen,
    isSubmitting,
    onClose,
    onSubmit,
    formData,
    handleInputChange,
    isAddMode,
    className
}) => {
    const [subjects, setSubjects] = useState<SubjectData[]>([]);
    const [terms, setTerms] = useState<string[]>([]);
    const [classes, setClasses] = useState<ClassData[]>([]);
    
    const fetchSubjects = async () => {
        try {
            const response = await getSubjects();
            if (response.data.success) {
            setSubjects(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching subjects:', error);
        }
    };

    const fetchClasses = async () => {
        try {
            const response = await getClasses();
            if (response.data.success) {
                setClasses(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching classes:', error);
        }
    };

    // Fetch terms based on the selected class (or the passed-in className prop)
    const fetchTerms = async (selectedClassId?: number | null) => {
        try {
            const response = await getTermConfigs({ searchTerm: "" });
            if (response.data.success) {
                let termCount = 3;

                if (selectedClassId) {
                    // Use selected class ID to find term config
                    const config = response.data.data.find((c: any) => c.class_id === Number(selectedClassId));
                    if (config) termCount = config.terms_count;
                } else if (className) {
                    // Fallback: use the className prop passed in (for edit mode)
                    const config = response.data.data.find((c: any) => c.classTermConfig?.name === className);
                    if (config) termCount = config.terms_count;
                }

                const termOptions: string[] = [];
                for (let i = 1; i <= termCount; i++) {
                    const termString = i === 1 ? "1st Term" : i === 2 ? "2nd Term" : "3rd Term";
                    termOptions.push(termString);
                }
                setTerms(termOptions);
                
                // Clear the term selection if it exceeds the new term count
                if (formData.term && parseInt(formData.term.charAt(0)) > termCount) {
                    handleInputChange({ target: { name: 'term', value: '', type: 'text' } } as any);
                }
            }
        } catch (error) {
            console.error('Error fetching terms:', error);
            setTerms(["1st Term", "2nd Term", "3rd Term"]);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchSubjects();
            fetchClasses();
            fetchTerms(formData.classes ?? undefined);
        }
    }, [isOpen]);

    // When the class dropdown changes, re-fetch terms
    useEffect(() => {
        if (isOpen && formData.classes) {
            fetchTerms(formData.classes);
        }
    }, [formData.classes]);

    if (!isOpen) return null;

    const title = isAddMode ? "Add Mark" : "Edit Mark";
    const buttonText = isAddMode ? "Add Mark" : "Update Mark";

    return (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-3xl shadow-lg w-full max-w-sm max-h-[100vh] overflow-y-auto">
                <div className='flex justify-between items-center mb-2'>
                    <h2 className='text-2xl font-semibold'>{title}</h2>
                    <button 
                        className='text-black hover:text-gray-700 text-3xl font-light focus:outline-none'
                        onClick={onClose}
                    >
                     &times;
                    </button>
                </div>

                <form onSubmit={onSubmit}>
                    <div className="space-y-1/2">
                        <div>
                            <label className="block text-md font-medium">
                            Student Reg No*
                            </label>
                            <p className="text-xs text-gray-500">Add register number </p>
                            <input
                            type="text"
                            name="registerNo"
                            value={formData.registerNo || ''}
                            onChange={handleInputChange}
                            className="w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none"
                            placeholder="Register No"
                            required
                            />
                        </div>

                        {/* Class dropdown - NEW */}
                        <div>
                            <label className="block text-md font-medium">
                            Class*
                            </label>
                            <p className="text-xs text-gray-500">Select the student&apos;s class for this mark</p>
                            <select
                            name="classes"
                            value={formData.classes || ''}
                            onChange={handleInputChange}
                            className="w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none"
                            aria-label='classes'
                            required
                            >
                            <option value="">Select Class</option>
                            {classes.map((cls) => (
                                <option key={cls.id} value={cls.id}>{cls.name}</option>
                            ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-md font-medium">
                            Year*
                            </label>
                            <p className="text-xs text-gray-500">Add year </p>
                            <input
                            type="text"
                            name="year"
                            value={formData.year || ''}
                            onChange={handleInputChange}
                            className="w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none"
                            placeholder="e.g. 2025"
                            required
                            />
                        </div>

                        <div>
                            <label className="block text-md font-medium">
                            Term*
                            </label>
                            <p className="text-xs text-gray-500">Add term</p>
                            <select
                            name="term"
                            value={formData.term}
                            onChange={handleInputChange}
                            className="w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none"
                            aria-label='term'
                            required
                            >
                            <option value="">Select</option>
                            {terms.map((termOption) => (
                                <option key={termOption} value={termOption}>{termOption}</option>
                            ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-md font-medium">
                            Subject*
                            </label>
                            <p className="text-xs text-gray-500">Add subject</p>
                            <select
                            name="subject"
                            value={formData.subject || ''}
                            onChange={handleInputChange}
                            className="w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none"
                            aria-label='Subject'
                            required
                            >
                            <option value="">Select Subject</option>
                            {subjects.map((sub) => (
                                <option key={sub.id} value={sub.id}>
                                    {sub.name}
                                </option>
                            ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-md font-medium">
                            Marks*
                            </label>
                            <p className="text-xs text-gray-500">Add Marks</p>
                            <input
                            type="number"
                            name="marks"
                            min="0"
                            max="100"
                            value={formData.marks || ''}
                            onChange={handleInputChange}
                            className="w-full px-3 py-1 text-sm border-3 border-yellow-400 rounded-lg focus:ring-0 focus:border-yellow-500 focus:outline-none"
                            placeholder="Marks"
                            required
                            />
                        </div>
                    </div>

                    <div className="flex mt-3 gap-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full py-1.5 bg-yellow-400 rounded-xl hover:bg-yellow-500 shadow-lg"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="w-full py-1.5 bg-[#1346DD] text-white rounded-xl hover:bg-blue-800 shadow-lg"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Processing...' : buttonText}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default AddMarkModal;