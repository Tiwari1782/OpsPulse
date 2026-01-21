import React, { useEffect, useState } from "react";
import { Container, Paper, Stack, Typography, Button, Chip, Box, CircularProgress } from "@mui/material";
import { listJobs } from "../jobs.api";
import { useNavigate } from "react-router-dom";

function statusColor(status) {
  if (status === "done") return "success";
  if (status === "in_progress") return "warning";
  return "primary";
}

export default function UserJobsPage() {
  const navigate = useNavigate();
  const [state, setState] = useState({ loading: true, jobs: [], error: null });

  useEffect(() => {
    listJobs({ mine: true })
      .then((d) => setState({ loading: false, jobs: d.jobs || [], error: null }))
      .catch((e) => setState({ loading: false, jobs: [], error: e }));
  }, []);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h5" fontWeight={800}>
            My Jobs
          </Typography>

          {state.loading ? (
            <Box sx={{ display: "grid", placeItems: "center", py: 6 }}>
              <CircularProgress />
            </Box>
          ) : null}

          {state.error ? (
            <Typography color="error">
              {state.error?.response?.data?.error?.message || "Failed to load jobs"}
            </Typography>
          ) : null}

          {!state.loading && !state.error && state.jobs.length === 0 ? (
            <Typography color="text.secondary">
              No jobs assigned yet.
            </Typography>
          ) : null}

          <Stack spacing={1}>
            {state.jobs.map((job) => (
              <Paper
                key={job._id}
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 2,
                  borderColor: "rgba(21,101,192,0.20)",
                  background: "linear-gradient(180deg, #FFFFFF 0%, #F7FBFF 100%)",
                }}
              >
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }} justifyContent="space-between">
                  <Box>
                    <Typography fontWeight={800}>{job.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Priority: {job.priority} • Checklist items: {job.checklist?.length || 0}
                    </Typography>
                  </Box>

                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip size="small" color={statusColor(job.status)} label={job.status.replace("_", " ")} />
                    <Button variant="contained" onClick={() => navigate(`/app/jobs/${job._id}`)}>
                      Open
                    </Button>
                  </Stack>
                </Stack>
              </Paper>
            ))}
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}