import axios from "axios";
import { getToken } from "./auth";
import type { Document, Report, User } from "@/types";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const AuthApi = {
  signup: (payload: { name: string; email: string; password: string }) => api.post<{ token: string; user: User }>("/auth/signup", payload).then((r) => r.data),
  login: (payload: { email: string; password: string }) => api.post<{ token: string; user: User }>("/auth/login", payload).then((r) => r.data),
  me: () => api.get<User>("/auth/me").then((r) => r.data),
};

export const DocumentsApi = {
  list: () => api.get<Document[]>("/documents").then((r) => r.data),
  upload: (file: File, onUploadProgress?: (progress: number) => void) => {
    const form = new FormData();
    form.append("file", file);
    return api
      .post<Document>("/documents/upload", form, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (event) => {
          if (!event.total || !onUploadProgress) return;
          onUploadProgress(Math.round((event.loaded / event.total) * 100));
        },
      })
      .then((r) => r.data);
  },
  status: (id: string) => api.get<{ id: string; status: string; errorMessage?: string; reportId?: string }>(`/documents/${id}/status`).then((r) => r.data),
};

export const ReportsApi = {
  list: (params?: Record<string, string>) => api.get<Report[]>("/reports", { params }).then((r) => r.data),
  get: (id: string) => api.get<Report>(`/reports/${id}`).then((r) => r.data),
  remove: (id: string) => api.delete(`/reports/${id}`).then((r) => r.data),
  email: (id: string, payload: { sentTo: string; message?: string }) => api.post(`/reports/${id}/email`, payload).then((r) => r.data),
};
