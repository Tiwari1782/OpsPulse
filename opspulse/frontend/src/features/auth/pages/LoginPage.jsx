import React, { useState } from "react";
import { Box, Button, Container, Paper, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { requestOtp } from "../auth.api";

export default function LoginPage() {
  const navigate = useNavigate();
  const [channel, setChannel] = useState("email");
  const [identifier, setIdentifier] = useState("test@example.com");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await requestOtp({ channel, identifier });
      // pass state to verify page
      navigate("/verify", { state: { channel, identifier } });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Stack spacing={2}>
            <Typography variant="h4" fontWeight={800}>
              OpsPulse
            </Typography>
            <Typography color="text.secondary">
              OTP login for field teams (email or mobile).
            </Typography>

            <ToggleButtonGroup
              value={channel}
              exclusive
              onChange={(_, v) => v && setChannel(v)}
              size="small"
            >
              <ToggleButton value="email">Email</ToggleButton>
              <ToggleButton value="sms">Mobile</ToggleButton>
            </ToggleButtonGroup>

            <Box component="form" onSubmit={onSubmit}>
              <Stack spacing={2}>
                <TextField
                  label={channel === "email" ? "Email" : "Mobile (+91...)"}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />

                <Button type="submit" variant="contained" disabled={loading}>
                  {loading ? "Sending OTP..." : "Send OTP"}
                </Button>
              </Stack>
            </Box>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}