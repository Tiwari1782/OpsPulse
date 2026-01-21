import React, { useEffect, useState } from "react";
import { Box, Button, Container, Paper, Stack, Typography } from "@mui/material";
import { api } from "../../../app/apiClient";
import { useNavigate } from "react-router-dom";

export default function UserDashboard() {
  const navigate = useNavigate();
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

          <Stack direction="row" spacing={1}>
            <Button variant="contained" onClick={() => navigate("/app/jobs")}>
              My Jobs
            </Button>
          </Stack>

          <Box>
            <Typography variant="body2">Me:</Typography>
            <pre>{JSON.stringify(me, null, 2)}</pre>
          </Box>

          <Button
            variant="outlined"
            onClick={() =>
              api.post("/auth/logout").then(() => (window.location.href = "/"))
            }
          >
            Logout
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}