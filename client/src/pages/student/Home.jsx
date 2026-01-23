import React from "react";
import Hero from "../../components/student/Hero";
import Companies from "../../components/student/Companies";
import CoursesSection from "../../components/student/CoursesSection";
import TestimonialsSection from "../../components/student/TestimonialsSection";
import CallToAction from "../../components/student/CallToAction";
import Footer from "../../components/student/Footer";

const Home = () => {
  try {
    return (
      <div className="flex flex-col items-center space-y-7 text-center">
        <Hero />
        {/* <Companies /> */}
        <CoursesSection />
        <TestimonialsSection />
        <CallToAction />
        <Footer />
      </div>
    );
  } catch (error) {
    console.error("Home page error:", error);
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-600">Error loading home page: {error.message}</p>
      </div>
    );
  }
};

export default Home;
