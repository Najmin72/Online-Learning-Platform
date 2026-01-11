import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import {
  FaUsers,
  FaChalkboardTeacher,
  FaGraduationCap,
  FaBook,
  FaDollarSign,
  FaChartLine,
  FaUserSlash,
  FaToggleOn,
  FaToggleOff,
  FaTrash,
  FaSearch,
} from "react-icons/fa";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [activity, setActivity] = useState(null);
  const [incomeReport, setIncomeReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  // Filters
  const [userFilter, setUserFilter] = useState({ role: "all", isActive: "all", search: "" });
  const [courseFilter, setCourseFilter] = useState({ isActive: "all", search: "" });

  const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (activeTab === "users") {
      fetchUsers();
    } else if (activeTab === "courses") {
      fetchCourses();
    } else if (activeTab === "income") {
      fetchIncomeReport();
    } else if (activeTab === "activity") {
      fetchActivity();
    }
  }, [activeTab, userFilter, courseFilter]);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/admin/dashboard/stats`, {
        withCredentials: true,
      });
      setStats(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      toast.error("Failed to load dashboard statistics");
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams();
      if (userFilter.role !== "all") params.append("role", userFilter.role);
      if (userFilter.isActive !== "all") params.append("isActive", userFilter.isActive);
      if (userFilter.search) params.append("search", userFilter.search);

      const response = await axios.get(`${backendUrl}/api/admin/users?${params}`, {
        withCredentials: true,
      });
      setUsers(response.data.data.users);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to load users");
    }
  };

  const fetchCourses = async () => {
    try {
      const params = new URLSearchParams();
      if (courseFilter.isActive !== "all") params.append("isActive", courseFilter.isActive);
      if (courseFilter.search) params.append("search", courseFilter.search);

      const response = await axios.get(`${backendUrl}/api/admin/courses?${params}`, {
        withCredentials: true,
      });
      setCourses(response.data.data.courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      toast.error("Failed to load courses");
    }
  };

  const fetchActivity = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/admin/activity?days=30`, {
        withCredentials: true,
      });
      setActivity(response.data.data);
    } catch (error) {
      console.error("Error fetching activity:", error);
      toast.error("Failed to load activity data");
    }
  };

  const fetchIncomeReport = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/admin/income`, {
        withCredentials: true,
      });
      setIncomeReport(response.data.data);
    } catch (error) {
      console.error("Error fetching income report:", error);
      toast.error("Failed to load income report");
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    const reason = prompt(
      `Please enter reason for ${currentStatus ? "deactivating" : "activating"} this user:`
    );
    if (!reason && !currentStatus) return;

    try {
      await axios.patch(
        `${backendUrl}/api/admin/users/${userId}/toggle-status`,
        { reason },
        { withCredentials: true }
      );
      toast.success(`User ${currentStatus ? "deactivated" : "activated"} successfully`);
      fetchUsers();
      fetchDashboardData();
    } catch (error) {
      console.error("Error toggling user status:", error);
      toast.error("Failed to update user status");
    }
  };

  const toggleCourseStatus = async (courseId, currentStatus) => {
    const reason = prompt(
      `Please enter reason for ${currentStatus ? "deactivating" : "activating"} this course:`
    );
    if (!reason && !currentStatus) return;

    try {
      await axios.patch(
        `${backendUrl}/api/admin/courses/${courseId}/toggle-status`,
        { reason },
        { withCredentials: true }
      );
      toast.success(`Course ${currentStatus ? "deactivated" : "activated"} successfully`);
      fetchCourses();
      fetchDashboardData();
    } catch (error) {
      console.error("Error toggling course status:", error);
      toast.error("Failed to update course status");
    }
  };

  const deleteUser = async (userId) => {
    if (!confirm("Are you sure you want to permanently delete this user? This action cannot be undone."))
      return;

    try {
      await axios.delete(`${backendUrl}/api/admin/users/${userId}`, {
        withCredentials: true,
      });
      toast.success("User deleted successfully");
      fetchUsers();
      fetchDashboardData();
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user");
    }
  };

  const deleteCourse = async (courseId) => {
    if (
      !confirm(
        "Are you sure you want to permanently delete this course? This action cannot be undone."
      )
    )
      return;

    try {
      await axios.delete(`${backendUrl}/api/admin/courses/${courseId}`, {
        withCredentials: true,
      });
      toast.success("Course deleted successfully");
      fetchCourses();
      fetchDashboardData();
    } catch (error) {
      console.error("Error deleting course:", error);
      toast.error("Failed to delete course");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>

        {/* Navigation Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="flex space-x-8">
            {["overview", "users", "courses", "income", "activity"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && stats && (
          <div>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Total Students */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Students</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.users.totalStudents}</p>
                    <p className="text-sm text-green-600">
                      {stats.users.activeStudents} active
                    </p>
                  </div>
                  <FaGraduationCap className="text-4xl text-blue-500" />
                </div>
              </div>

              {/* Total Educators */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Educators</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.users.totalEducators}</p>
                    <p className="text-sm text-green-600">
                      {stats.users.activeEducators} active
                    </p>
                  </div>
                  <FaChalkboardTeacher className="text-4xl text-purple-500" />
                </div>
              </div>

              {/* Total Courses */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Courses</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.courses.totalCourses}</p>
                    <p className="text-sm text-green-600">
                      {stats.courses.activeCourses} active
                    </p>
                  </div>
                  <FaBook className="text-4xl text-green-500" />
                </div>
              </div>

              {/* Total Revenue */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-800">
                      ৳{stats.revenue.totalRevenue.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-600">
                      All goes to educators
                    </p>
                  </div>
                  <FaDollarSign className="text-4xl text-yellow-500" />
                </div>
              </div>
            </div>

            {/* Top Educators by Revenue */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Top Earning Educators</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Educator</th>
                      <th className="text-left py-3 px-4">Email</th>
                      <th className="text-left py-3 px-4">Total Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.topEducators && stats.topEducators.length > 0 ? (
                      stats.topEducators.map((educator) => (
                        <tr key={educator.educatorId} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">{educator.educatorName}</td>
                          <td className="py-3 px-4">{educator.educatorEmail}</td>
                          <td className="py-3 px-4 text-green-600 font-semibold">
                            ৳{educator.totalRevenue.toLocaleString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="py-3 px-4 text-center text-gray-500">
                          No educator earnings yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div>
            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                  <select
                    value={userFilter.role}
                    onChange={(e) => setUserFilter({ ...userFilter, role: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  >
                    <option value="all">All Roles</option>
                    <option value="student">Students</option>
                    <option value="educator">Educators</option>
                    <option value="admin">Admins</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={userFilter.isActive}
                    onChange={(e) => setUserFilter({ ...userFilter, isActive: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  >
                    <option value="all">All Status</option>
                    <option value="true">Active</option>
                    <option value="false">Deactivated</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={userFilter.search}
                      onChange={(e) => setUserFilter({ ...userFilter, search: e.target.value })}
                      placeholder="Search by name or email"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 pr-10"
                    />
                    <FaSearch className="absolute right-3 top-3 text-gray-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4">Name</th>
                    <th className="text-left py-3 px-4">Email</th>
                    <th className="text-left py-3 px-4">Role</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Joined</th>
                    <th className="text-left py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">{user.name}</td>
                      <td className="py-3 px-4">{user.email}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            user.role === "admin"
                              ? "bg-red-100 text-red-800"
                              : user.role === "educator"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            user.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {user.isActive ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          {user.role !== "admin" && (
                            <>
                              <button
                                onClick={() => toggleUserStatus(user._id, user.isActive)}
                                className={`p-2 rounded ${
                                  user.isActive
                                    ? "bg-yellow-100 text-yellow-600 hover:bg-yellow-200"
                                    : "bg-green-100 text-green-600 hover:bg-green-200"
                                }`}
                                title={user.isActive ? "Deactivate" : "Activate"}
                              >
                                {user.isActive ? <FaToggleOn /> : <FaToggleOff />}
                              </button>
                              <button
                                onClick={() => deleteUser(user._id)}
                                className="p-2 rounded bg-red-100 text-red-600 hover:bg-red-200"
                                title="Delete"
                              >
                                <FaTrash />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Courses Tab */}
        {activeTab === "courses" && (
          <div>
            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={courseFilter.isActive}
                    onChange={(e) => setCourseFilter({ ...courseFilter, isActive: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  >
                    <option value="all">All Status</option>
                    <option value="true">Active</option>
                    <option value="false">Deactivated</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={courseFilter.search}
                      onChange={(e) => setCourseFilter({ ...courseFilter, search: e.target.value })}
                      placeholder="Search courses"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 pr-10"
                    />
                    <FaSearch className="absolute right-3 top-3 text-gray-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Courses Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4">Course</th>
                    <th className="text-left py-3 px-4">Instructor</th>
                    <th className="text-left py-3 px-4">Price</th>
                    <th className="text-left py-3 px-4">Enrollments</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr key={course._id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium">{course.courseTitle}</p>
                          <p className="text-sm text-gray-500 truncate max-w-xs">
                            {course.courseDescription}
                          </p>
                        </div>
                      </td>
                      <td className="py-3 px-4">{course.instructor.name}</td>
                      <td className="py-3 px-4">৳{course.coursePrice}</td>
                      <td className="py-3 px-4">{course.enrolledStudents.length}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            course.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {course.isActive ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => toggleCourseStatus(course._id, course.isActive)}
                            className={`p-2 rounded ${
                              course.isActive
                                ? "bg-yellow-100 text-yellow-600 hover:bg-yellow-200"
                                : "bg-green-100 text-green-600 hover:bg-green-200"
                            }`}
                            title={course.isActive ? "Deactivate" : "Activate"}
                          >
                            {course.isActive ? <FaToggleOn /> : <FaToggleOff />}
                          </button>
                          <button
                            onClick={() => deleteCourse(course._id)}
                            className="p-2 rounded bg-red-100 text-red-600 hover:bg-red-200"
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Income Tab */}
        {activeTab === "income" && incomeReport && (
          <div>
            {/* Top Earning Educators */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Educator Earnings</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Educator</th>
                      <th className="text-left py-3 px-4">Email</th>
                      <th className="text-left py-3 px-4">Total Earnings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {incomeReport.incomeByEducator.map((educator) => (
                      <tr key={educator.educatorId} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">{educator.educatorName}</td>
                        <td className="py-3 px-4">{educator.educatorEmail}</td>
                        <td className="py-3 px-4 text-green-600 font-semibold">
                          ৳{educator.totalEarnings.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === "activity" && activity && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-500 text-sm">New Users (30d)</p>
                <p className="text-2xl font-bold text-gray-800">{activity.summary.newUsers}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-500 text-sm">New Enrollments (30d)</p>
                <p className="text-2xl font-bold text-gray-800">{activity.summary.newEnrollments}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-500 text-sm">New Courses (30d)</p>
                <p className="text-2xl font-bold text-gray-800">{activity.summary.newCourses}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
