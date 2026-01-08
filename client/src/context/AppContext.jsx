import { createContext, useEffect, useState } from "react";
import humanizeDuration from "humanize-duration";
import api from "../utils/api";

export const AppContext = createContext();

export const AppContextProvider = (props) => {
  const currency = import.meta.env.VITE_CURRENCY;

  const [user, setUser] = useState(null);
  const [allCourses, setAllCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  // Load user from localStorage and verify with backend on mount
  useEffect(() => {
    const verifyAuth = async () => {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        try {
          // Verify the cookie is still valid by making an authenticated request
          const response = await api.get('/auth/me');
          if (response.data.success) {
            setUser(response.data.user);
          } else {
            // Cookie invalid, clear localStorage
            localStorage.removeItem('user');
            setUser(null);
          }
        } catch (error) {
          // Cookie expired or invalid, clear localStorage
          console.log('Auth verification failed, clearing session');
          localStorage.removeItem('user');
          setUser(null);
        }
      }
      setIsAuthChecking(false);
    };

    verifyAuth();
  }, []);

  const fetchAllCourses = async () => {
    try {
      console.log("Fetching courses from database...");
      const response = await api.get("/courses");
      console.log("API Response:", response.data);
      
      if (response.data.success && response.data.data) {
        console.log(`✅ Loaded ${response.data.data.length} courses from database`);
        setAllCourses(response.data.data);
      } else {
        console.warn("No courses found in database");
        setAllCourses([]);
      }
    } catch (error) {
      console.error("❌ Error fetching courses from database:", error);
      console.error("Error details:", error.response?.data || error.message);
      setAllCourses([]);
    }
  };

  const calculateRating = (course) => {
    if (!course.courseRatings || course.courseRatings.length === 0) {
      return 0;
    }
    let totalRating = 0;
    course.courseRatings.forEach((rating) => {
      totalRating += rating.rating;
    });
    return totalRating / course.courseRatings.length;
  };

  const calculateChapterTime = (chapter) => {
    if (!chapter || !chapter.chapterContent) return "0m";
    let time = 0;
    chapter.chapterContent.map((lecture) => (time += lecture.lectureDuration || 0));
    return humanizeDuration(time * 60 * 1000, { units: ["h", "m"] });
  };

  const calculateCourseDuration = (course) => {
    if (!course || !course.courseContent) return "0m";
    let time = 0;
    course.courseContent.map((chapter) =>
      chapter.chapterContent.map((lecture) => (time += lecture.lectureDuration || 0))
    );
    return humanizeDuration(time * 60 * 1000, { units: ["h", "m"] });
  };
  const calculateNoOfLectures = (course) => {
    if (!course || !course.courseContent) return 0;
    let totalLectures = 0;
    course.courseContent.forEach((chapter) => {
      if (Array.isArray(chapter.chapterContent)) {
        totalLectures += chapter.chapterContent.length;
      }
    });
    return totalLectures;
  };

  const fetchUserEnrolledCourses = async () => {
    if (!user) {
      console.log("No user, clearing enrolled courses");
      setEnrolledCourses([]);
      return;
    }
    
    try {
      console.log("Fetching enrolled courses for user:", user._id);
      const response = await api.get("/courses/user/enrollments");
      console.log("Enrolled courses response:", response.data);
      if (response.data.success && response.data.data) {
        setEnrolledCourses(response.data.data);
        console.log("Set enrolled courses:", response.data.data.length, "courses");
      } else {
        setEnrolledCourses([]);
        console.log("No enrolled courses data in response");
      }
    } catch (error) {
      console.error("Error fetching enrolled courses:", error);
      setEnrolledCourses([]);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setEnrolledCourses([]);
  };

  useEffect(() => {
    try {
      // Fetch all courses on mount
      fetchAllCourses();
      
      // Fetch enrolled courses if user is logged in
      console.log("AppContext useEffect - user changed:", user ? user._id : "no user");
      if (user) {
        fetchUserEnrolledCourses();
      } else {
        setEnrolledCourses([]);
      }
    } catch (error) {
      console.error("Error initializing courses:", error);
    }
  }, [user]);

  const value = {
    user,
    setUser,
    logout,
    currency,
    allCourses,
    calculateRating,
    calculateChapterTime,
    calculateCourseDuration,
    calculateNoOfLectures,
    enrolledCourses,
    fetchUserEnrolledCourses,
    isAuthChecking,
  };

  return (
    <AppContext.Provider value={value}>{props.children}</AppContext.Provider>
  );
};
