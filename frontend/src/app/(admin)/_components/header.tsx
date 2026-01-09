'use client'

import React, { useState, useEffect} from "react";
import { logo, Bell, User } from "@/resource/icons/index";
import Image from "next/image";
import { adminLogout, getNotifications, markAllAsReadService } from "@/service/adminRoutes";
import { getUserId, setAuthToken, setRefreshToken, setUserId, setUserName } from "@/utils/auth";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { LogoutData, Notification } from "@/constants/types";

function Header() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false); 
  const [notifications, setNotifications] = useState<Notification[]>([]); 
  const [unreadCount, setUnreadCount] = useState(0);
  const router = useRouter();

  const handleLogout = async () => {
    const id = getUserId(); // Assuming user ID is stored in localStorage
    if (!id) {
      toast.error('User ID not found. Please log in again.');
      return;
    }

    try {
      const logoutData: LogoutData = { id };

      const response = await adminLogout(logoutData);
      if (response.data.success) {
        // Clear tokens and redirect to login
        setAuthToken('');
        setRefreshToken('');
        setUserId('');
        setUserName('');
        router.push('/');
        toast.success('Successfully logged out');
      }
    } catch (error) {
      console.error('Logout failed:', error);
      toast.error('Logout failed. Please try again.');
    }
    
    setDropdownOpen(false);
  }

  // Function to fetch notifications from the backend
  const fetchNotifications = async () => {
    const userId = getUserId();
    if (!userId) return;

    try {
      // Assuming getNotifications service function calls your new backend controller
      const response = await getNotifications(Number(userId)); 
      if (response.data) {
        setNotifications(response.data.data.notifications);
        setUnreadCount(response.data.data.unreadCount);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      toast.error('Could not load notifications.');
    }
  };

  // Fetch notifications on component mount
  useEffect(() => {
    fetchNotifications();
  }, []);

  // Change: Removed the automatic "mark as read" from here so it only happens on button click
  const handleNotificationClick = () => {
    setNotificationDropdownOpen((prev) => !prev);
  };

  const handleMarkAllAsRead = async () => {
    const userId = getUserId();
    if (!userId || unreadCount === 0) return;

    try {
      const response = await markAllAsReadService(Number(userId));
      if (response.data.success) {
        setUnreadCount(0);
        // Update local state so the UI reflects that they are read immediately
        setNotifications((prev) =>
          prev.map((n) => ({ ...n, is_read: true }))
        );
        toast.success("All notifications marked as read");
      }
    } catch (error) {
      console.error("Failed to mark all as read:", error);
      toast.error("Could not update notifications.");
    }
  };

  return (
    <header className="bg-white shadow-sm border-b-6 border-yellow-400">
      <div className="flex items-center justify-between px-10 ">
        
        {/* Left: Logo */}
        <div className="flex items-center">
          <Image src={logo} alt="Logo" width={50} height={50} className="h-20 w-20" />
        </div>

        {/* Center: Title */}
        <h1 className="text-6xl text-blue-900 uppercase">
          Student Management System
        </h1>

        {/* Right: Icons */}
        <div className="flex items-center space-x-6 relative">

          {/* -------------------- NOTIFICATION ICON & DROPDOWN -------------------- */}
          <div className="relative">
            <button 
              onClick={handleNotificationClick} 
              className="text-blue-900 hover:text-blue-700 relative" 
              title="Notifications" 
              type="button"
            >
              <Image src={Bell} alt="Notifications" width={40} height={40} className="h-8 w-8" />
              {/* Notification Badge */}
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2 
                                  bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </button>

            {notificationDropdownOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded shadow-xl z-50">
                {/* Header with Actions */}
                <div className="p-3 border-b flex justify-between items-center bg-gray-50">
                  <span className="font-bold text-gray-700">Notifications</span>
                  <div className="flex gap-3">
                    <button 
                      onClick={handleMarkAllAsRead}
                      className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                      disabled={unreadCount === 0}
                    >
                      Mark all read
                    </button>
                  </div>
                </div>

                {/* Notification List */}
                <div className="max-h-80 overflow-y-auto">
                  {notifications && unreadCount > 0 ? (
                    notifications
                      .filter((notif) => notif.is_read === false) // This line does the filtering
                      .map((notif) => (
                        <div
                          key={notif.id}
                          className={`px-4 py-3 text-sm border-b hover:bg-gray-50 cursor-pointer transition-colors
                            ${notif.is_read ? 'text-gray-500' : 'font-semibold text-gray-800 bg-blue-50/40'}`}
                        >
                          <p>{notif.message}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(notif.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))
                  ) : (
                    <p className="p-8 text-sm text-gray-500 text-center">
                      No read notifications found.
                    </p>
                  )}
                </div>

                {/* Footer: See All */}
                <div className="p-2 border-t text-center bg-gray-50">
                  <button 
                    className="text-blue-600 text-sm font-semibold hover:underline w-full py-1" 
                    onClick={() => router.push('/notifications')}
                  >
                    See All Notifications
                  </button>
                </div>
              </div>
            )}
          </div>
          {/* -------------------- END NOTIFICATION ICON -------------------- */}

          {/* Profile Icon + Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="text-blue-900 hover:text-blue-700"
              title="Profile"
              type="button"
            >
              <Image src={User} alt="Profile" width={40} height={40} className="h-8 w-8" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded shadow-lg z-20">
                <button
                  onClick={() => handleLogout()}
                  className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                  type="button"
                  title="Logout"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
