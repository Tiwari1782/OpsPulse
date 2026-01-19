import React, { useState } from "react";
import { Box, Button, Container, Paper, Stack, TextField, Typography } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { verifyOtp } from "../auth.api";
import { setAccessToken } from "../../../app/apiClient";
import { storeAccessToken } from "../../../app/tokenStore";

export default function VerifyOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state || {};

  const [orgSlug] = useState(state.orgSlug || "");
  const [channel] = useState(state.channel || "email");
  const [identifier] = useState(state.identifier || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      const data = await verifyOtp({ orgSlug, channel, identifier, otp });
      const token = data.accessToken;

      storeAccessToken(token);
      setAccessToken(token);

      const role = data.user?.role || "user";
      navigate(role === "admin" ? "/app/admin" : "/app/user", { replace: true });
    } catch (err) {
      setErrorMsg(err?.response?.data?.error?.message || "Failed to verify OTP");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Stack spacing={2}>
            <Typography variant="h5" fontWeight={800}>
              Verify OTP
            </Typography>

            <Typography color="text.secondary">
              Org: <b>{orgSlug || "(missing org slug)"}</b>
              <br />
              Sent to: <b>{identifier}</b> ({channel})
            </Typography>

            <Box component="form" onSubmit={onSubmit}>
              <Stack spacing={2}>
                <TextField label="OTP" value={otp} onChange={(e) => setOtp(e.target.value)} required />

                {errorMsg ? (
                  <Typography color="error" variant="body2">
                    {errorMsg}
                  </Typography>
                ) : null}

                <Button type="submit" variant="contained" disabled={loading || !orgSlug}>
                  {loading ? "Verifying..." : "Verify & Login"}
                </Button>

                <Button variant="text" onClick={() => navigate("/", { replace: true })}>
                  Back
                </Button>
              </Stack>
            </Box>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}