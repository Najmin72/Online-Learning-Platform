import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import Loading from "../../components/student/Loading";
import { assets } from "../../assets/assets";
import humanizeDuration from "humanize-duration";
import Footer from "../../components/student/Footer";
import YouTube from 'react-youtube'
import api from "../../utils/api";

const CourseDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [openSections, setOpenSections] = useState({});
  const [isAlreadyEnrolled, setIsAlreadyEnrolled] = useState(false);
  const [playerData, setPlayerData] = useState(null)
  const [enrollLoading, setEnrollLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const {
    allCourses,
    calculateRating,
    calculateChapterTime,
    calculateCourseDuration,
    calculateNoOfLectures, currency, user
  } = useContext(AppContext);

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("=== CourseDetails: Fetching course ===");
      console.log("Course ID:", id);
      console.log("All courses in context:", allCourses?.length || 0);
      
      // First try to find in allCourses from context
      let findCourse = allCourses?.find((course) => course._id === id);
      
      // If not found in context, fetch directly from API
      if (!findCourse && id) {
        console.log("Course not found in context, fetching from API...");
        try {
          const response = await api.get(`/courses/${id}`);
          console.log("API Response:", response.data);
          if (response.data.success) {
            findCourse = response.data.data;
            console.log("✅ Course fetched from API:", findCourse?.courseTitle);
          }
        } catch (apiError) {
          console.error("❌ API Error:", apiError.response?.data || apiError.message);
          setError(apiError.response?.data?.message || "Failed to fetch course from server");
        }
      }
      
      if (findCourse) {
        setCourseData(findCourse);
        console.log("✅ Course data set successfully:", findCourse.courseTitle);
      } else {
        console.error("❌ Course not found with ID:", id);
        setError("Course not found");
      }
    } catch (error) {
      console.error("❌ Error in fetchCourseData:", error);
      setError(error.message || "An error occurred while loading the course");
    } finally {
      setLoading(false);
      console.log("=== CourseDetails: Fetch complete ===");
    }
  };

  // Check if user is already enrolled
  const checkEnrollmentStatus = async () => {
    if (!user) {
      setIsAlreadyEnrolled(false);
      return;
    }

    try {
      const response = await api.get(`/courses/${id}/check-enrollment`);
      setIsAlreadyEnrolled(response.data.isEnrolled);
    } catch (error) {
      console.log("Error checking enrollment:", error);
    }
  };

  // Handle enrollment
  const handleEnroll = async () => {
    if (!user) {
      alert("Please login to enroll in courses");
      return;
    }

    setEnrollLoading(true);
    try {
      const response = await api.post("/courses/enroll", { courseId: id });
      if (response.data.success) {
        alert("Successfully enrolled in the course!");
        setIsAlreadyEnrolled(true);
      }
    } catch (error) {
      if (error.response?.data?.message === "Already enrolled in this course") {
        setIsAlreadyEnrolled(true);
      } else {
        alert("Error enrolling in course: " + (error.response?.data?.message || error.message));
      }
    } finally {
      setEnrollLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchCourseData();
    }
  }, [allCourses, id]);

  useEffect(() => {
    if (courseData && user) {
      checkEnrollmentStatus();
    }
  }, [courseData, user]);

  const toggleSection = (index) => {
    setOpenSections((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const handleGoToCourse = () => {
    if (isAlreadyEnrolled) {
      navigate(`/player/${id}`);
    } else {
      alert("Please enroll first to access course content");
    }
  };

  // Extract YouTube video ID from URL
  const getYouTubeVideoId = (url) => {
    if (!url) return null;
    
    // Handle different YouTube URL formats
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[7].length === 11) ? match[7] : null;
  };

  return courseData ? (
    <>
      <div className="flex md:flex-row flex-col-reverse gap-10 relative items-start justify-between md:px-36 px-8 md:pt-30 pt-20 text-left">
        <div className="absolute top-0 left-0 w-full h-section-height -z-10 bg-gradient-to-b from-cyan-100/70"></div>
        <div className="max-w-xl z-10 text-gray-500">
          <h1 className="md:text-course-details-heading-large text-course-details-heading-large font-semibold text-gray-800">
            {courseData.courseTitle}
          </h1>
          <p
            className="pt-4 md:text-base text-sm"
            dangerouslySetInnerHTML={{
              __html: courseData.courseDescription.slice(0, 200),
            }}
          ></p>
          <div className="flex items-center space-x-2 pt-3 pb-1 text-sm">
            <p>{calculateRating(courseData)}</p>
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <img
                  className="w-3.5 h-3.5"
                  key={i}
                  src={
                    i < Math.floor(calculateRating(courseData))
                      ? assets.star
                      : assets.star_blank
                  }
                  alt=""
                />
              ))}
            </div>
            <p className="text-blue-600">
              ({courseData.courseRatings.length}
              {courseData.courseRatings.length > 1 ? " ratings" : " rating"})
            </p>

            <p>
              {courseData.enrolledStudents.length}
              {courseData.courseRatings.length > 1 ? " students" : " student"}
            </p>
          </div>
          <p className="text-sm">
            Course by
            <span className="text-blue-600 underline"> {courseData.instructor?.name || "Instructor"}</span>
          </p>
          <div className="pt-8 text-gray-800">
            <h2 className="text-xl font-semibold">Course Structure</h2>
            <div className="pt-5">
              {courseData.courseContent.map((chapter, index) => (
                <div
                  key={index}
                  className="border border-gray-300 bg-white mb-2 rounded-2xl"
                >
                  <div className="flex items-center justify-between px-4 py-3 cursor-pointer select-none">
                    <div
                      className="flex items-center gap-2"
                      onClick={() => toggleSection(index)}
                    >
                      <img
                        className={`transform transition-transform ${openSections[index] ? "rotate-180" : ""
                          }`}
                        src={assets.down_arrow_icon}
                        alt="arrow_icon"
                      />
                      <p className="font-medium md:text-base text-sm">
                        {chapter.chapterTitle}
                      </p>
                    </div>
                    <p className="text-sm md:text-base">
                      {chapter.chapterContent.length} lectures -{" "}
                      {calculateChapterTime(chapter)}
                    </p>
                  </div>
                  <div
                    className={`overflow-hidden transition-all duration-300 ${openSections[index] ? "max-h-96" : "max-h-0"
                      }`}
                  >
                    <ul className="list-disc md:pl-10 pl-4 pr-4 py-2 text-gray-600 border-t border-gray-600">
                      {chapter.chapterContent.map((lecture, i) => (
                        <li key={i} className="flex items-start gap-2 py-1">
                          <img
                            src={assets.play_icon}
                            alt="play icon"
                            className="w-4 h-4 mt-1"
                          />
                          <div className="flex items-center justify-between w-full text-gray-800 text-xs md:text-base">
                            <p>{lecture.lectureTitle}</p>
                            <div className="flex gap-2">
                              {lecture.lecturePreviewFree && lecture.lectureUrl && (
                                <p 
                                  onClick={() => {
                                    const videoId = getYouTubeVideoId(lecture.lectureUrl);
                                    if (videoId) {
                                      setPlayerData({ videoId });
                                    } else {
                                      console.error("Invalid YouTube URL:", lecture.lectureUrl);
                                    }
                                  }}
                                  className="text-blue-500 cursor-pointer hover:underline">
                                  Preview
                                </p>
                              )}
                              <p>
                                {humanizeDuration(
                                  lecture.lectureDuration * 60 * 1000,
                                  { units: ["h", "m"] }
                                )}
                              </p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="py-20 text-sm md:text-base text-gray-700">
            <div className="bg-white shadow-md rounded-2xl p-6 md:p-10 border border-gray-200">
              <h3 className="text-2xl font-semibold text-gray-800 mb-4 border-b pb-2">
                Course Description
              </h3>
              <div
                className="prose prose-sm md:prose-base max-w-none prose-blue"
                dangerouslySetInnerHTML={{
                  __html: courseData.courseDescription,
                }}
              ></div>
            </div>

          </div>
        </div>
        <div className="max-w-course-card z-10 shadow-custom-card rounded-t md:rounded-none overflow-hidden bg-white min-w-[300px] sm:min-w-[420px]">

          {
            playerData ? (
              <div className="relative">
                <YouTube videoId={playerData.videoId} opts={{ playerVars: { autoplay: 1 } }} iframeClassName="w-full aspect-video" />
                <button
                  onClick={() => setPlayerData(null)}
                  className="absolute top-2 right-2 bg-black/70 text-white rounded-full p-2 hover:bg-black/90 transition"
                  title="Close preview"
                >
                  <img src={assets.cross_icon} alt="close" className="w-4 h-4 invert" />
                </button>
              </div>
            ) : (
              <img src={courseData.courseThumbnail} alt="" />
            )
          }

          <div className="p-5">
            <div className="flex items-center gap-2">

              <img className="w-3.5" src={assets.time_left_clock_icon} alt="time_left_clock_icon" />


              <p className="text-red-500"><span className="font-medium">5 days</span>left at the price!</p>
            </div>
            <div className="flex gap-3 items-center pt-2">
              <p className="text-gray-800 nd:text-4xl text-2xl font-semibold">{currency}{(courseData.coursePrice - courseData.discount * courseData.coursePrice / 100).toFixed(2)}</p>
              <p className="nd:text-lg text-gray-500 line-through">{currency}{courseData.coursePrice}</p>
              <p className="md:text-lg text-gray-500">{courseData.discount}% off</p>
            </div>

            <div className="flex items-center text-sm md:text-default gap-4 pt-2 md:pt-4 text-gray-500">
              <div className="flex items-center gap-1">
                <img src={assets.star} alt="star icon" />
                <p>{calculateRating(courseData)}</p>
              </div>
              <div className="h-4 w-px bg-gray-500/40"></div>
              <div className="flex items-center gap-1">
                <img src={assets.time_clock_icon} alt="time clock icon" />
                <p>{calculateCourseDuration(courseData)}</p>
              </div>
              <div className="h-4 w-px bg-gray-500/40"></div>
              <div className="flex items-center gap-1">
                <img src={assets.lesson_icon} alt="lessons icon" />
                <p>{calculateNoOfLectures(courseData)} lessons</p>
              </div>
            </div>

            <button
              onClick={handleEnroll}
              disabled={isAlreadyEnrolled || enrollLoading}
              className="md:mt-6 mt-4 w-full py-3 rounded-2xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
            >
              {enrollLoading ? 'Enrolling...' : isAlreadyEnrolled ? 'Already Enrolled' : 'Enroll Now'}
            </button>

            {isAlreadyEnrolled && (
              <button
                onClick={handleGoToCourse}
                className="mt-3 w-full py-3 rounded-2xl bg-green-600 text-white font-medium hover:bg-green-700 transition"
              >
                Go to Course
              </button>
            )}

            <div className="pt-6">
              <p className="md:text-xl text-lg font-medium text-gray-800">What's in the course?</p>
              <ul className="ml-4 pt-2 text-sm md:text-default list-disc text-gray-500">
                <li>Lifetime access with free updates.</li>
                <li>Step-by-step, hands-on project guidance.</li>
                <li>Downloadable resources and source code.</li>
                <li>Quizzes to test your knowledge.</li>
                <li>Certificate of completion.</li>
                <li>Quizzes to test your knowledge.</li>
              </ul>
            </div>

          </div>
        </div>
      </div>
      <Footer />
    </>
  ) : loading ? (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loading />
        <p className="text-sm text-gray-500 mt-4">Loading course details...</p>
      </div>
    </div>
  ) : error ? (
    <div className="min-h-screen flex flex-col items-center justify-center px-8">
      <h2 className="text-2xl font-semibold text-red-600 mb-4">Error Loading Course</h2>
      <p className="text-gray-600 mb-2">{error}</p>
      <p className="text-sm text-gray-500 mb-6">Course ID: {id}</p>
      <div className="flex gap-4">
        <button
          onClick={() => window.location.reload()}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Retry
        </button>
        <button
          onClick={() => navigate('/course-list')}
          className="bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700"
        >
          Browse All Courses
        </button>
      </div>
      <div className="mt-8 p-4 bg-gray-100 rounded max-w-2xl">
        <p className="text-xs text-gray-600 mb-2">Debug Info:</p>
        <p className="text-xs text-gray-500">Open browser console (F12) for detailed logs</p>
      </div>
    </div>
  ) : (
    <div className="min-h-screen flex flex-col items-center justify-center px-8">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">Course Not Found</h2>
      <p className="text-gray-600 mb-2">The course you're looking for doesn't exist or has been removed.</p>
      <p className="text-sm text-gray-500 mb-6">Course ID: {id}</p>
      <button
        onClick={() => navigate('/course-list')}
        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
      >
        Browse All Courses
      </button>
    </div>
  );
};

export default CourseDetails;
