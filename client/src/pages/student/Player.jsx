import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppContext } from '../../context/AppContext';
import { assets } from '../../assets/assets';
import humanizeDuration from "humanize-duration";
import api from "../../utils/api";
import { toast } from "react-toastify";
import Footer from '../../components/student/Footer';

const Player = () => {
  const navigate = useNavigate();
  const { enrolledCourses, calculateChapterTime, user } = useContext(AppContext);
  const { courseId } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [openSections, setOpenSections] = useState({});
  const [playerData, setPlayerData] = useState(null);
  const [completedLectures, setCompletedLectures] = useState([]);
  const [progress, setProgress] = useState({ lecturesCompleted: 0, totalLectures: 0, progressPercentage: 0 });
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [userRating, setUserRating] = useState(null);
  const [ratingForm, setRatingForm] = useState({ rating: 0, comment: "" });
  const [submitingRating, setSubmitingRating] = useState(false);

  const getCourseData = async () => {
    try {
      // Get full course content
      const response = await api.get(`/courses/${courseId}/content`);
      if (response.data.success) {
        setCourseData(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching course:", error);
      toast.error("Failed to load course content");
    }
  };

  const fetchProgress = async () => {
    try {
      const response = await api.get(`/enrollments/progress/${courseId}`);
      if (response.data.success) {
        setProgress(response.data.data.progress);
        setCompletedLectures(response.data.data.progress.completedLectures || []);
      }
    } catch (error) {
      console.error("Error fetching progress:", error);
    }
  };

  const fetchUserRating = async () => {
    try {
      const response = await api.get(`/courses/${courseId}/user-rating`);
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

  const handleSubmitRating = async () => {
    if (ratingForm.rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    setSubmitingRating(true);
    try {
      const response = await api.post("/courses/rate", {
        courseId,
        rating: ratingForm.rating,
        comment: ratingForm.comment,
      });

      if (response.data.success) {
        toast.success(userRating ? "Rating updated successfully!" : "Rating submitted successfully!");
        setUserRating({ rating: ratingForm.rating, comment: ratingForm.comment });
        setShowRatingModal(false);
        getCourseData();
      }
    } catch (error) {
      toast.error("Error submitting rating: " + (error.response?.data?.message || error.message));
    } finally {
      setSubmitingRating(false);
    }
  };

  const isLectureCompleted = (chapterIndex, lectureIndex) => {
    return completedLectures.some(
      (lecture) => lecture.chapterIndex === chapterIndex && lecture.lectureIndex === lectureIndex
    );
  };

  const toggleLectureComplete = async (chapterIndex, lectureIndex) => {
    const isCompleted = isLectureCompleted(chapterIndex, lectureIndex);
    
    try {
      if (isCompleted) {
        await api.post("/enrollments/mark-incomplete", {
          courseId,
          chapterIndex,
          lectureIndex,
        });
        setCompletedLectures(
          completedLectures.filter(
            (lecture) => !(lecture.chapterIndex === chapterIndex && lecture.lectureIndex === lectureIndex)
          )
        );
        toast.success("Marked as incomplete");
      } else {
        const response = await api.post("/enrollments/mark-complete", {
          courseId,
          chapterIndex,
          lectureIndex,
        });
        setCompletedLectures(response.data.data.completedLectures);
        setProgress(response.data.data);
        toast.success("Lecture completed!");
      }
      fetchProgress();
    } catch (error) {
      console.error("Error toggling completion:", error);
      toast.error(error.response?.data?.message || "Failed to update progress");
    }
  };

  const getYouTubeVideoId = (url) => {
    if (!url) return null;
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[7].length === 11) ? match[7] : null;
  };

  const playLecture = (lecture, chapterIndex, lectureIndex) => {
    setPlayerData({
      ...lecture,
      chapterIndex,
      lectureIndex,
    });
  };

   const toggleSection = (index) => {
    setOpenSections((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  useEffect(() => {
    if (courseId && user) {
      getCourseData();
      fetchProgress();
      fetchUserRating();
    }
  }, [courseId, user]);

  if (!courseData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading course...</p>
      </div>
    );
  }
  
  return (
    <>
    <div className='p-4 sm:p-10 flex flex-col md:grid md:grid-cols-2 gap-10 md:px-36'>
       {/* Left column - Course Structure */}
       <div className='text-gray-800'>
        <div className="mb-4">
          <h2 className='text-xl font-semibold'>{courseData.courseTitle}</h2>
          <div className="mt-2 bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${progress.progressPercentage || 0}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            {progress.lecturesCompleted || 0} / {progress.totalLectures || 0} lectures completed ({progress.progressPercentage || 0}%)
          </p>
        </div>

        <h3 className='text-lg font-semibold mb-3'>Course Content</h3>

        <div className="space-y-2">
                      {courseData.courseContent.map((chapter, chapterIndex) => (
                        <div
                          key={chapterIndex}
                          className="border border-gray-300 bg-white rounded-lg overflow-hidden"
                        >
                          <div className="flex items-center justify-between px-4 py-3 cursor-pointer select-none bg-gray-50">
                            <div
                              className="flex items-center gap-2"
                              onClick={() => toggleSection(chapterIndex)}
                            >
                              <img
                                className={`transform transition-transform w-4 h-4 ${
                                  openSections[chapterIndex] ? "rotate-180" : ""
                                }`}
                                src={assets.down_arrow_icon}
                                alt="arrow_icon"
                              />
                              <p className="font-medium md:text-base text-sm">
                                {chapter.chapterTitle}
                              </p>
                            </div>
                            <p className="text-sm md:text-base text-gray-600">
                              {chapter.chapterContent.length} lectures
                            </p>
                          </div>
                          <div
                            className={`overflow-hidden transition-all duration-300 ${
                              openSections[chapterIndex] ? "max-h-[1000px]" : "max-h-0"
                            }`}
                          >
                            <ul className="p-4 space-y-2">
                              {chapter.chapterContent.map((lecture, lectureIndex) => {
                                const isCompleted = isLectureCompleted(chapterIndex, lectureIndex);
                                return (
                                  <li key={lectureIndex} className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded">
                                    <button
                                      onClick={() => toggleLectureComplete(chapterIndex, lectureIndex)}
                                      className="mt-1"
                                    >
                                      <img
                                        src={isCompleted ? assets.blue_tick_icon : assets.play_icon}
                                        alt={isCompleted ? "completed" : "play"}
                                        className="w-5 h-5"
                                      />
                                    </button>
                                    <div className="flex-1">
                                      <div className="flex items-center justify-between">
                                        <p className={`text-sm md:text-base ${isCompleted ? 'text-green-600 font-medium' : 'text-gray-800'}`}>
                                          {lecture.lectureTitle}
                                        </p>
                                        <button
                                          onClick={() => playLecture(lecture, chapterIndex, lectureIndex)}
                                          className="text-blue-600 text-sm hover:underline"
                                        >
                                          Watch
                                        </button>
                                      </div>
                                      <p className="text-xs text-gray-500">
                                        {humanizeDuration(lecture.lectureDuration * 60 * 1000, { units: ["h", "m"] })}
                                      </p>
                                    </div>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </div>
                      ))}
                    </div>

        {/* PDFs Section */}
        {courseData.coursePdfs && courseData.coursePdfs.length > 0 && (
          <div className="mt-6">
            <h3 className='text-lg font-semibold mb-3'>Course Materials</h3>
            <div className="space-y-2">
              {courseData.coursePdfs.map((pdf, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white border rounded-lg">
                  <div className="flex items-center gap-3">
                    <img src={assets.file_upload_icon} alt="pdf" className="w-6 h-6" />
                    <span className="text-sm font-medium">{pdf.pdfTitle}</span>
                  </div>
                  <a
                    href={pdf.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 text-sm hover:underline"
                  >
                    View
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Rate Course Section */}
        <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
          <h3 className='text-lg font-semibold mb-2'>Rate This Course</h3>
          {userRating ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <img
                      key={i}
                      src={i < userRating.rating ? assets.star : assets.star_blank}
                      alt="star"
                      className="w-4 h-4"
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600">Your rating</span>
              </div>
              <button
                onClick={() => setShowRatingModal(true)}
                className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
              >
                Update Rating
              </button>
            </div>
          ) : (
            <div>
              <p className="text-sm text-gray-600 mb-3">Share your experience with other students</p>
              <button
                onClick={() => setShowRatingModal(true)}
                className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Rate Now
              </button>
            </div>
          )}
        </div>
       </div>
       
       {/* Right column - Video Player */}
       <div className='sticky top-4 h-fit'>
        {playerData ? (
          <div className="bg-white border rounded-lg overflow-hidden">
            <div className="aspect-video bg-black">
              {getYouTubeVideoId(playerData.lectureUrl) ? (
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${getYouTubeVideoId(playerData.lectureUrl)}`}
                  title={playerData.lectureTitle}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                <div className="flex items-center justify-center h-full text-white">
                  Invalid video URL
                </div>
              )}
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-lg">{playerData.lectureTitle}</h3>
              <p className="text-sm text-gray-600 mt-1">
                Chapter {playerData.chapterIndex + 1} - Lecture {playerData.lectureIndex + 1}
              </p>
              <button
                onClick={() => toggleLectureComplete(playerData.chapterIndex, playerData.lectureIndex)}
                className={`mt-4 w-full py-2 rounded ${
                  isLectureCompleted(playerData.chapterIndex, playerData.lectureIndex)
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-blue-600 hover:bg-blue-700'
                } text-white transition`}
              >
                {isLectureCompleted(playerData.chapterIndex, playerData.lectureIndex)
                  ? '✓ Completed'
                  : 'Mark as Complete'}
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white border rounded-lg p-8 text-center">
            <img src={assets.play_icon} alt="play" className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-gray-600">Select a lecture to start watching</p>
          </div>
        )}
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

    <Footer/>
    </>
  )
}

export default Player