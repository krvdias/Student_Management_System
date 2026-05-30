/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import React, { useState } from 'react';
import Image from 'next/image';
import { logo } from '@/resource/logo';
import { main } from '@/resource/image';

import { requestPasswordReset, verifyOtp, resetPassword } from '@/service/adminRoutes'; 
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';


export default function ForgetPassword() {
  const router = useRouter();

  // State to manage the steps of the form: 1, 2, or 3
  const [step, setStep] = useState(1); 
  
  // State to hold all form data
  const [formData, setFormData] = useState({
    email: '', // Used in all steps
    otp: '',   // Used in step 2
    newPassword: '', // Used in step 3
    confirmPassword: '', // Used in step 3
  });
  
  const [isSubmit, setIsSubmit] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: { target: { name: any; value: any; }; }) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError(null);
  };

  /**
   * --- Step 1: Request Password Reset (Send Email) ---
   */
  const handleRequestReset = async (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    setIsSubmit(true);

    if (!formData.email) {
        toast.error('Please enter your email.');
        setIsSubmit(false);
        return;
    }

    try {
      // Assuming 'requestPasswordReset' calls your backend's forgetpassword function
      const response = await requestPasswordReset({ email: formData.email });

      if (response.data && response.data.message) {
        toast.success(response.data.message);
        setStep(2); // Move to OTP verification
      } else {
        // Handle generic backend error
        toast.error('Failed to send recovery code. Please try again.');
      }
    } catch (error) {
      console.error('Request password reset error:', error);
      // Handle network or specific error messages from the backend
      const errorMessage = 'An error occurred during request.';
      toast.error(errorMessage);
    } finally {
      setIsSubmit(false);
    }
  };

  /**
   * --- Step 2: Verify OTP ---
   */
  const handleVerifyOtp = async (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    setIsSubmit(true);

    if (formData.otp.length !== 6) {
        toast.error('Please enter the 6-digit secret code.');
        setIsSubmit(false);
        return;
    }

    try {
      // Assuming 'verifyOtp' calls a backend function to check email + otp
      const response = await verifyOtp({ email: formData.email, secretCode: formData.otp });
      
      if (response.data && response.data.success) {
        toast.success('Code verified. Set your new password.');
        setStep(3); // Move to password reset
      } else {
        toast.error('Invalid or expired secret code. Please try again.');
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      const errorMessage = 'Verification failed.';
      toast.error(errorMessage);
    } finally {
      setIsSubmit(false);
    }
  };

  /**
   * --- Step 3: Set New Password ---
   */
  const handleResetPassword = async (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    setIsSubmit(true);

    if (formData.newPassword.length < 8) {
        toast.error('Password must be at least 8 characters long.');
        setError('Password must be at least 8 characters long.');
        setIsSubmit(false);
        return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('Passwords do not match.');
      setError('Passwords do not match.');
      setIsSubmit(false);
      return;
    }

    try {
      // Assuming 'resetPassword' calls a backend function to update the password
      const response = await resetPassword({ 
        email: formData.email, 
        newPassword: formData.newPassword 
      });

      if (response.data && response.data.success) {
        toast.success('Password successfully changed. You can now log in.');
        router.push('/'); // Relocate to the login page (root path)
      } else {
        toast.error('Failed to update password. Please try the process again.');
      }
    } catch (error) {
      console.error('Password reset error:', error);
      const errorMessage = 'Password reset failed.';
      toast.error(errorMessage);
    } finally {
      setIsSubmit(false);
    }
  };

  /**
   * --- Render Components for Each Step ---
   */

  // --- STEP 1: Email Request ---
  const Step1EmailRequest = (
    <form className="space-y-6" onSubmit={handleRequestReset}>
      <div>
        <label htmlFor="email" className="block text-sm font-bold text-gray-700 mb-1">
          Email:
        </label>
        <input
          type="email" // Changed to type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleInputChange}
          className="block w-full px-4 py-1 border-b-2 border-black focus:ring-0 focus:border-b-blue-500 focus:outline-none"
          required
        />
      </div>
      <button
        type="submit"
        className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        disabled={isSubmit}
      >
        {isSubmit ? 'Sending Code...' : 'Request Code'}
      </button>
    </form>
  );

  // --- STEP 2: OTP Verification ---
  const Step2OtpVerification = (
    <form className="space-y-6" onSubmit={handleVerifyOtp}>
      <p className="text-sm text-gray-500 text-center">
        A 6-digit code has been sent to **{formData.email}**.
      </p>
      <div>
        <label htmlFor="otp" className="block text-sm font-bold text-gray-700 mb-1">
          Secret Code:
        </label>
        <input
          type="text"
          id="otp"
          name="otp"
          maxLength={6} // Enforce 6 digits
          value={formData.otp}
          onChange={handleInputChange}
          className="block w-full px-4 py-1 border-b-2 border-black text-center text-2xl tracking-widest focus:ring-0 focus:border-b-blue-500 focus:outline-none"
          required
        />
      </div>
      <button
        type="submit"
        className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        disabled={isSubmit}
      >
        {isSubmit ? 'Verifying...' : 'Verify Code'}
      </button>
      <button
        type="button"
        onClick={() => setStep(1)} // Allow user to go back
        className="w-full text-sm text-blue-600 hover:text-blue-800 mt-2"
      >
        Change Email
      </button>
    </form>
  );

  // --- STEP 3: New Password Reset ---
  const Step3NewPassword = (
    <form className="space-y-6" onSubmit={handleResetPassword}>
      {error && (
        <div className="text-red-500 text-sm text-center font-medium bg-red-50 py-2 rounded-lg border border-red-200">
          {error}
        </div>
      )}
      <div>
        <label htmlFor="newPassword" className="block text-sm font-bold text-gray-700 mb-1">
          New Password:
        </label>
        <input
          type="password"
          id="newPassword"
          name="newPassword"
          value={formData.newPassword}
          onChange={handleInputChange}
          className="block w-full px-4 py-1 border-b-2 border-black focus:ring-0 focus:border-b-blue-500 focus:outline-none"
          required
        />
      </div>
      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-bold text-gray-700 mb-1">
          Confirm Password:
        </label>
        <input
          type="password"
          id="confirmPassword"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleInputChange}
          className="block w-full px-4 py-1 border-b-2 border-black focus:ring-0 focus:border-b-blue-500 focus:outline-none"
          required
        />
      </div>
      <button
        type="submit"
        className="w-full py-2 px-4 bg-green-600 hover:bg-green-700 text-white font-medium rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
        disabled={isSubmit}
      >
        {isSubmit ? 'Resetting...' : 'Change Password'}
      </button>
    </form>
  );


  // --- Main Render ---
  return (
    <div className="min-h-screen flex items-center justify-center relative">
      {/* Background Image with overlay */}
      <div className="absolute inset-0 z-0">
        <Image
          src={main}
          alt="School Background"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/30"></div>
      </div>

      {/* Forget Password Form Container */}
      <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-md z-10 mx-4">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <Image
            src={logo}
            alt="School logo"
            width={90}
            height={90}
            className="object-contain"
          />
        </div>

        {/* Title and Step Indicator */}
        <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center">Change Password</h1>
        <p className="text-md text-gray-500 mb-6 text-center">
            Step {step} of 3
        </p>

        {/* Dynamic Form Content (Slider Logic) */}
        <div className="overflow-hidden">
            <div 
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${(step - 1) * 100}%)` }}
            >
                {/* Step 1 */}
                <div className="w-full flex-shrink-0">
                    {Step1EmailRequest}
                </div>
                
                {/* Step 2 */}
                <div className="w-full flex-shrink-0">
                    {Step2OtpVerification}
                </div>

                {/* Step 3 */}
                <div className="w-full flex-shrink-0">
                    {Step3NewPassword}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}