export interface Concern {
  name: string;
  severity: "low" | "moderate" | "high";
  note: string;
}

export interface ScanResult {
  id: string;
  createdAt: string;
  skinType: string;
  score: number;
  concerns: Concern[];
  suggestions: string[];
  source: "gemini" | "mock";
}

export type Role = "patient" | "doctor";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  specialty: string | null;
  bio: string | null;
  avatarColor: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  bio: string;
  avatar_color: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  patient_name: string;
  patient_email: string;
  doctor_id: string;
  doctor_name: string;
  doctor_specialty: string;
  avatar_color: string;
  slot_time: string;
  reason: string;
  room_name: string;
  status: string;
  created_at: string;
}

const TOKEN_KEY = "dermacare.token";

export const auth = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY),
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = auth.getToken();
  const res = await fetch(`/api${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  register: (data: {
    name: string;
    email: string;
    password: string;
    role: Role;
    specialty?: string;
    bio?: string;
  }) =>
    request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  login: (data: { email: string; password: string }) =>
    request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  me: () => request<{ user: User }>("/auth/me"),

  analyzeScan: (imageDataUrl: string) =>
    request<ScanResult>("/scans/analyze", {
      method: "POST",
      body: JSON.stringify({ imageDataUrl }),
    }),
  listScans: () => request<ScanResult[]>("/scans"),
  listDoctors: () => request<Doctor[]>("/doctors"),
  listAppointments: () => request<Appointment[]>("/appointments"),
  createAppointment: (data: { doctorId: string; slotTime: string; reason?: string }) =>
    request<Appointment>("/appointments", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  cancelAppointment: (id: string) =>
    request<void>(`/appointments/${id}`, { method: "DELETE" }),
};
