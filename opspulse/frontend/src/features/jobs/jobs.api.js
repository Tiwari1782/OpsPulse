import { api } from "../../app/apiClient";

export async function listJobs({ status, mine } = {}) {
  const params = {};
  if (status) params.status = status;
  if (mine !== undefined) params.mine = String(mine);
  const { data } = await api.get("/jobs", { params });
  return data;
}

export async function getJob(id) {
  const { data } = await api.get(`/jobs/${id}`);
  return data;
}

export async function updateChecklistItem({ jobId, index, done }) {
  const { data } = await api.patch(`/jobs/${jobId}/checklist`, { index, done });
  return data;
}

export async function createJob(payload) {
  const { data } = await api.post("/jobs", payload);
  return data;
}