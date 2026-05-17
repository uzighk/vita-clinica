export type AppointmentStatus = "agendado" | "confirmado" | "atendido" | "falta" | "cancelado";

export type AppointmentType = "consulta" | "retorno" | "exame" | "procedimento";

export const APPOINTMENT_TYPES: { id: AppointmentType; label: string }[] = [
  { id: "consulta", label: "Consulta" },
  { id: "retorno", label: "Retorno" },
  { id: "exame", label: "Exame" },
  { id: "procedimento", label: "Procedimento" },
];

export const STATUS_META: Record<AppointmentStatus, { label: string; color: string; bg: string; border: string; text: string }> = {
  agendado:   { label: "Agendado",   color: "#3b82f6", bg: "#eff6ff", border: "#bfdbfe", text: "#1d4ed8" },
  confirmado: { label: "Confirmado", color: "#14b8a6", bg: "#f0fdfa", border: "#99f6e4", text: "#0f766e" },
  atendido:   { label: "Atendido",   color: "#64748b", bg: "#f1f5f9", border: "#cbd5e1", text: "#475569" },
  falta:      { label: "Falta",      color: "#dc2626", bg: "#fef2f2", border: "#fecaca", text: "#b91c1c" },
  cancelado:  { label: "Cancelado",  color: "#a3a3a3", bg: "#fafafa", border: "#e5e5e5", text: "#737373" },
};

export interface Patient {
  id: string;
  name: string;
  phone: string;
  email: string;
  birthDate: string;
  notes: string;
  createdAt: number;
}

export interface Professional {
  id: string;
  name: string;
  specialty: string;
  color: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  professionalId: string;
  date: string;
  startTime: string;
  duration: number;
  type: AppointmentType;
  status: AppointmentStatus;
  notes: string;
  createdAt: number;
}
