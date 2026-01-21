import React from "react";
import { Button, Container, Paper, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h5" fontWeight={800}>
            Admin Dashboard
          </Typography>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button variant="contained" onClick={() => navigate("/app/admin/invite")}>
              Invite Users
            </Button>
            <Button variant="contained" onClick={() => navigate("/app/admin/jobs/create")}>
              Create Job
            </Button>
          </Stack>

          <Typography color="text.secondary">
            Admin features: teams, incidents review, analytics, billing.
          </Typography>
        </Stack>
      </Paper>
    </Container>
  );
}