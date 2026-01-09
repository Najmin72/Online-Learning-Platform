import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";
import Loading from "../../components/student/Loading";
import api from "../../utils/api";

const Dashboard = () => {
  const { currency } = useContext(AppContext);
  const [dashboardData, setDashboardData] = useState(null);
  
  const fetchDashboardData = async () => {
    try {
      // Fetch educator's courses
      const coursesResponse = await api.get("/courses/educator/my-courses");
      const courses = coursesResponse.data.success ? coursesResponse.data.data : [];

      // Calculate stats
      const totalCourses = courses.length;
      let totalEarnings = 0;
      let allEnrollments = [];

      for (const course of courses) {
        const studentsCount = course.enrolledStudents.length;
        const earnings = studentsCount * (course.coursePrice - (course.discount * course.coursePrice / 100));
        totalEarnings += earnings;

        // Get enrollment details for each course
        try {
          console.log(`🔍 Fetching enrollments for: ${course.courseTitle}`);
          const enrollResponse = await api.get(`/enrollments/students/${course._id}`);
          if (enrollResponse.data.success) {
            console.log(`✅ Got ${enrollResponse.data.data.length} enrollments`);
            console.log("📦 Sample data:", enrollResponse.data.data[0]);
            allEnrollments = [...allEnrollments, ...enrollResponse.data.data];
          }
        } catch (error) {
          console.log("❌ Error fetching enrollments for course:", course._id, error);
        }
      }

      console.log("📊 Total enrollments:", allEnrollments.length);
      setDashboardData({
        totalCourses,
        totalEarnings: totalEarnings.toFixed(2),
        enrolledStudentsData: allEnrollments.slice(0, 10), // Latest 10
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setDashboardData({
        totalCourses: 0,
        totalEarnings: 0,
        enrolledStudentsData: [],
      });
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return dashboardData ? (
    <div className="min-h-screen flex flex-col items-center justify-between gap-8 md:p-8 md:pb-0 p-4 pt-8 pb-0">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-5 items-center">
          <div className="flex items-center gap-3 shadow-card border border-blue-500 p-4 w-56 rounded-2xl">
            <img src={assets.patients_icon} alt="patients_icon" />
            <div>
              <p className="text-2xl font-medium text-gray-600">
                {/* {dashboardData.enrolledStudentData.length} */}
                 {dashboardData.enrolledStudentsData?.length || 0}
              </p>
              <p className="text-base text-gray-500">Total Enrolments</p>
            </div>
          </div>
           <div className="flex items-center gap-3 shadow-card border border-blue-500 p-4 w-56 rounded-2xl">
            <img src={assets.appointments_icon} alt="appointments_icon" />
            <div>
              <p className="text-2xl font-medium text-gray-600">
                {dashboardData.totalCourses}
              </p>
              <p className="text-base text-gray-500">Total Courses</p>
            </div>
          </div>
           <div className="flex items-center gap-3 shadow-card border border-blue-500 p-4 w-56 rounded-2xl">
            <img src={assets.earning_icon} alt="earning_icon" />
            <div>
              <p className="text-2xl font-medium text-gray-600">
                {currency}{dashboardData.totalEarnings}
              </p>
              <p className="text-base text-gray-500">Total Earnings</p>
            </div>
          </div>
        </div>
        <div>
          <h2 className="pb-4 text-lg font-medium">Latest Enrolments</h2>
          <div className="flex flex-col items-center max-w-4xl w-full overflow-hidden rounded-md bg-white border border-gray-500/20">
          <table className="table-fixed md:table-auto w-full overflow-hidden">
            <thead className="text-gray-900 border-b border-gray-500/20 text-sm text-left">
            <tr>
              <th className="px-4 py-3 font-semibold text-center hidden sm:table-cell">#</th>
              <th className="px-4 py-3 font-semibold">Student Name</th>
              <th className="px-4 py-3 font-semibold">Course Title</th>
              <th className="px-4 py-3 font-semibold hidden md:table-cell">Date</th>
            </tr>
            </thead>
            <tbody className="text-sm text-gray-500">
              {dashboardData.enrolledStudentsData.length > 0 ? (
                dashboardData.enrolledStudentsData.map((item, index) => (
                  <tr key={index} className="border-b border-gray-500/20">
                    <td className="px-4 py-3 text-center hidden sm:table-cell">
                      {index + 1}
                    </td>
                    <td className="md:px-4 px-2 py-3">
                      <div className="flex items-center space-x-3">
                        {item.student?.imageUrl ? (
                          <img 
                            src={item.student.imageUrl} 
                            alt="profile" 
                            className="w-9 h-9 rounded-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = assets.user_icon;
                            }}
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                            {item.student?.name?.charAt(0).toUpperCase() || 'U'}
                          </div>
                        )}
                        <span className="truncate">{item.student?.name || 'Unknown Student'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 truncate">{item.courseTitle || 'N/A'}</td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {item.enrolledAt 
                        ? new Date(item.enrolledAt).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric', 
                            year: 'numeric' 
                          })
                        : 'N/A'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                    No enrollments yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </div>
  ) : (
    <Loading />
  );
};

export default Dashboard;
