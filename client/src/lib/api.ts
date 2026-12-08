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

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  bio: string;
  avatar_color: string;
}

export interface Appointment {
  id: string;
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

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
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
  analyzeScan: (imageDataUrl: string) =>
    request<ScanResult>("/scans/analyze", {
      method: "POST",
      body: JSON.stringify({ imageDataUrl }),
    }),
  listScans: () => request<ScanResult[]>("/scans"),
  listDoctors: () => request<Doctor[]>("/doctors"),
  listAppointments: () => request<Appointment[]>("/appointments"),
  createAppointment: (data: {
    patientName: string;
    patientEmail: string;
    doctorId: string;
    slotTime: string;
    reason?: string;
  }) =>
    request<Appointment>("/appointments", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  cancelAppointment: (id: string) =>
    request<void>(`/appointments/${id}`, { method: "DELETE" }),
};
