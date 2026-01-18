import React, { useEffect, useState } from "react";
import { Box, Button, Container, Paper, Stack, Typography } from "@mui/material";
import { api } from "../../../app/apiClient";

export default function UserDashboard() {
  const [me, setMe] = useState(null);

  useEffect(() => {
    api.get("/auth/me").then((r) => setMe(r.data.user));
  }, []);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h5" fontWeight={800}>
            User Dashboard
          </Typography>
          <Typography color="text.secondary">
            This is the technician dashboard (jobs, incident reporting).
          </Typography>

          <Box>
            <Typography variant="body2">Me:</Typography>
            <pre>{JSON.stringify(me, null, 2)}</pre>
          </Box>

          <Button variant="outlined" onClick={() => api.post("/auth/logout").then(() => window.location.href = "/")}>
            Logout
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}