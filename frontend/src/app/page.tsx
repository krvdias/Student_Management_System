/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { logo } from '@/resource/logo';
import { main } from '@/resource/image';
import { adminLogin } from '@/service/adminRoutes';
import { setAuthToken, setRefreshToken, setUserName, setUserId, setUserRole, setUserPermissions } from '@/utils/auth';
import { useRouter } from 'next/navigation';

export default function Login() {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmit, setIsSubmit] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const router = useRouter();

  const handleInputChange = (e: { target: { name: any; value: any; type: any; checked: any; }; }) => {
    const { name, value, type, checked } = e.target;
    // Clear error when user starts typing
    if (errorMessage) setErrorMessage('');
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    setIsSubmit(true);
    setErrorMessage('');
    try {
      const response = await adminLogin(formData);

      if (response.data && response.data.accessToken) {
        setUserId(response.data.id);
        setUserName(response.data.username);
        setAuthToken(response.data.accessToken);
        setRefreshToken(response.data.refreshToken);
        setUserRole(response.data.role || 'admin');
        setUserPermissions(response.data.permissions || {});
        router.push('/Home');
      } else {
        setErrorMessage('Invalid credentials. Please try again.');
        setIsSubmit(false);
      }
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        'Something went wrong. Please try again.';
      setErrorMessage(msg);
      setIsSubmit(false);
    }
  };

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

      {/* Login Form Container */}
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

        {/* Login Title */}
        <h1 className="text-6xl font-bold text-gray-800 mb-6 text-center">Login</h1>

        {/* Inline Error Message */}
        {errorMessage && (
          <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-300 text-red-700 text-sm font-medium rounded-lg px-4 py-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {errorMessage}
          </div>
        )}

        {/* Login Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Username Field */}
          <div>
            <label htmlFor="username" className="block text-sm font-bold text-gray-700 mb-1">
              User Name:
            </label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              className="block w-full px-4 py-1 border-b-2 border-black focus:ring-0 focus:border-b-blue-500 focus:outline-none"
              required
            />
          </div>

          {/* Password Field */}
          <div>
            <label htmlFor="password" className="block text-sm font-bold text-gray-700 mb-1">
              Password:
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="block w-full px-4 py-1 border-b-2 border-black focus:ring-0 focus:border-b-blue-500 focus:outline-none"
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5 text-gray-400" />
                ) : (
                  <Eye className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="rememberMe"
                name="rememberMe"
                type="checkbox"
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-700">
                Remember Me
              </label>
            </div>
            <Link 
              href="/ForgetPassword" 
              className="text-sm text-blue-600 hover:text-blue-500"
            >
              Forgot Password
            </Link>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            disabled={isSubmit}
          >
            {isSubmit ? 'Signing in...' : 'Sign In'}
          </button>

          {/* Sign Up Link */}
          <div className="text-center pt-2">
            <p className="text-xs text-gray-600">
              Don&apos;t you have an account{' '}
              <Link 
                href="/Register" 
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Sign Up
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}