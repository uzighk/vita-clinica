"use client";

import { use, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Phone, Envelope, Cake, ChatText, Calendar, Stethoscope, PencilSimple, Plus, WhatsappLogo, ClockCounterClockwise, CheckCircle, X } from "@phosphor-icons/react";
import { Nav } from "@/components/Nav";
import { AppointmentModal } from "@/components/AppointmentModal";
import { useClinica } from "@/hooks/useClinica";
import { useIsMobile } from "@/hooks/useIsMobile";
import { Appointment, STATUS_META, APPOINTMENT_TYPES } from "@/lib/types";

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function ageFromBirth(iso: string) {
  if (!iso) return null;
  const b = new Date(iso);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
  return age;
}

function fmtDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return `${WEEKDAYS[dt.getDay()]}, ${dt.getDate()} de ${MONTHS[dt.getMonth()]}`;
}

function isoToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const AVATAR_COLORS = [
  { bg: "#ccfbf1", color: "#0d9488" },
  { bg: "#dbeafe", color: "#2563eb" },
  { bg: "#f3e8ff", color: "#9333ea" },
  { bg: "#fef3c7", color: "#d97706" },
  { bg: "#fecaca", color: "#dc2626" },
];

export default function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { patients, professionals, appointments, loaded } = useClinica();
  const isMobile = useIsMobile();
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [showNew, setShowNew] = useState(false);

  const patient = patients.find((p) => p.id === id);
  const today = isoToday();

  const patientApps = useMemo(() => {
    return appointments
      .filter((a) => a.patientId === id)
      .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
  }, [appointments, id]);

  if (!loaded) return <div className="bg-clinic" style={{ height: "100vh" }} />;

  if (!patient) {
    return (
      <div className="bg-clinic" style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
        <Nav />
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8" }}>
          Paciente não encontrado
        </div>
      </div>
    );
  }

  const av = AVATAR_COLORS[patientApps.length % AVATAR_COLORS.length];
  const age = ageFromBirth(patient.birthDate);
  const pastApps = patientApps.filter((a) => a.date < today);
  const futureApps = patientApps.filter((a) => a.date >= today);
  const nextApp = futureApps[0];
  const totalAttended = patientApps.filter((a) => a.status === "atendido").length;
  const totalMissed = patientApps.filter((a) => a.status === "falta").length;
  const firstApp = patientApps[0];

  function waLink() {
    const phone = patient!.phone.replace(/\D/g, "");
    if (!phone) return "#";
    const msg = nextApp
      ? `Olá ${patient!.name.split(" ")[0]}! Confirmando sua consulta em ${fmtDate(nextApp.date)} às ${nextApp.startTime}. Confirma presença? Tavola Clínica.`
      : `Olá ${patient!.name.split(" ")[0]}! Aqui é da Vita Clínica.`;
    return `https://wa.me/55${phone}?text=${encodeURIComponent(msg)}`;
  }

  return (
    <div className="bg-clinic" style={{ height: "100vh", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <Nav />

      <div style={{ flex: 1, overflowY: "auto", padding: isMobile ? "14px 14px 24px" : "24px 28px 32px" }}>
        <div style={{ maxWidth: 980, margin: "0 auto", display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Back */}
          <button onClick={() => router.push("/pacientes")} style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            padding: "5px 0",
            background: "transparent", border: "none",
            color: "#64748b", fontSize: 12, cursor: "pointer",
            alignSelf: "flex-start",
          }}>
            <ArrowLeft size={13} /> Voltar para pacientes
          </button>

          {/* Header card */}
          <div style={{
            background: "#ffffff", border: "1px solid #e2e8f0",
            borderRadius: 16, padding: isMobile ? 18 : 22,
            boxShadow: "0 1px 3px rgba(15,23,42,0.04)",
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            alignItems: isMobile ? "flex-start" : "center",
            gap: isMobile ? 14 : 18,
          }}>
            <div style={{
              width: isMobile ? 56 : 68, height: isMobile ? 56 : 68, borderRadius: "50%",
              background: av.bg, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: isMobile ? 22 : 28, fontWeight: 700, color: av.color,
            }}>
              {patient.name.charAt(0).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: isMobile ? 20 : 24, fontWeight: 700, color: "#0f172a", letterSpacing: "-0.02em", marginBottom: 4 }}>
                {patient.name}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: 12, color: "#64748b" }}>
                {age !== null && <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Cake size={12} /> {age} anos</span>}
                {patient.phone && <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Phone size={12} /> {patient.phone}</span>}
                {patient.email && <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Envelope size={12} /> {patient.email}</span>}
              </div>
              {patient.notes && (
                <div style={{
                  marginTop: 10, padding: "8px 12px",
                  background: "#fff7ed", border: "1px solid #fed7aa",
                  borderRadius: 9, fontSize: 11.5, color: "#9a3412",
                  display: "flex", alignItems: "flex-start", gap: 6,
                }}>
                  <ChatText size={12} style={{ marginTop: 1, flexShrink: 0 }} />
                  <span>{patient.notes}</span>
                </div>
              )}
            </div>

            <div style={{
              display: "flex", gap: 8,
              width: isMobile ? "100%" : "auto",
              marginTop: isMobile ? 6 : 0,
            }}>
              <a href={waLink()} target="_blank" rel="noreferrer" style={{ ...btnWhatsapp, flex: isMobile ? 1 : "0 0 auto", justifyContent: "center" }}>
                <WhatsappLogo size={14} weight="duotone" />
                WhatsApp
              </a>
              <button onClick={() => setShowNew(true)} style={{ ...btnPrimary, flex: isMobile ? 1 : "0 0 auto", justifyContent: "center" }}>
                <Plus size={14} weight="bold" />
                Agendar
              </button>
            </div>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(4, 1fr)",
            gap: 10,
          }}>
            <StatCard label="Total de consultas" value={patientApps.length} hint={firstApp ? `Desde ${fmtDate(firstApp.date)}` : "Sem consultas"} color="#0d9488" />
            <StatCard label="Atendidas" value={totalAttended} color="#64748b" />
            <StatCard label="Faltas" value={totalMissed} color={totalMissed > 0 ? "#dc2626" : "#94a3b8"} />
            <StatCard label="Próxima" value={nextApp ? nextApp.startTime : "—"} hint={nextApp ? fmtDate(nextApp.date) : "Sem agendamentos"} color="#0ea5e9" />
          </div>

          {/* Next appointment highlight */}
          {nextApp && (
            <div style={{
              background: "linear-gradient(135deg, #f0fdfa, #ecfeff)",
              border: "1px solid #99f6e4", borderRadius: 14,
              padding: isMobile ? 14 : 16,
            }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: "#0f766e", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>
                Próxima consulta
              </div>
              <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "flex-start" : "center", justifyContent: "space-between", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#0f172a" }}>
                    {fmtDate(nextApp.date)} · {nextApp.startTime}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4, fontSize: 12, color: "#475569" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <Stethoscope size={12} color={professionals.find((p) => p.id === nextApp.professionalId)?.color ?? "#64748b"} />
                      {professionals.find((p) => p.id === nextApp.professionalId)?.name}
                    </span>
                    <span style={{ color: "#cbd5e1" }}>·</span>
                    <span>{APPOINTMENT_TYPES.find((t) => t.id === nextApp.type)?.label}</span>
                  </div>
                </div>
                <button onClick={() => setEditing(nextApp)} style={btnSecondary}>
                  <PencilSimple size={12} />
                  Gerenciar
                </button>
              </div>
            </div>
          )}

          {/* Timeline */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <ClockCounterClockwise size={15} weight="duotone" color="#0d9488" />
              <span style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>Histórico de consultas</span>
              <span style={{ fontSize: 11, color: "#94a3b8" }}>· {patientApps.length} no total</span>
            </div>

            {patientApps.length === 0 ? (
              <div style={{
                padding: "32px 20px", textAlign: "center",
                background: "#ffffff", border: "1px dashed #e2e8f0", borderRadius: 12,
                color: "#94a3b8", fontSize: 12,
              }}>
                Sem consultas registradas
              </div>
            ) : (
              <div style={{ position: "relative", paddingLeft: 22 }}>
                {/* Timeline line */}
                <div style={{
                  position: "absolute", left: 6, top: 6, bottom: 6,
                  width: 2, background: "#e2e8f0",
                }} />

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[...patientApps].reverse().map((a) => {
                    const s = STATUS_META[a.status];
                    const prof = professionals.find((p) => p.id === a.professionalId);
                    const typeLabel = APPOINTMENT_TYPES.find((t) => t.id === a.type)?.label ?? "";
                    const isFuture = a.date >= today;
                    return (
                      <motion.button
                        key={a.id}
                        layout
                        initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }}
                        onClick={() => setEditing(a)}
                        style={{
                          position: "relative",
                          background: "#ffffff", border: "1px solid #e2e8f0",
                          borderRadius: 12, padding: "12px 14px",
                          textAlign: "left", cursor: "pointer",
                          boxShadow: "0 1px 2px rgba(15,23,42,0.03)",
                          display: "flex",
                          flexDirection: isMobile ? "column" : "row",
                          gap: isMobile ? 8 : 12,
                          alignItems: isMobile ? "flex-start" : "center",
                        }}
                      >
                        {/* Timeline dot */}
                        <div style={{
                          position: "absolute", left: -22, top: 18,
                          width: 14, height: 14, borderRadius: "50%",
                          background: isFuture ? s.color : "#ffffff",
                          border: `2px solid ${s.color}`,
                          boxShadow: "0 0 0 3px #faf6f0",
                        }} />

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                            <span style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>
                              {fmtDate(a.date)} · {a.startTime}
                            </span>
                            {isFuture && (
                              <span style={{ fontSize: 9, color: "#0f766e", background: "#f0fdfa", border: "1px solid #99f6e4", padding: "1px 6px", borderRadius: 8, fontWeight: 600 }}>
                                FUTURA
                              </span>
                            )}
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11.5, color: "#64748b" }}>
                            {prof && (
                              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                <Stethoscope size={11} color={prof.color} />
                                {prof.name}
                              </span>
                            )}
                            <span style={{ color: "#cbd5e1" }}>·</span>
                            <span>{typeLabel}</span>
                            <span style={{ color: "#cbd5e1" }}>·</span>
                            <span>{a.duration}min</span>
                          </div>
                          {a.notes && (
                            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4, fontStyle: "italic" }}>
                              “{a.notes}”
                            </div>
                          )}
                        </div>

                        <span style={{
                          display: "inline-flex", alignItems: "center", gap: 5,
                          padding: "3px 10px", borderRadius: 20,
                          background: s.bg, border: `1px solid ${s.border}`,
                          color: s.text, fontSize: 10.5, fontWeight: 600,
                          flexShrink: 0,
                        }}>
                          <div style={{ width: 5, height: 5, borderRadius: "50%", background: s.color }} />
                          {s.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <AppointmentModal
        open={!!editing || showNew}
        appointment={editing}
        defaultDate={today}
        defaultTime="08:00"
        onClose={() => { setEditing(null); setShowNew(false); }}
      />
    </div>
  );
}

function StatCard({ label, value, hint, color }: { label: string; value: number | string; hint?: string; color: string }) {
  return (
    <div style={{
      background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12,
      padding: "12px 14px", display: "flex", flexDirection: "column", gap: 4,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />
        <span style={{ fontSize: 9.5, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", lineHeight: 1 }}>{value}</div>
      {hint && <div style={{ fontSize: 10, color: "#94a3b8" }}>{hint}</div>}
    </div>
  );
}

const btnPrimary: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 6,
  padding: "9px 16px", borderRadius: 10,
  background: "linear-gradient(135deg, #14b8a6, #0d9488)",
  color: "#ffffff", fontSize: 12.5, fontWeight: 600, cursor: "pointer",
  border: "1px solid #0d9488",
  boxShadow: "0 6px 16px rgba(13,148,136,0.22)",
};

const btnSecondary: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 5,
  padding: "8px 14px", borderRadius: 10,
  background: "#ffffff", color: "#475569",
  fontSize: 11.5, fontWeight: 500, cursor: "pointer",
  border: "1px solid #e2e8f0",
};

const btnWhatsapp: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 6,
  padding: "9px 14px", borderRadius: 10,
  background: "#ffffff", color: "#16a34a",
  fontSize: 12.5, fontWeight: 600, cursor: "pointer",
  border: "1px solid #bbf7d0",
  textDecoration: "none",
};
