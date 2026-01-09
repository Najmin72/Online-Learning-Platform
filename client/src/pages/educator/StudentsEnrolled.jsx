import React, { useEffect, useState } from 'react'
import Loading from '../../components/student/Loading';
import api from '../../utils/api';
import { assets } from '../../assets/assets';

const StudentsEnrolled = () => {
  const [enrolledStudents, setEnrolledStudents] = useState(null);
  
  const fetchEnrolledStudents = async () => {
    try {
      // Get all educator's courses first
      const coursesResponse = await api.get("/courses/educator/my-courses");
      const courses = coursesResponse.data.success ? coursesResponse.data.data : [];
      
      console.log("📚 Educator's courses:", courses.length);

      let allEnrollments = [];

      // Fetch enrollments for each course
      for (const course of courses) {
        try {
          console.log(`🔍 Fetching enrollments for course: ${course.courseTitle} (${course._id})`);
          const enrollResponse = await api.get(`/enrollments/students/${course._id}`);
          if (enrollResponse.data.success) {
            console.log(`✅ Got ${enrollResponse.data.data.length} enrollments`);
            console.log("📦 Sample enrollment data:", enrollResponse.data.data[0]);
            allEnrollments = [...allEnrollments, ...enrollResponse.data.data];
          }
        } catch (error) {
          console.log("❌ Error fetching enrollments for course:", course._id, error);
        }
      }

      console.log("📊 Total enrollments:", allEnrollments.length);
      console.log("🔍 First enrollment structure:", allEnrollments[0]);
      setEnrolledStudents(allEnrollments);
    } catch (error) {
      console.error("❌ Error fetching enrolled students:", error);
      setEnrolledStudents([]);
    }
  };

  useEffect(() => {
    fetchEnrolledStudents();
  }, [])
  
  return enrolledStudents ? (
    <div className='min-h-screen md:p-8 p-4 pt-8'>
        <h1 className='text-2xl font-semibold mb-6'>Enrolled Students</h1>
        <div className='flex flex-col items-center max-w-4xl w-full overflow-hidden rounded-md bg-white border border-gray-500/20'>
        <table className='table-fixed md:table-auto w-full overflow-hidden pb-4'>
          <thead className='text-gray-900 border-b border-gray-500/20 text-sm text-left'>
            <tr>
              <th className='px-4 py-3 font-semibold text-center hidden sm:table-cell'>#</th>
              <th className='px-4 py-3 font-semibold'>Student Name</th>
              <th className='px-4 py-3 font-semibold'>Course Title</th>
              <th className='px-4 py-3 font-semibold hidden md:table-cell'>Enrolled Date</th>
            </tr>
          </thead>
          <tbody>
            {enrolledStudents.length > 0 ? (
              enrolledStudents.map((item, index) => (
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
                  No students enrolled yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
    </div>
  ) : <Loading/>
}

export default StudentsEnrolled