import { api } from "../../app/apiClient";

export async function listOrgUsers({ role, status } = {}) {
  const params = {};
  if (role) params.role = role;
  if (status) params.status = status;

  const { data } = await api.get("/admin/users", { params });
  return data;
}