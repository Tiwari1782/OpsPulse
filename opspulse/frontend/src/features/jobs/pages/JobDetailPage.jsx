import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Container,
  Paper,
  Stack,
  Typography,
  CircularProgress,
  Divider,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { getJob, updateChecklistItem } from "../jobs.api";

export default function JobDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [state, setState] = useState({ loading: true, job: null, error: null });
  const [savingIndex, setSavingIndex] = useState(null);

  function load() {
    setState((s) => ({ ...s, loading: true, error: null }));
    getJob(id)
      .then((d) => setState({ loading: false, job: d.job, error: null }))
      .catch((e) => setState({ loading: false, job: null, error: e }));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function toggle(i, done) {
    setSavingIndex(i);
    try {
      const d = await updateChecklistItem({ jobId: id, index: i, done });
      setState({ loading: false, job: d.job, error: null });
    } catch (e) {
      setState((s) => ({ ...s, error: e }));
    } finally {
      setSavingIndex(null);
    }
  }

  const job = state.job;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h5" fontWeight={800}>
              Job Details
            </Typography>
            <Button variant="outlined" onClick={() => navigate(-1)}>
              Back
            </Button>
          </Stack>

          {state.loading ? (
            <Box sx={{ display: "grid", placeItems: "center", py: 6 }}>
              <CircularProgress />
            </Box>
          ) : null}

          {state.error ? (
            <Typography color="error">
              {state.error?.response?.data?.error?.message || "Failed to load job"}
            </Typography>
          ) : null}

          {!state.loading && job ? (
            <>
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 2,
                  borderColor: "rgba(21,101,192,0.20)",
                  background: "linear-gradient(90deg, rgba(21,101,192,0.08) 0%, rgba(255,255,255,1) 60%)",
                }}
              >
                <Typography fontWeight={900}>{job.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Status: {job.status.replace("_", " ")} • Priority: {job.priority}
                </Typography>
                {job.description ? (
                  <Typography sx={{ mt: 1 }}>{job.description}</Typography>
                ) : null}
              </Paper>

              <Divider />

              <Typography fontWeight={800}>Checklist</Typography>

              {(!job.checklist || job.checklist.length === 0) ? (
                <Typography color="text.secondary">No checklist for this job.</Typography>
              ) : (
                <Stack spacing={1}>
                  {job.checklist.map((item, i) => (
                    <Paper key={i} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Checkbox
                          checked={Boolean(item.done)}
                          disabled={savingIndex === i}
                          onChange={(e) => toggle(i, e.target.checked)}
                        />
                        <Box sx={{ flex: 1 }}>
                          <Typography fontWeight={700} sx={{ textDecoration: item.done ? "line-through" : "none" }}>
                            {item.label}
                          </Typography>
                          {item.doneAt ? (
                            <Typography variant="caption" color="text.secondary">
                              Done at: {new Date(item.doneAt).toLocaleString()}
                            </Typography>
                          ) : null}
                        </Box>
                        {savingIndex === i ? <CircularProgress size={18} /> : null}
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              )}
            </>
          ) : null}
        </Stack>
      </Paper>
    </Container>
  );
}