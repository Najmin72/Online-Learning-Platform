import React, { useContext, useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";
import api from "../../utils/api";

const Navbar = () => {
  const navigate = useNavigate();
  const context = useContext(AppContext);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMobileProfileMenu, setShowMobileProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);
  const mobileProfileMenuRef = useRef(null);

  // Fallback if context is not available
  if (!context) {
    return <div className="h-16 bg-cyan-100/70">Loading...</div>;
  }

  const { user, logout } = context;
  const location = useLocation();
  const isColorListPage = location.pathname.includes("/course-list");

  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    // Simulate loading complete
    setLoading(false);
  }, [user]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
      if (mobileProfileMenuRef.current && !mobileProfileMenuRef.current.contains(event.target)) {
        setShowMobileProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (loading) {
    return <div className="h-16 bg-cyan-100/70"></div>; // Loading placeholder
  }

  return (
    <div
      className={`flex items-center justify-between px-4 sm:px-10 md:px-14 lg:px-36 border-b border-gray-500 py-4 ${isColorListPage ? "bg-white" : "bg-cyan-100/70"
        }`}
    >
      {/* Logo and Title */}
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
        <img
          src={assets.logo}
          alt="Logo"
          className="w-12 h-12 lg:w-14 lg:h-14 object-contain"
        />
        <div className="flex flex-col">
          <h1 className="text-lg lg:text-xl font-bold text-gray-800">EduLearn</h1>
          <p className="text-xs text-gray-500 hidden sm:block">Online Learning Platform</p>
        </div>
      </div>

      {/* Desktop Menu */}
      <div className="hidden md:flex items-center gap-5 text-gray-500">
        <div className="flex items-center gap-5">
          {user && user.role === 'admin' && (
            <button
              onClick={() => navigate("/admin")}
              className="hover:text-blue-600 transition"
            >
              Admin Dashboard
            </button>
          )}
          {user && user.role === 'educator' && (
            <button
              onClick={() => navigate("/educator")}
              className="hover:text-blue-600 transition"
            >
              Educator Dashboard
            </button>
          )}
          {user && user.role === 'student' && (
            <Link to="/my-enrollments" className="hover:text-blue-600 transition">
              My Enrollments
            </Link>
          )}
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">{user.name}</span>
            
            {/* Profile Icon with Dropdown */}
            <div className="relative" ref={profileMenuRef}>
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition"
              >
                {user.imageUrl ? (
                  <img
                    src={user.imageUrl}
                    alt="Profile"
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </button>

              {/* Dropdown Menu */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('Profile button clicked, navigating to /profile');
                      navigate('/profile');
                      setShowProfileMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2 text-gray-700"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    My Profile
                  </button>
                  <hr className="my-1" />
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleLogout();
                      setShowProfileMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2 text-red-600"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-blue-600 font-medium hover:text-blue-700"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="bg-blue-600 text-white px-5 py-2 rounded-full hover:bg-blue-700 transition"
            >
              Create Account
            </Link>
          </div>
        )}
      </div>

      {/* Mobile Menu */}
      <div className="md:hidden flex items-center gap-2 sm:gap-5 text-gray-500">
        <div className="flex items-center gap-1 sm:gap-2 max-sm:text-xs">
          {user && user.role === 'admin' && (
            <button
              onClick={() => navigate("/admin")}
              className="hover:text-blue-600 transition"
            >
              Dashboard
            </button>
          )}
          {user && user.role === 'educator' && (
            <button
              onClick={() => navigate("/educator")}
              className="hover:text-blue-600 transition"
            >
              Dashboard
            </button>
          )}
          {user && user.role === 'student' && (
            <Link to="/my-enrollments" className="hover:text-blue-600 transition">
              Enrollments
            </Link>
          )}
        </div>

        {user ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium max-w-[80px] truncate">
              {user.name}
            </span>
            
            {/* Profile Icon with Dropdown */}
            <div className="relative" ref={mobileProfileMenuRef}>
              <button
                onClick={() => setShowMobileProfileMenu(!showMobileProfileMenu)}
                className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 transition"
              >
                {user.imageUrl ? (
                  <img
                    src={user.imageUrl}
                    alt="Profile"
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </button>

              {/* Dropdown Menu */}
              {showMobileProfileMenu && (
                <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('Mobile profile button clicked, navigating to /profile');
                      navigate('/profile');
                      setShowMobileProfileMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-gray-100 flex items-center gap-2 text-gray-700 text-xs"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    My Profile
                  </button>
                  <hr className="my-1" />
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleLogout();
                      setShowMobileProfileMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-gray-100 flex items-center gap-2 text-red-600 text-xs"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <Link to="/login" className="cursor-pointer">
            <img src={assets.user_icon} alt="User" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default Navbar;