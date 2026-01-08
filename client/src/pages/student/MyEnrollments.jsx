// import React, { useContext, useState } from 'react'
// import { AppContext } from '../../context/AppContext'
// import {Line} from 'rc-progress';
// import Footer from '../../components/student/Footer';

// const MyEnrollments = () => {
//   const {enrolledCourses,calculateCourseDuration,navigate}=useContext(AppContext);
//   const [progressArray, setProgressArray] = useState([
//     {lectureCompleted: 2, totalLectures: 4},
//     {lectureCompleted: 1, totalLectures: 5},
//     {lectureCompleted: 3, totalLectures: 6},
//     {lectureCompleted: 4, totalLectures: 4},
//     {lectureCompleted: 0, totalLectures: 3},
//     {lectureCompleted: 5, totalLectures: 7},
//     {lectureCompleted: 6, totalLectures: 8},
//     {lectureCompleted: 2, totalLectures: 6},
//     {lectureCompleted: 4, totalLectures: 10},
//     {lectureCompleted: 3, totalLectures: 5},
//     {lectureCompleted: 7, totalLectures: 7},
//     {lectureCompleted: 1, totalLectures: 4},
//     {lectureCompleted: 0, totalLectures: 2},
//     {lectureCompleted: 5, totalLectures: 5},
//   ]);
//   return (
//     <>
//     <div className='md:px-36 px-8 pt-10'>
//         <h1 className='text-2xl font-semibold'>My Enrollments</h1>
//         <table className='md:table-auto table-fixed w-full overflow-hidden border mt-10'>
//           <thead className='text-gray-800 border-b border-gray-500/20 text-sm text-left max-sm:hidden'>
//             <tr>
//               <th className='px-4 py-3 font-semibold truncate'>Course</th>
//               <th className='px-4 py-3 font-semibold truncate'>Duration</th>
//               <th className='px-4 py-3 font-semibold truncate'>Completed</th>
//               <th className='px-4 py-3 font-semibold truncate'>Status</th>
//             </tr>
//           </thead>
//           <tbody className='text-gray-700'>
//             {enrolledCourses.map((course,index)=>(
//               <tr key={index} className='border-b border-gray-500/20'>
//                 <td className='md:px-4 pl-2 md:pl-4 py-3 flex items-center space-x-3'>
//                   <img src={course.courseThumbnail} alt="" className='w-14 sm:w-24 md:w-28' />
//                   <div className='flex-1/2'>
//                     <p className='mb-1 max-sm:text-sm'>{course.courseTitle}</p>
//                     <Line strokeWidth={2} percent={progressArray[index] ? (progressArray[index].lectureCompleted * 100 ) / progressArray[index].totalLectures : 0 }className='bg-gray-300 rounded-full'/>
//                   </div>
//                 </td>
//                 <td className='px-4 py-3 max-sm:hidden'>
//                   {calculateCourseDuration(course)}
//                 </td>
//                 <td className='px-4 py-3 max-sm:text-right'>
//                   {progressArray[index] && `${progressArray[index].lectureCompleted} / ${progressArray[index].totalLectures}`} <span>Lectures</span>
//                 </td>
//                 <td>
//                   <button className='px-3 sm:px-5 py-1.5 sm:py-2 bg-blue-600 max-sm:text-xs text-white cursor-pointer' onClick={()=>navigate('/player/' + course._id)}>
//                     {progressArray[index] && progressArray[index].lectureCompleted / progressArray[index].totalLectures === 1 ? 'Completed' : 'On Going'}
//                   </button>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//     </div>
//     <Footer/>
//     </>
//   )
// }

// export default MyEnrollments
import React, { useContext, useEffect, useState } from 'react'
import { AppContext } from '../../context/AppContext'
import { Line } from 'rc-progress';
import Footer from '../../components/student/Footer';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';

const MyEnrollments = () => {
  const context = useContext(AppContext);
  const navigate = useNavigate();
  const [enrollmentsWithProgress, setEnrollmentsWithProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  // Extract values from context (with defaults to avoid errors)
  const { 
    user = null, 
    enrolledCourses = [], 
    calculateCourseDuration = () => "0m", 
    isAuthChecking = true 
  } = context || {};

  const fetchEnrollmentsProgress = async () => {
    setLoading(true);
    try {
      // enrolledCourses contains enrollment objects with populated course data
      console.log("Enrolled courses:", enrolledCourses); // Debug log
      const progressData = enrolledCourses.map((enrollment) => {
        // Extract the course from enrollment
        const course = enrollment.course || enrollment;
        const progress = enrollment.progress || { 
          lecturesCompleted: 0, 
          totalLectures: 0, 
          progressPercentage: 0 
        };
        
        return {
          course,
          progress
        };
      });
      
      console.log("Progress data:", progressData); // Debug log
      setEnrollmentsWithProgress(progressData);
    } catch (error) {
      console.error("Error fetching progress:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log("useEffect triggered - user:", user, "isAuthChecking:", isAuthChecking, "enrolledCourses:", enrolledCourses); // Debug log
    if (!isAuthChecking && user && enrolledCourses) {
      if (enrolledCourses.length > 0) {
        fetchEnrollmentsProgress();
      } else {
        setLoading(false);
      }
    } else if (!isAuthChecking && !user) {
      setLoading(false);
    }
  }, [user, isAuthChecking, enrolledCourses]);

  // Wait for auth check to complete before rendering
  if (!context) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  // Show loading state while checking authentication
  if (isAuthChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Verifying authentication...</p>
      </div>
    );
  }

  // Redirect to login if not authenticated (only after auth check is complete)
  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-xl text-gray-600 mb-4">Please login to view your enrollments</p>
        <button
          onClick={() => navigate('/login')}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Go to Login
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading enrollments...</p>
      </div>
    );
  }

  return (
    <>
      <div className='md:px-36 px-8 pt-10'>
        <h1 className='text-2xl font-semibold'>My Enrollments</h1>
        
        {enrollmentsWithProgress.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-600 mb-4">You haven't enrolled in any courses yet</p>
            <button
              onClick={() => navigate('/course-list')}
              className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
            >
              Browse Courses
            </button>
          </div>
        ) : (
          <table className='md:table-auto table-fixed w-full overflow-hidden border mt-10'>
            <thead className='text-gray-800 border-b border-gray-500/20 text-sm text-left max-sm:hidden'>
              <tr>
                <th className='px-4 py-3 font-semibold truncate'>Course</th>
                <th className='px-4 py-3 font-semibold truncate'>Duration</th>
                <th className='px-4 py-3 font-semibold truncate'>Completed</th>
                <th className='px-4 py-3 font-semibold truncate'>Status</th>
              </tr>
            </thead>
            <tbody className='text-gray-700'>
              {enrollmentsWithProgress.map((item, index) => {
                const { course, progress } = item;
                const progressPercent = progress.progressPercentage || 0;
                
                return (
                  <tr key={index} className='border-b border-gray-500/20'>
                    <td className='md:px-4 pl-2 md:pl-4 py-3 flex items-center space-x-3'>
                      <img src={course.courseThumbnail} alt="" className='w-14 sm:w-24 md:w-28' />
                      <div className='flex-1'>
                        <p className='mb-1 max-sm:text-sm'>{course.courseTitle}</p>
                        <Line strokeWidth={2} percent={progressPercent} className='bg-gray-300 rounded-full' />
                      </div>
                    </td>
                    <td className='px-4 py-3 max-sm:hidden'>
                      {calculateCourseDuration(course)}
                    </td>
                    <td className='px-4 py-3 max-sm:text-right'>
                      {progress.lecturesCompleted || 0} / {progress.totalLectures || 0} <span>Lectures</span>
                    </td>
                    <td className='px-4 py-3'>
                      <button 
                        className='px-3 sm:px-5 py-1.5 sm:py-2 bg-blue-600 max-sm:text-xs text-white cursor-pointer rounded hover:bg-blue-700'
                        onClick={() => navigate('/player/' + course._id)}
                      >
                        {progressPercent === 100 ? 'Completed' : 'Continue'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <Footer />
    </>
  );
}

export default MyEnrollments;

