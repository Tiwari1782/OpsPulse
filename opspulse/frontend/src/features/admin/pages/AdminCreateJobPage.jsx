import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Container,
  Paper,
  Stack,
  TextField,
  Typography,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import { createJob } from "../../jobs/jobs.api";
import { listOrgUsers } from "../admin.api";

export default function AdminCreateJobPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [assignedToUserId, setAssignedToUserId] = useState("");
  const [checklistText, setChecklistText] = useState(
    "Check equipment\nTake photo\nClose ticket"
  );

  const [usersState, setUsersState] = useState({ loading: true, users: [], error: null });

  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listOrgUsers({ role: "user", status: "active" })
      .then((d) => setUsersState({ loading: false, users: d.users || [], error: null }))
      .catch((e) => setUsersState({ loading: false, users: [], error: e }));
  }, []);

  const userOptions = useMemo(() => {
    return usersState.users.map((u) => ({
      id: u._id,
      label: u.email || u.phone || u._id,
    }));
  }, [usersState.users]);

  async function submit(e) {
    e.preventDefault();
    setErrorMsg("");
    setResult(null);

    const titleTrimmed = title.trim();
    if (!titleTrimmed) {
      setErrorMsg("Title is required");
      return;
    }

    setLoading(true);
    try {
      const checklist = String(checklistText || "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((label) => ({ label }));

      const payload = {
        title: titleTrimmed,
        description: description.trim(),
        priority,
        assignedToUserId: assignedToUserId || null,
        checklist,
      };

      const data = await createJob(payload);
      setResult(data.job);
      setTitle("");
      setDescription("");
      setAssignedToUserId("");
    } catch (e2) {
      setErrorMsg(e2?.response?.data?.error?.message || "Failed to create job");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h5" fontWeight={800}>
            Create Job
          </Typography>

          <Box component="form" onSubmit={submit}>
            <Stack spacing={2}>
              <TextField
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <TextField
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                multiline
                minRows={3}
              />

              <TextField
                select
                label="Priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <MenuItem value="low">low</MenuItem>
                <MenuItem value="medium">medium</MenuItem>
                <MenuItem value="high">high</MenuItem>
              </TextField>

              <TextField
                select
                label="Assign to (optional)"
                value={assignedToUserId}
                onChange={(e) => setAssignedToUserId(e.target.value)}
                disabled={usersState.loading}
                helperText={
                  usersState.loading
                    ? "Loading technicians..."
                    : usersState.error
                      ? "Failed to load users"
                      : "Pick a technician"
                }
              >
                <MenuItem value="">(unassigned)</MenuItem>
                {userOptions.map((u) => (
                  <MenuItem key={u.id} value={u.id}>
                    {u.label}
                  </MenuItem>
                ))}
              </TextField>

              {usersState.loading ? (
                <Stack direction="row" spacing={1} alignItems="center">
                  <CircularProgress size={18} />
                  <Typography variant="body2" color="text.secondary">
                    Loading users…
                  </Typography>
                </Stack>
              ) : null}

              <TextField
                label="Checklist (one item per line)"
                value={checklistText}
                onChange={(e) => setChecklistText(e.target.value)}
                multiline
                minRows={4}
              />

              {errorMsg ? <Typography color="error">{errorMsg}</Typography> : null}

              <Button type="submit" variant="contained" disabled={loading || !title.trim()}>
                {loading ? "Creating..." : "Create"}
              </Button>
            </Stack>
          </Box>

          {result ? (
            <Box>
              <Typography variant="subtitle2">Created Job:</Typography>
              <pre>{JSON.stringify(result, null, 2)}</pre>
            </Box>
          ) : null}
        </Stack>
      </Paper>
    </Container>
  );
}