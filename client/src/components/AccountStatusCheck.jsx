import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import api from '../utils/api';

const AccountStatusCheck = ({ children }) => {
  const { user, setUser } = useContext(AppContext);
  const navigate = useNavigate();
  const [isChecking, setIsChecking] = useState(true);
  const [isDeactivated, setIsDeactivated] = useState(false);

  useEffect(() => {
    const checkAccountStatus = async () => {
      if (!user) {
        setIsChecking(false);
        return;
      }

      try {
        // Fetch latest user data to check if account is active
        const response = await api.get('/auth/me');
        
        if (response.data.success) {
          const userData = response.data.user;
          
          // Update user in context with latest data
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));

          // Check if account is deactivated
          if (!userData.isActive) {
            setIsDeactivated(true);
          } else {
            setIsDeactivated(false);
          }
        }
      } catch (error) {
        console.error('Error checking account status:', error);
        // If error (like 401), user might be logged out
        if (error.response?.status === 401) {
          setUser(null);
          localStorage.removeItem('user');
          navigate('/login');
        }
      } finally {
        setIsChecking(false);
      }
    };

    checkAccountStatus();
  }, [user?._id]); // Only re-check when user ID changes

  if (isChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Checking account status...</p>
        </div>
      </div>
    );
  }

  if (isDeactivated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
          <div className="mb-6">
            <svg
              className="mx-auto h-16 w-16 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Account Deactivated
          </h2>
          <p className="text-gray-600 mb-2">
            Your account has been deactivated by an administrator.
          </p>
          {user?.deactivationReason && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-sm font-semibold text-red-800 mb-1">Reason:</p>
              <p className="text-sm text-red-700">{user.deactivationReason}</p>
            </div>
          )}
          {user?.deactivatedAt && (
            <p className="text-sm text-gray-500 mb-6">
              Deactivated on: {new Date(user.deactivatedAt).toLocaleDateString()}
            </p>
          )}
          <p className="text-gray-600 mb-6">
            Please contact the administrator if you believe this is a mistake.
          </p>
          <button
            onClick={() => {
              setUser(null);
              localStorage.removeItem('user');
              navigate('/login');
            }}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AccountStatusCheck;
