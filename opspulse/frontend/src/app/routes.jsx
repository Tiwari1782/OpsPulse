import React from "react";
import { createBrowserRouter } from "react-router-dom";
import LoginPage from "../features/auth/pages/LoginPage";
import VerifyOtpPage from "../features/auth/pages/VerifyOtpPage";
import UserDashboard from "../features/dashboard/user/UserDashboard";
import AdminDashboard from "../features/dashboard/admin/AdminDashboard";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";
import InviteUsersPage from "../features/admin/pages/InviteUsersPage";
import AdminCreateJobPage from "../features/admin/pages/AdminCreateJobPage";
import UserJobsPage from "../features/jobs/pages/UserJobsPage";
import JobDetailPage from "../features/jobs/pages/JobDetailPage";

export const router = createBrowserRouter([
  { path: "/", element: <LoginPage /> },
  { path: "/verify", element: <VerifyOtpPage /> },

  {
    path: "/app",
    element: <ProtectedRoute />,
    children: [
      { path: "user", element: <UserDashboard /> },

      // Jobs
      { path: "jobs", element: <UserJobsPage /> },
      { path: "jobs/:id", element: <JobDetailPage /> },

      {
        path: "admin",
        element: <AdminRoute />,
        children: [
          { index: true, element: <AdminDashboard /> },
          { path: "invite", element: <InviteUsersPage /> },
          { path: "jobs/create", element: <AdminCreateJobPage /> },
        ],
      },
    ],
  },
]);