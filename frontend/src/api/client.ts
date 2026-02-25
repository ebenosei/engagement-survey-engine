import type {
  Survey,
  ProcessingStatus,
  DashboardData,
  DrillDownData,
} from "@/types";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

export async function uploadCSV(file: File): Promise<Survey> {
  const formData = new FormData();
  formData.append("file", file);
  return request<Survey>("/api/upload", { method: "POST", body: formData });
}

export async function listSurveys(): Promise<Survey[]> {
  return request<Survey[]>("/api/surveys");
}

export async function getSurveyStatus(
  surveyId: number
): Promise<ProcessingStatus> {
  return request<ProcessingStatus>(`/api/status/${surveyId}`);
}

export async function getDashboard(surveyId: number): Promise<DashboardData> {
  return request<DashboardData>(`/api/dashboard/${surveyId}`);
}

export async function getDrillDown(
  surveyId: number,
  topicId: number
): Promise<DrillDownData> {
  return request<DrillDownData>(
    `/api/dashboard/${surveyId}/topics/${topicId}`
  );
}

export function getExportUrl(surveyId: number): string {
  return `${API_BASE}/api/export/${surveyId}/csv`;
}
