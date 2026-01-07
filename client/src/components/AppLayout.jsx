import React from "react";
import { Outlet, useMatch } from "react-router-dom";
import Navbar from "./student/Navbar";

const AppLayout = () => {
  const isAuthRoute = useMatch("/login") || useMatch("/signup");

  try {
    return (
      <>
        {!isAuthRoute && <Navbar />}
        <Outlet />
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
