import React, { useState } from "react";
import { Box, Button, Container, Paper, Stack, TextField, Typography, MenuItem } from "@mui/material";
import { api } from "../../../app/apiClient";

export default function InviteUsersPage() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("user");
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  async function invite() {
    setErrorMsg("");
    setResult(null);
    try {
      const { data } = await api.post("/admin/users/invite", { email: email || undefined, phone: phone || undefined, role });
      setResult(data.user);
      setEmail("");
      setPhone("");
    } catch (e) {
      setErrorMsg(e?.response?.data?.error?.message || "Invite failed");
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h5" fontWeight={800}>Invite User</Typography>

          <TextField label="Email (optional)" value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField label="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} />

          <TextField select label="Role" value={role} onChange={(e) => setRole(e.target.value)}>
            <MenuItem value="user">user</MenuItem>
            <MenuItem value="admin">admin</MenuItem>
          </TextField>

          {errorMsg ? <Typography color="error">{errorMsg}</Typography> : null}

          <Button variant="contained" onClick={invite}>
            Invite / Create
          </Button>

          {result ? (
            <Box>
              <Typography variant="subtitle2">Created/Updated:</Typography>
              <pre>{JSON.stringify(result, null, 2)}</pre>
            </Box>
          ) : null}
        </Stack>
      </Paper>
    </Container>
  );
}