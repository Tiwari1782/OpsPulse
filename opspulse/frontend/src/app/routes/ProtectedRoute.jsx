import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { getStoredAccessToken } from "../tokenStore";

export default function ProtectedRoute() {
  const token = getStoredAccessToken();
  if (!token) return <Navigate to="/" replace />;
  return <Outlet />;
}