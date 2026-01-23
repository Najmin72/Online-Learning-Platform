import React, { useEffect, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import axios from "axios";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import AccountStatusCheck from "./components/AccountStatusCheck";
import Home from "./pages/student/Home";
import CoursesList from "./pages/student/CoursesList";
import CourseDetails from "./pages/student/CourseDetails";
import MyEnrollments from "./pages/student/MyEnrollments";
import Player from "./pages/student/Player";
import Loading from "./pages/student/Loading";
import Profile from "./pages/student/Profile";
import CourseDocs from "./pages/CourseDocs";
import CourseQuiz from "./pages/CourseQuiz";
import CourseQuizzes from "./pages/student/CourseQuizzes";
import TakeQuiz from "./pages/student/TakeQuiz";
import QuizResult from "./pages/student/QuizResult";
import QuizResults from "./pages/student/QuizResults";
import CourseAssignments from "./pages/student/CourseAssignments";

import Educator from "./pages/educator/Educator";
import Dashboard from "./pages/educator/Dashboard";
import AddCourses from "./pages/educator/AddCourses";
import MyCourses from "./pages/educator/MyCourses";
import ManageCourse from "./pages/educator/ManageCourse";
import StudentsEnrolled from "./pages/educator/StudentsEnrolled";
import ManageQuizzes from "./pages/educator/ManageQuizzes";
import QuizAttempts from "./pages/educator/QuizAttempts";
import ManageAssignments from "./pages/educator/ManageAssignments";

import Admin from "./pages/admin/Admin";

import Login from "./components/Login";
import Signup from "./components/Signup";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import ContactUs from "./pages/student/ContactUs";
import Privacy from "./pages/student/Privacy";
import TermsOfService from "./pages/student/TermsOfService";

const App = () => {
  const location = useLocation();
  const [data, setData] = useState(null);

  const getData = async () => {
    try {
      const res = await axios.get("http://localhost:4000/");
      setData(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  return (
    <>
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      <Routes location={location} key={location.pathname}>

      <Route element={<AppLayout />}>
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/privacy-policy" element={<Privacy />} />
        <Route path="/terms" element={<TermsOfService />} />

        <Route path="/" element={<Home />} />
        <Route path="/course-list" element={<CoursesList />} />
        <Route path="/course-list/:keyword" element={<CoursesList />} />
        <Route path="/course/:id" element={<CourseDetails />} />
        <Route path="/my-enrollments" element={
          <AccountStatusCheck>
            <MyEnrollments />
          </AccountStatusCheck>
        } />
        <Route path="/player/:courseId" element={
          <AccountStatusCheck>
            <Player />
          </AccountStatusCheck>
        } />
        <Route path="/profile" element={
          <AccountStatusCheck>
            <Profile />
          </AccountStatusCheck>
        } />
        <Route path="/loading/:path" element={<Loading />} />
        <Route path="/course/:id/docs" element={
          <AccountStatusCheck>
            <CourseDocs />
          </AccountStatusCheck>
        } />
        <Route path="/course/:id/quiz" element={<CourseQuiz />} />
        
        {/* Student Quiz Routes */}
        <Route path="/student/course-quizzes/:courseId" element={
          <AccountStatusCheck>
            <CourseQuizzes />
          </AccountStatusCheck>
        } />
        <Route path="/student/quiz/:quizId" element={
          <AccountStatusCheck>
            <TakeQuiz />
          </AccountStatusCheck>
        } />
        <Route path="/student/quiz-result/:attemptId" element={
          <AccountStatusCheck>
            <QuizResult />
          </AccountStatusCheck>
        } />
        <Route path="/student/quiz-results/:quizId" element={
          <AccountStatusCheck>
            <QuizResults />
          </AccountStatusCheck>
        } />
        
        {/* Student Assignment Routes */}
        <Route path="/student/course-assignments/:courseId" element={
          <AccountStatusCheck>
            <CourseAssignments />
          </AccountStatusCheck>
        } />
      </Route>
      <Route path="/educator" element={
        <ProtectedRoute requiredRole="educator">
          <AccountStatusCheck>
            <Educator />
          </AccountStatusCheck>
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="add-courses" element={<AddCourses />} />
        <Route path="my-courses" element={<MyCourses />} />
        <Route path="manage-course/:courseId" element={<ManageCourse />} />
        <Route path="students-enrolled" element={<StudentsEnrolled />} />
        
        {/* Educator Quiz Routes */}
        <Route path="manage-quizzes" element={<ManageQuizzes />} />
        <Route path="quiz-attempts/:quizId" element={<QuizAttempts />} />
        
        {/* Educator Assignment Routes */}
        <Route path="manage-assignments" element={<ManageAssignments />} />
        <Route path="manage-assignments/:courseId" element={<ManageAssignments />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin/*" element={
        <ProtectedRoute requiredRole="admin">
          <Admin />
        </ProtectedRoute>
      } />

      <Route path="*" element={<h1 className="text-center mt-20 text-3xl">404 Not Found</h1>} />

    </Routes>
    </>
  );
};

export default App;
