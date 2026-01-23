import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import Loading from "../../components/student/Loading";
import { assets } from "../../assets/assets";
import humanizeDuration from "humanize-duration";
import Footer from "../../components/student/Footer";
import YouTube from 'react-youtube'
import api from "../../utils/api";
import PaymentModal from "../../components/PaymentModal";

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
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [userRating, setUserRating] = useState(null);
  const [ratingForm, setRatingForm] = useState({ rating: 0, comment: "" });
  const [submitingRating, setSubmitingRating] = useState(false);
  const [quizzes, setQuizzes] = useState([]);
  const [quizAttempts, setQuizAttempts] = useState({});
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
      
      // If enrolled, fetch user's rating
      if (response.data.isEnrolled) {
        fetchUserRating();
      }
    } catch (error) {
      console.log("Error checking enrollment:", error);
    }
  };

  // Fetch user's rating for this course
  const fetchUserRating = async () => {
    try {
      const response = await api.get(`/courses/${id}/user-rating`);
      if (response.data.success && response.data.data) {
        setUserRating(response.data.data);
        setRatingForm({
          rating: response.data.data.rating,
          comment: response.data.data.comment || "",
        });
      }
    } catch (error) {
      console.log("Error fetching user rating:", error);
    }
  };

  const fetchQuizzes = async () => {
    if (!isAlreadyEnrolled) return;
    try {
      const response = await api.get(`/quizzes/course/${id}`);
      if (response.data.success) {
        setQuizzes(response.data.data);
        // Fetch attempts for each quiz
        response.data.data.forEach((quiz) => {
          fetchQuizAttempts(quiz._id);
        });
      }
    } catch (error) {
      console.error("Error fetching quizzes:", error);
    }
  };

  const fetchQuizAttempts = async (quizId) => {
    try {
      const response = await api.get(`/quizzes/${quizId}/my-attempts`);
      if (response.data.success) {
        setQuizAttempts((prev) => ({
          ...prev,
          [quizId]: response.data.data,
        }));
      }
    } catch (error) {
      console.error("Error fetching attempts:", error);
    }
  };

  const getBestAttempt = (quizId) => {
    const attempts = quizAttempts[quizId] || [];
    if (attempts.length === 0) return null;
    return attempts.reduce((best, current) =>
      current.percentage > best.percentage ? current : best
    );
  };

  // Submit or update rating
  const handleSubmitRating = async () => {
    if (ratingForm.rating === 0) {
      alert("Please select a rating");
      return;
    }

    setSubmitingRating(true);
    try {
      const response = await api.post("/courses/rate", {
        courseId: id,
        rating: ratingForm.rating,
        comment: ratingForm.comment,
      });

      if (response.data.success) {
        alert(userRating ? "Rating updated successfully!" : "Rating submitted successfully!");
        setUserRating({ rating: ratingForm.rating, comment: ratingForm.comment });
        setShowRatingModal(false);
        // Refresh course data to show updated ratings
        fetchCourseData();
      }
    } catch (error) {
      alert("Error submitting rating: " + (error.response?.data?.message || error.message));
    } finally {
      setSubmitingRating(false);
    }
  };

  // Handle enrollment
  const handleEnroll = async () => {
    if (!user) {
      alert("Please login to enroll in courses");
      navigate('/login');
      return;
    }

    // Check if user is a student
    if (user.role !== 'student') {
      alert("Only students can enroll in courses");
      return;
    }

    // Show payment modal
    setShowPaymentModal(true);
  };

  // Handle payment submission
  const handlePaymentSubmit = async (transactionId) => {
    setEnrollLoading(true);
    try {
      const response = await api.post("/courses/enroll", { 
        courseId: id,
        transactionId: transactionId 
      });
      if (response.data.success) {
        setShowPaymentModal(false);
        alert("Payment submitted successfully! Your enrollment will be verified within 24 hours.");
        setIsAlreadyEnrolled(true);
      }
    } catch (error) {
      if (error.response?.data?.message === "Already enrolled in this course") {
        setIsAlreadyEnrolled(true);
        setShowPaymentModal(false);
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

  useEffect(() => {
    if (isAlreadyEnrolled && id) {
      fetchQuizzes();
    }
  }, [isAlreadyEnrolled, id]);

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

  // Check if video is local upload
  const isLocalVideo = (url) => {
    if (!url) return false;
    return url.includes('/uploads/videos/') || url.startsWith('http://localhost:4000/uploads/videos/');
  };

  return courseData ? (
    <>
      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSubmit={handlePaymentSubmit}
        courseName={courseData.courseTitle}
        coursePrice={courseData.coursePrice}
      />
      
      <div className="flex md:flex-row flex-col-reverse gap-10 relative items-start justify-between md:px-36 px-8 md:pt-30 pt-20 text-left">
        <div className="absolute top-0 left-0 w-full h-section-height -z-10 bg-gradient-to-b from-cyan-100/70"></div>
        <div className="max-w-xl z-10 text-gray-500">
          <h1 className="md:text-course-details-heading-large text-course-details-heading-large font-semibold text-gray-800">
            {courseData.courseTitle}
          </h1>
          <p
            className="pt-4 md:text-base text-sm ql-editor-preview"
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
                                    if (isLocalVideo(lecture.lectureUrl)) {
                                      // Local video
                                      setPlayerData({ 
                                        videoUrl: lecture.lectureUrl,
                                        isLocal: true
                                      });
                                    } else {
                                      // YouTube video
                                      const videoId = getYouTubeVideoId(lecture.lectureUrl);
                                      if (videoId) {
                                        setPlayerData({ 
                                          videoId,
                                          isLocal: false
                                        });
                                      } else {
                                        console.error("Invalid YouTube URL:", lecture.lectureUrl);
                                      }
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
                className="ql-editor prose prose-sm md:prose-base max-w-none prose-blue"
                dangerouslySetInnerHTML={{
                  __html: courseData.courseDescription,
                }}
              ></div>
            </div>

            {/* Rating Section - Only show for enrolled students */}
            {isAlreadyEnrolled && (
              <div className="bg-white shadow-md rounded-2xl p-6 md:p-10 border border-gray-200 mt-6">
                <h3 className="text-2xl font-semibold text-gray-800 mb-4 border-b pb-2">
                  Your Rating
                </h3>
                {userRating ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <p className="text-gray-600">Your rating:</p>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <img
                            key={i}
                            src={i < userRating.rating ? assets.star : assets.star_blank}
                            alt="star"
                            className="w-5 h-5"
                          />
                        ))}
                      </div>
                      <span className="text-gray-700 font-medium">({userRating.rating}/5)</span>
                    </div>
                    {userRating.comment && (
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-gray-700 italic">"{userRating.comment}"</p>
                      </div>
                    )}
                    <button
                      onClick={() => setShowRatingModal(true)}
                      className="mt-3 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      Edit Rating
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-gray-600 mb-4">You haven't rated this course yet</p>
                    <button
                      onClick={() => setShowRatingModal(true)}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      Rate This Course
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Quizzes Section - Only show for enrolled students */}
            {isAlreadyEnrolled && quizzes && quizzes.length > 0 && (
              <div className="bg-white shadow-md rounded-2xl p-6 md:p-10 border border-gray-200 mt-6">
                <h3 className="text-2xl font-semibold text-gray-800 mb-4 border-b pb-2">
                  Course Quizzes
                </h3>
                <div className="space-y-4">
                  {quizzes.map((quiz) => {
                    const bestAttempt = getBestAttempt(quiz._id);
                    const attempts = quizAttempts[quiz._id] || [];

                    return (
                      <div key={quiz._id} className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="text-xl font-semibold text-gray-900 mb-2">{quiz.quizTitle}</h4>
                            <p className="text-gray-600 mb-3">{quiz.quizDescription}</p>
                            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                                <span className="font-medium">{quiz.questions?.length}</span> Questions
                              </span>
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="font-medium">{quiz.duration}</span> min
                              </span>
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Passing: <span className="font-medium">{quiz.passingScore}%</span>
                              </span>
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                <span className="font-medium">{attempts.length}</span> Attempts
                              </span>
                            </div>
                          </div>
                        </div>

                        {bestAttempt && (
                          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 mb-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <span className="text-sm text-gray-600">Your Best Score:</span>
                                <span className="text-2xl font-bold text-gray-900">
                                  {bestAttempt.percentage.toFixed(1)}%
                                </span>
                                <span
                                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                    bestAttempt.passed
                                      ? "bg-green-100 text-green-800"
                                      : "bg-red-100 text-red-800"
                                  }`}
                                >
                                  {bestAttempt.passed ? "✓ Passed" : "✗ Failed"}
                                </span>
                              </div>
                              <button
                                onClick={() => navigate(`/student/quiz-results/${quiz._id}`)}
                                className="text-sm text-blue-600 hover:text-blue-800 underline"
                              >
                                View All Attempts
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="flex gap-3">
                          <button
                            onClick={() => navigate(`/student/quiz/${quiz._id}`)}
                            className="flex-1 py-3 px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium"
                          >
                            {attempts.length > 0 ? "Retake Quiz" : "Start Quiz"}
                          </button>
                          {attempts.length > 0 && (
                            <button
                              onClick={() => navigate(`/student/quiz-results/${quiz._id}`)}
                              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium"
                            >
                              View Results
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* All Ratings Section */}
            {courseData.courseRatings && courseData.courseRatings.length > 0 && (
              <div className="bg-white shadow-md rounded-2xl p-6 md:p-10 border border-gray-200 mt-6">
                <h3 className="text-2xl font-semibold text-gray-800 mb-4 border-b pb-2">
                  Student Reviews ({courseData.courseRatings.length})
                </h3>
                <div className="space-y-4">
                  {courseData.courseRatings.map((review, index) => (
                    <div key={index} className="border-b border-gray-200 pb-4 last:border-b-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <img
                              key={i}
                              src={i < review.rating ? assets.star : assets.star_blank}
                              alt="star"
                              className="w-4 h-4"
                            />
                          ))}
                        </div>
                        <span className="text-gray-600 text-sm">({review.rating}/5)</span>
                      </div>
                      {review.comment && (
                        <p className="text-gray-700 text-sm md:text-base">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="max-w-course-card z-10 shadow-custom-card rounded-t md:rounded-none overflow-hidden bg-white min-w-[300px] sm:min-w-[420px]">

          {
            playerData ? (
              <div className="relative">
                {playerData.isLocal ? (
                  // Local uploaded video
                  <video 
                    src={playerData.videoUrl} 
                    controls 
                    autoPlay
                    className="w-full aspect-video bg-black"
                  >
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  // YouTube video
                  <YouTube videoId={playerData.videoId} opts={{ playerVars: { autoplay: 1 } }} iframeClassName="w-full aspect-video" />
                )}
                <button
                  onClick={() => setPlayerData(null)}
                  className="absolute top-2 right-2 bg-black/70 text-white rounded-full p-2 hover:bg-black/90 transition z-10"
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

            {/* Enroll Button - Only show for students */}
            {user && user.role === 'student' && (
              <>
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
              </>
            )}

            {/* Message for non-students */}
            {user && user.role !== 'student' && (
              <div className="md:mt-6 mt-4 w-full py-3 px-4 rounded-2xl bg-gray-100 text-gray-600 text-center border border-gray-300">
                Need student account to enroll.
              </div>
            )}

            {/* Message for non-logged in users */}
            {!user && (
              <button
                onClick={() => {
                  alert("Please login as a student to enroll in courses");
                  navigate('/login');
                }}
                className="md:mt-6 mt-4 w-full py-3 rounded-2xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
              >
                Login to Enroll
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

      {/* Rating Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-semibold mb-4">
              {userRating ? "Update Your Rating" : "Rate This Course"}
            </h3>
            
            <div className="space-y-4">
              {/* Star Rating */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Select Rating</p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRatingForm({ ...ratingForm, rating: star })}
                      className="focus:outline-none transform hover:scale-110 transition"
                    >
                      <img
                        src={star <= ratingForm.rating ? assets.star : assets.star_blank}
                        alt={`${star} star`}
                        className="w-8 h-8 cursor-pointer"
                      />
                    </button>
                  ))}
                </div>
                {ratingForm.rating > 0 && (
                  <p className="text-sm text-gray-600 mt-1">
                    {ratingForm.rating} out of 5 stars
                  </p>
                )}
              </div>

              {/* Comment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Review (Optional)
                </label>
                <textarea
                  value={ratingForm.comment}
                  onChange={(e) => setRatingForm({ ...ratingForm, comment: e.target.value })}
                  placeholder="Share your experience with this course..."
                  className="w-full border rounded-lg px-3 py-2 text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows="4"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleSubmitRating}
                  disabled={submitingRating || ratingForm.rating === 0}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                >
                  {submitingRating ? "Submitting..." : userRating ? "Update Rating" : "Submit Rating"}
                </button>
                <button
                  onClick={() => {
                    setShowRatingModal(false);
                    if (userRating) {
                      setRatingForm({ rating: userRating.rating, comment: userRating.comment || "" });
                    } else {
                      setRatingForm({ rating: 0, comment: "" });
                    }
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
