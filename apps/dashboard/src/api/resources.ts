import axios from "axios";
import type { Resource, CreateResourceInput } from "../types/resource";

const API_BASE = "http://localhost:4000";

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

export async function getResources(): Promise<Resource[]> {
  const res = await axios.get<ApiResponse<Resource[]>>(`${API_BASE}/resources`);

  return res.data.data;
}

export async function getDueResources(): Promise<Resource[]> {
  const res = await axios.get<ApiResponse<Resource[]>>(
    `${API_BASE}/resources/due`,
  );
  return res.data.data;
}

export async function createResource(
  input: CreateResourceInput,
): Promise<Resource> {
  const payload = {
    ...input,
    reminderAt: input.reminderAt
      ? new Date(input.reminderAt).toISOString()
      : undefined,
  };

  console.log("CREATE RESOURCE INPUT:", payload);
  const res = await axios.post<ApiResponse<Resource>>(
    `${API_BASE}/resources`,
    payload,
  );
  return res.data.data;
}

export async function updateResourceStatus(
  id: string,
  status: "pending" | "snoozed" | "completed"
): Promise<Resource> {
  const res = await axios.patch<ApiResponse<Resource>>(
    `${API_BASE}/resources/${id}`,
    { status }
  );

  return res.data.data;
}
