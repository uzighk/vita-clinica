"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Clock, User, Stethoscope, ChatText, Trash, Check } from "@phosphor-icons/react";
import { Appointment, AppointmentStatus, AppointmentType, STATUS_META, APPOINTMENT_TYPES } from "@/lib/types";
import { useClinica } from "@/hooks/useClinica";

interface Props {
  open: boolean;
  appointment: Appointment | null;
  defaultDate?: string;
  defaultTime?: string;
  defaultProfessionalId?: string;
  onClose: () => void;
}

const DURATIONS = [15, 30, 45, 60, 90];
const STATUSES: AppointmentStatus[] = ["agendado", "confirmado", "atendido", "falta", "cancelado"];

export function AppointmentModal({ open, appointment, defaultDate, defaultTime, defaultProfessionalId, onClose }: Props) {
  const { patients, professionals, addAppointment, updateAppointment, deleteAppointment } = useClinica();
  const editing = !!appointment;

  const [patientId, setPatientId] = useState("");
  const [professionalId, setProfessionalId] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState(30);
  const [type, setType] = useState<AppointmentType>("consulta");
  const [status, setStatus] = useState<AppointmentStatus>("agendado");
  const [notes, setNotes] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (appointment) {
      setPatientId(appointment.patientId);
      setProfessionalId(appointment.professionalId);
      setDate(appointment.date);
      setStartTime(appointment.startTime);
      setDuration(appointment.duration);
      setType(appointment.type);
      setStatus(appointment.status);
      setNotes(appointment.notes);
    } else {
      setPatientId("");
      setProfessionalId(defaultProfessionalId ?? professionals[0]?.id ?? "");
      setDate(defaultDate ?? "");
      setStartTime(defaultTime ?? "08:00");
      setDuration(30);
      setType("consulta");
      setStatus("agendado");
      setNotes("");
    }
    setConfirmDelete(false);
  }, [open, appointment, defaultDate, defaultTime, defaultProfessionalId, professionals]);

  function handleSave() {
    if (!patientId || !professionalId || !date || !startTime) return;
    const data = { patientId, professionalId, date, startTime, duration, type, status, notes };
    if (editing && appointment) {
      updateAppointment(appointment.id, data);
    } else {
      addAppointment(data);
    }
    onClose();
  }

  function handleDelete() {
    if (!appointment) return;
    deleteAppointment(appointment.id);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: "fixed", inset: 0,
            background: "rgba(15,23,42,0.5)",
            backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)",
            zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 18,
              width: "min(500px, calc(100vw - 24px))",
              maxHeight: "calc(100vh - 32px)", overflowY: "auto",
              boxShadow: "0 30px 70px rgba(15,23,42,0.18)",
            }}
          >
            <div style={{ padding: "18px 22px 12px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>
                {editing ? "Editar agendamento" : "Novo agendamento"}
              </div>
              <button onClick={onClose} style={iconBtn}><X size={14} /></button>
            </div>

            <div style={{ padding: "16px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Paciente */}
              <div>
                <label style={lbl}><User size={11} /> Paciente</label>
                <select value={patientId} onChange={(e) => setPatientId(e.target.value)} style={input}>
                  <option value="">Selecione um paciente</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              {/* Profissional */}
              <div>
                <label style={lbl}><Stethoscope size={11} /> Profissional</label>
                <select value={professionalId} onChange={(e) => setProfessionalId(e.target.value)} style={input}>
                  {professionals.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.specialty}</option>)}
                </select>
              </div>

              {/* Date + time */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                <div>
                  <label style={lbl}><Calendar size={11} /> Data</label>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={input} />
                </div>
                <div>
                  <label style={lbl}><Clock size={11} /> Horário</label>
                  <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} step={900} style={input} />
                </div>
                <div>
                  <label style={lbl}>Duração</label>
                  <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} style={input}>
                    {DURATIONS.map((d) => <option key={d} value={d}>{d} min</option>)}
                  </select>
                </div>
              </div>

              {/* Type chips */}
              <div>
                <label style={lbl}>Tipo</label>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {APPOINTMENT_TYPES.map((t) => {
                    const active = type === t.id;
                    return (
                      <button key={t.id} onClick={() => setType(t.id)} style={chip(active)}>
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status chips (only when editing) */}
              {editing && (
                <div>
                  <label style={lbl}>Status</label>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {STATUSES.map((st) => {
                      const meta = STATUS_META[st];
                      const active = status === st;
                      return (
                        <button
                          key={st}
                          onClick={() => setStatus(st)}
                          style={{
                            padding: "5px 11px", borderRadius: 20,
                            background: active ? meta.bg : "#ffffff",
                            border: `1px solid ${active ? meta.color : "#e2e8f0"}`,
                            color: active ? meta.text : "#64748b",
                            fontSize: 11, fontWeight: active ? 600 : 500, cursor: "pointer",
                            display: "flex", alignItems: "center", gap: 5,
                          }}
                        >
                          <div style={{ width: 5, height: 5, borderRadius: "50%", background: meta.color }} />
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div>
                <label style={lbl}><ChatText size={11} /> Observações</label>
                <textarea
                  value={notes} onChange={(e) => setNotes(e.target.value)}
                  rows={2} placeholder="Sintomas, preparação para exame, etc."
                  style={{ ...input, resize: "none", lineHeight: 1.5 }}
                />
              </div>
            </div>

            <div style={{
              padding: "12px 22px 18px", borderTop: "1px solid #f1f5f9",
              display: "flex", justifyContent: "space-between", gap: 10,
              alignItems: "center",
            }}>
              {editing ? (
                confirmDelete ? (
                  <div style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 11, color: "#b91c1c" }}>
                    Confirma?
                    <button onClick={handleDelete} style={btnDangerSmall}><Check size={12} weight="bold" /></button>
                    <button onClick={() => setConfirmDelete(false)} style={iconBtnSmall}><X size={12} /></button>
                  </div>
                ) : (
                  <button onClick={() => setConfirmDelete(true)} style={btnDanger}>
                    <Trash size={12} /> Excluir
                  </button>
                )
              ) : <div />}

              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={onClose} style={btnSecondary}>Cancelar</button>
                <button onClick={handleSave} style={btnPrimary}>
                  <Check size={13} weight="bold" /> {editing ? "Salvar" : "Agendar"}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const lbl: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 5,
  fontSize: 10, color: "#64748b",
  textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600,
  marginBottom: 6,
};

const input: React.CSSProperties = {
  width: "100%", padding: "9px 12px",
  background: "#f8fafc", border: "1px solid #e2e8f0",
  borderRadius: 9, color: "#0f172a", fontSize: 13,
};

function chip(active: boolean): React.CSSProperties {
  return {
    padding: "5px 12px", borderRadius: 20,
    background: active ? "#f0fdfa" : "#ffffff",
    border: `1px solid ${active ? "#14b8a6" : "#e2e8f0"}`,
    color: active ? "#0f766e" : "#64748b",
    fontSize: 11, fontWeight: active ? 600 : 500, cursor: "pointer",
  };
}

const btnPrimary: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 6,
  padding: "9px 18px", borderRadius: 10,
  background: "linear-gradient(135deg, #14b8a6, #0d9488)",
  color: "#ffffff", fontSize: 12.5, fontWeight: 600, cursor: "pointer",
  border: "1px solid #0d9488",
  boxShadow: "0 6px 16px rgba(13,148,136,0.22)",
};

const btnSecondary: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 6,
  padding: "9px 14px", borderRadius: 10,
  background: "#ffffff", color: "#64748b",
  fontSize: 12.5, fontWeight: 500, cursor: "pointer",
  border: "1px solid #e2e8f0",
};

const btnDanger: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 5,
  padding: "8px 12px", borderRadius: 9,
  background: "#fef2f2", color: "#b91c1c",
  fontSize: 11.5, fontWeight: 500, cursor: "pointer",
  border: "1px solid #fecaca",
};

const btnDangerSmall: React.CSSProperties = {
  width: 24, height: 24, borderRadius: 7,
  background: "#dc2626", color: "#ffffff", cursor: "pointer",
  border: "none",
  display: "flex", alignItems: "center", justifyContent: "center",
};

const iconBtn: React.CSSProperties = {
  width: 30, height: 30, borderRadius: 9,
  background: "#f8fafc", border: "1px solid #e2e8f0",
  display: "flex", alignItems: "center", justifyContent: "center",
  color: "#64748b", cursor: "pointer",
};

const iconBtnSmall: React.CSSProperties = {
  width: 24, height: 24, borderRadius: 7,
  background: "#ffffff", border: "1px solid #e2e8f0",
  display: "flex", alignItems: "center", justifyContent: "center",
  color: "#64748b", cursor: "pointer",
};
