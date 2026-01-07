import { createContext, useEffect, useState } from "react";
import { dummyCourses } from "../assets/assets";
import { useNavigate } from "react-router-dom";
import humanizeDuration from "humanize-duration";
import api from "../utils/api";

export const AppContext = createContext();

export const AppContextProvider = (props) => {
  const currency = import.meta.env.VITE_CURRENCY;
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [allCourses, setAllCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const fetchAllCourses = async () => {
    try {
      // Try API first, fallback to dummy data
      try {
        const response = await api.get("/courses");
        if (response.data.data && response.data.data.length > 0) {
          setAllCourses(response.data.data);
          return;
        }
      } catch (apiError) {
        console.log("API courses not available, using dummy data");
      }
      // Fallback to dummy data
      setAllCourses(dummyCourses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      setAllCourses(dummyCourses);
    }
  };

  const calculateRating = (course) => {
    if (course.courseRatings.length === 0) {
      return 0;
    }
    let totalRating = 0;
    course.courseRatings.forEach((rating) => {
      totalRating += rating.rating;
    });
    return totalRating / course.courseRatings.length;
  };

  const calculateChapterTime = (chapter) => {
    let time = 0;
    chapter.chapterContent.map((lecture) => (time += lecture.lectureDuration));
    return humanizeDuration(time * 60 * 1000, { units: ["h", "m"] });
  };

  const calculateCourseDuration = (course) => {
    let time = 0;
    course.courseContent.map((chapter) =>
      chapter.chapterContent.map((lecture) => (time += lecture.lectureDuration))
    );
    return humanizeDuration(time * 60 * 1000, { units: ["h", "m"] });
  };
  const calculateNoOfLectures = (course) => {
    let totalLectures = 0;
    course.courseContent.forEach((chapter) => {
      if (Array.isArray(chapter.chapterContent)) {
        totalLectures += chapter.chapterContent.length;
      }
    });
    return totalLectures;
  };

  const fetchUserEnrolledCourses = async () => {
    try {
      // Keep original behavior: use dummy data for enrolled courses
      setEnrolledCourses(dummyCourses);
    } catch (error) {
      console.error("Error fetching enrolled courses:", error);
      setEnrolledCourses([]);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setEnrolledCourses([]);
    navigate('/login');
  };

  useEffect(() => {
    try {
      // Original: fetch both course lists on mount (using dummy data)
      fetchAllCourses();
      fetchUserEnrolledCourses();
    } catch (error) {
      console.error("Error initializing courses:", error);
    }
  }, []);

  const value = {
    user,
    setUser,
    logout,
    currency,
    allCourses,
    navigate,
    calculateRating,
    calculateChapterTime,
    calculateCourseDuration,
    calculateNoOfLectures,
    enrolledCourses,
    fetchUserEnrolledCourses,
  };

  return (
    <AppContext.Provider value={value}>{props.children}</AppContext.Provider>
  );
};
