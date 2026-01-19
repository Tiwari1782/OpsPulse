import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { CircularProgress, Box } from "@mui/material";
import { useMe } from "../../features/auth/useMe";
import { getStoredAccessToken } from "../tokenStore";

export default function AdminRoute() {
  const token = getStoredAccessToken();
  const { loading, user } = useMe();

  if (!token) return <Navigate to="/" replace />;

  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!user) return <Navigate to="/" replace />;
  if (user.role !== "admin") return <Navigate to="/app/user" replace />;

  return <Outlet />;
}