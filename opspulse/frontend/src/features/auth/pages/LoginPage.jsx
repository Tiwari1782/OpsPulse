import React, { useState } from "react";
import {
  Box,
  Button,
  Container,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { requestOtp } from "../auth.api";
import { getStoredOrgSlug, storeOrgSlug } from "../../../app/orgStore";

export default function LoginPage() {
  const navigate = useNavigate();
  const [orgSlug, setOrgSlug] = useState(getStoredOrgSlug() || "opspulse-demo");
  const [channel, setChannel] = useState("email");
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      storeOrgSlug(orgSlug);
      await requestOtp({ orgSlug, channel, identifier });
      navigate("/verify", { state: { orgSlug, channel, identifier } });
    } catch (err) {
      setErrorMsg(err?.response?.data?.error?.message || "Failed to send OTP");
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

            <TextField
              label="Company Code (Org Slug)"
              helperText="Example: opspulse-demo"
              value={orgSlug}
              onChange={(e) => setOrgSlug(e.target.value)}
              required
            />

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

                {errorMsg ? (
                  <Typography color="error" variant="body2">
                    {errorMsg}
                  </Typography>
                ) : null}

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