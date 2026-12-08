import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Video, X, CalendarPlus } from "lucide-react";
import { api, type Appointment, type Doctor } from "../lib/api";

function nextHalfHourSlots(days = 5) {
  const slots: string[] = [];
  const now = new Date();
  now.setMinutes(now.getMinutes() < 30 ? 30 : 60, 0, 0);
  for (let d = 0; d < days; d++) {
    for (const hour of [10, 11, 14, 15, 16, 17]) {
      const slot = new Date(now);
      slot.setDate(now.getDate() + d);
      slot.setHours(hour, 0, 0, 0);
      if (slot > now) slots.push(slot.toISOString());
    }
  }
  return slots;
}

export default function AppointmentsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const slots = nextHalfHourSlots();

  const [form, setForm] = useState({
    patientName: "",
    patientEmail: "",
    doctorId: "",
    slotTime: "",
    reason: "",
  });

  function refresh() {
    api.listDoctors().then(setDoctors).catch(() => {});
    api.listAppointments().then(setAppointments).catch(() => {});
  }

  useEffect(refresh, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.createAppointment(form);
      setShowForm(false);
      setForm({ patientName: "", patientEmail: "", doctorId: "", slotTime: "", reason: "" });
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function cancel(id: string) {
    await api.cancelAppointment(id);
    refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 pb-28 pt-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Appointments</h1>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-1 rounded-full bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white"
        >
          <CalendarPlus size={14} /> Book
        </button>
      </div>
      <p className="mt-1 text-xs text-gray-500">Consult a dermatologist online via video call</p>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 space-y-3 rounded-2xl bg-white p-4 shadow-sm"
        >
          <input
            required
            placeholder="Your name"
            value={form.patientName}
            onChange={(e) => setForm({ ...form, patientName: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
          />
          <input
            required
            type="email"
            placeholder="Your email"
            value={form.patientEmail}
            onChange={(e) => setForm({ ...form, patientEmail: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
          />
          <select
            required
            value={form.doctorId}
            onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
          >
            <option value="">Select a dermatologist</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {d.specialty}
              </option>
            ))}
          </select>
          <select
            required
            value={form.slotTime}
            onChange={(e) => setForm({ ...form, slotTime: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
          >
            <option value="">Select a time slot</option>
            {slots.map((s) => (
              <option key={s} value={s}>
                {new Date(s).toLocaleString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </option>
            ))}
          </select>
          <textarea
            placeholder="Reason for visit (optional)"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-rose-400"
            rows={2}
          />
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gray-900 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {submitting ? "Booking…" : "Confirm Booking"}
          </button>
        </form>
      )}

      <h2 className="mt-6 mb-2 text-sm font-semibold text-gray-700">Upcoming</h2>
      <div className="space-y-3">
        {appointments.length === 0 && (
          <p className="rounded-2xl bg-white p-4 text-center text-xs text-gray-400 shadow-sm">
            No appointments yet. Book one to get started.
          </p>
        )}
        {appointments.map((a) => (
          <div key={a.id} className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: a.avatar_color }}
                >
                  {a.doctor_name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{a.doctor_name}</p>
                  <p className="text-[11px] text-gray-500">{a.doctor_specialty}</p>
                </div>
              </div>
              <button onClick={() => cancel(a.id)} className="text-gray-300 hover:text-rose-500">
                <X size={16} />
              </button>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              {new Date(a.slot_time).toLocaleString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </p>
            {a.reason && <p className="mt-1 text-xs text-gray-400">“{a.reason}”</p>}
            <button
              onClick={() => navigate(`/consultation/${a.room_name}`)}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 py-2 text-xs font-semibold text-white"
            >
              <Video size={14} /> Join Video Call
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
