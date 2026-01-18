import React from "react";
import { Container, Paper, Stack, Typography } from "@mui/material";

export default function AdminDashboard() {
  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h5" fontWeight={800}>
            Admin Dashboard
          </Typography>
          <Typography color="text.secondary">
            Admin features: teams, incidents review, analytics, billing.
          </Typography>
        </Stack>
      </Paper>
    </Container>
  );
}