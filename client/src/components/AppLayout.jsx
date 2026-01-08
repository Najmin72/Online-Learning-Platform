import React from "react";
import { Outlet, useMatch, useLocation } from "react-router-dom";
import Navbar from "./student/Navbar";

const AppLayout = () => {
  const isAuthRoute = useMatch("/login") || useMatch("/signup");
  const location = useLocation();

  try {
    return (
      <>
        {!isAuthRoute && <Navbar />}
        <Outlet key={location.pathname} />
      </>
    );
  } catch (error) {
    console.error("AppLayout error:", error);
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-600">Error loading layout: {error.message}</p>
      </div>
    );
  }
};

export default AppLayout;
