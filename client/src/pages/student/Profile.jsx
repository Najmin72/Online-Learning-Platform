import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../../context/AppContext';
import { assets } from '../../assets/assets';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import Footer from '../../components/student/Footer';

const Profile = () => {
  const { user, setUser, enrolledCourses } = useContext(AppContext);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [educatorStats, setEducatorStats] = useState({ coursesCreated: 0, studentsTaught: 0 });
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('Image size should be less than 5MB');
        return;
      }
      
      // Store the file for upload
      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let uploadedImageUrl = null;

      // Upload image first if there's a new image
      if (imageFile) {
        const formDataImage = new FormData();
        formDataImage.append('profileImage', imageFile);

        try {
          const uploadResponse = await api.post('/auth/upload-profile-image', formDataImage, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          });

          if (uploadResponse.data.success) {
            uploadedImageUrl = uploadResponse.data.data.fullUrl;
            console.log('Image uploaded:', uploadedImageUrl);
          }
        } catch (uploadError) {
          console.error('Image upload error:', uploadError);
          toast.error('Failed to upload image');
          setLoading(false);
          return;
        }
      }

      const updateData = {
        name: formData.name,
      };

      // Only include password if user wants to change it
      if (formData.newPassword) {
        if (formData.newPassword !== formData.confirmPassword) {
          toast.error('New passwords do not match');
          setLoading(false);
          return;
        }
        if (!formData.currentPassword) {
          toast.error('Please enter your current password');
          setLoading(false);
          return;
        }
        if (formData.newPassword.length < 6) {
          toast.error('New password must be at least 6 characters');
          setLoading(false);
          return;
        }
        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }

      // Include uploaded image URL if we have one
      if (uploadedImageUrl) {
        updateData.imageUrl = uploadedImageUrl;
      }

      const response = await api.put('/auth/update-profile', updateData);

      if (response.data.success) {
        setUser(response.data.user);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        toast.success('Profile updated successfully');
        setIsEditing(false);
        setFormData(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));
        setImagePreview(null);
        setImageFile(null);
      }
    } catch (error) {
      console.error('Update profile error:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setImagePreview(null);
    setImageFile(null);
  };

  // Fetch educator stats if user is an educator
  useEffect(() => {
    const fetchEducatorStats = async () => {
      if (user?.role === 'educator') {
        try {
          const response = await api.get('/courses/educator/my-courses');
          if (response.data.success) {
            const courses = response.data.data;
            const coursesCreated = courses.length;
            
            // Calculate total unique students across all courses
            const allStudents = new Set();
            courses.forEach(course => {
              course.enrolledStudents.forEach(studentId => {
                allStudents.add(studentId.toString());
              });
            });
            
            setEducatorStats({
              coursesCreated,
              studentsTaught: allStudents.size,
            });
          }
        } catch (error) {
          console.error('Error fetching educator stats:', error);
        }
      }
    };

    fetchEducatorStats();
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Please login to view your profile</p>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          {/* Compact Profile Card */}
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Gradient Header with Profile */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-8 py-8 relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-5">
                  {/* Profile Picture */}
                  <div className="relative">
                    {imagePreview || user.imageUrl ? (
                      <img
                        src={imagePreview || user.imageUrl}
                        alt="Profile"
                        className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-xl"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-white text-blue-600 flex items-center justify-center text-3xl font-bold border-4 border-white shadow-xl">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    
                    {isEditing && (
                      <label className="absolute bottom-0 right-0 bg-white text-blue-600 p-2 rounded-full cursor-pointer hover:bg-gray-100 transition shadow-lg">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  {/* User Info */}
                  <div className="text-white">
                    <h1 className="text-2xl font-bold">{user.name}</h1>
                    <p className="text-blue-100 text-sm mt-0.5">{user.email}</p>
                    <div className="mt-2">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        user.role === 'educator' 
                          ? 'bg-purple-500 text-white' 
                          : user.role === 'admin'
                          ? 'bg-red-500 text-white'
                          : 'bg-blue-500 text-white'
                      }`}>
                        {user.role === 'educator' ? '👨‍🏫 Educator' : user.role === 'admin' ? '👑 Admin' : '👨‍🎓 Student'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Edit Button */}
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition shadow-lg font-semibold text-sm flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Edit
                  </button>
                )}
              </div>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-3 divide-x divide-gray-200 bg-gray-50 border-y border-gray-200">
              <div className="px-6 py-4 text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {user.role === 'educator' ? educatorStats.coursesCreated : enrolledCourses.length}
                </div>
                <div className="text-xs text-gray-600 mt-1">
                  {user.role === 'educator' ? 'Courses' : 'Enrolled'}
                </div>
              </div>
              <div className="px-6 py-4 text-center">
                <div className="text-2xl font-bold text-green-600">
                  {user.role === 'educator' 
                    ? educatorStats.studentsTaught
                    : enrolledCourses.filter(enrollment => 
                        enrollment.progress && enrollment.progress.progressPercentage === 100
                      ).length
                  }
                </div>
                <div className="text-xs text-gray-600 mt-1">
                  {user.role === 'educator' ? 'Students' : 'Completed'}
                </div>
              </div>
              <div className="px-6 py-4 text-center">
                <div className="text-xl font-bold text-purple-600">
                  {user.createdAt 
                    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                    : 'N/A'
                  }
                </div>
                <div className="text-xs text-gray-600 mt-1">Joined</div>
              </div>
            </div>

            {/* Profile Form */}
            <div className="p-8">
              <form onSubmit={handleUpdateProfile}>
                <div className="space-y-4">
                  {/* Name Field */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Full Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        required
                      />
                    ) : (
                      <div className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-800">
                        {user.name}
                      </div>
                    )}
                  </div>

                  {/* Email Field (Read-only) */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-800">
                      {user.email}
                    </div>
                  </div>

                  

                  {/* Change Password Section */}
                  {isEditing && (
                    <div className="bg-gradient-to-br from-gray-50 to-blue-50 border border-blue-100 rounded-xl p-5 mt-5">
                      <h3 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                        </svg>
                        Change Password
                      </h3>
                      
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Current Password
                          </label>
                          <input
                            type="password"
                            name="currentPassword"
                            value={formData.currentPassword}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white"
                            placeholder="Enter current password"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                              New Password
                            </label>
                            <input
                              type="password"
                              name="newPassword"
                              value={formData.newPassword}
                              onChange={handleInputChange}
                              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white"
                              placeholder="Min 6 characters"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                              Confirm Password
                            </label>
                            <input
                              type="password"
                              name="confirmPassword"
                              value={formData.confirmPassword}
                              onChange={handleInputChange}
                              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white"
                              placeholder="Confirm password"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  {isEditing && (
                    <div className="flex gap-3 pt-4">
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-lg flex items-center justify-center gap-2"
                      >
                        {loading ? (
                          <>
                            <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>Saving...</span>
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span>Save Changes</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={loading}
                        className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center justify-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        <span>Cancel</span>
                      </button>
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Profile;
