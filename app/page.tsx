"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CaretLeft, CaretRight, Plus, Clock, Stethoscope, ListBullets, GridFour } from "@phosphor-icons/react";
import { Nav } from "@/components/Nav";
import { AppointmentModal } from "@/components/AppointmentModal";
import { MultiProView } from "@/components/MultiProView";
import { useClinica } from "@/hooks/useClinica";
import { useIsMobile } from "@/hooks/useIsMobile";
import { Appointment, STATUS_META, APPOINTMENT_TYPES } from "@/lib/types";

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function isoFromDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dateFromISO(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(iso: string, n: number) {
  const d = dateFromISO(iso);
  d.setDate(d.getDate() + n);
  return isoFromDate(d);
}

const HOURS = Array.from({ length: 12 }, (_, i) => 8 + i); // 08:00 - 19:00

export default function AgendaPage() {
  const { professionals, patients, appointments, loaded, updateAppointment } = useClinica();
  const isMobile = useIsMobile();
  const [date, setDate] = useState(isoFromDate(new Date()));
  const [profFilter, setProfFilter] = useState<string | null>(null);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [newSlot, setNewSlot] = useState<{ date: string; startTime: string; professionalId?: string } | null>(null);
  const [view, setView] = useState<"painel" | "cronograma">("painel");

  const dayAppointments = useMemo(() => {
    return appointments
      .filter((a) => a.date === date)
      .filter((a) => !profFilter || a.professionalId === profFilter)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [appointments, date, profFilter]);

  if (!loaded) {
    return (
      <div className="bg-clinic" style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 26, height: 26, border: "2px solid #e2e8f0", borderTopColor: "#0d9488", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    );
  }

  const dateObj = dateFromISO(date);
  const isToday = date === isoFromDate(new Date());
  const dateLabel = `${WEEKDAYS[dateObj.getDay()]}, ${dateObj.getDate()} de ${MONTHS[dateObj.getMonth()]}`;

  const counts = dayAppointments.reduce((acc, a) => { acc[a.status] = (acc[a.status] || 0) + 1; return acc; }, {} as Record<string, number>);

  function appointmentsAtHour(hour: number) {
    return dayAppointments.filter((a) => {
      const [h] = a.startTime.split(":").map(Number);
      return h === hour;
    });
  }

  return (
    <div className="bg-clinic" style={{ height: "100vh", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <Nav />

      {/* Header strip */}
      <div style={{
        padding: isMobile ? "14px 14px 0" : "20px 24px 0",
        flexShrink: 0,
        display: "flex",
        flexDirection: isMobile ? "column" : "row",
        alignItems: isMobile ? "stretch" : "flex-end",
        justifyContent: "space-between",
        gap: isMobile ? 12 : 18,
      }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <button onClick={() => setDate(addDays(date, -1))} style={btnIcon} title="Dia anterior">
              <CaretLeft size={13} weight="bold" />
            </button>
            <button onClick={() => setDate(isoFromDate(new Date()))}
              style={{
                ...btnIcon, width: "auto", padding: "0 14px",
                fontSize: 11, fontWeight: 600, color: isToday ? "#0d9488" : "#475569",
                background: isToday ? "#f0fdfa" : "#ffffff",
                borderColor: isToday ? "#99f6e4" : "#e2e8f0",
              }}
              title="Voltar para hoje"
            >
              Hoje
            </button>
            <button onClick={() => setDate(addDays(date, 1))} style={btnIcon} title="Próximo dia">
              <CaretRight size={13} weight="bold" />
            </button>
          </div>
          <h1 style={{ fontSize: isMobile ? 19 : 22, fontWeight: 700, color: "#0f172a", letterSpacing: "-0.02em" }}>
            {dateLabel}
          </h1>
          <p style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
            {dayAppointments.length} agendamento{dayAppointments.length !== 1 ? "s" : ""}
            {(counts.confirmado || 0) > 0 && ` · ${counts.confirmado} confirmado${counts.confirmado === 1 ? "" : "s"}`}
            {(counts.atendido || 0) > 0 && ` · ${counts.atendido} atendido${counts.atendido === 1 ? "" : "s"}`}
            {(counts.falta || 0) > 0 && ` · ${counts.falta} falta${counts.falta === 1 ? "" : "s"}`}
          </p>
        </div>

        <div style={{
          display: "flex", gap: 8, alignItems: "center",
          width: isMobile ? "100%" : "auto",
        }}>
          {!isMobile && (
            <div style={{
              display: "flex", padding: 3, borderRadius: 10,
              background: "#ffffff", border: "1px solid #e2e8f0",
            }}>
              <button onClick={() => setView("painel")} title="Painel multi-profissional" style={toggleBtn(view === "painel")}>
                <GridFour size={13} weight={view === "painel" ? "duotone" : "regular"} />
                Painel
              </button>
              <button onClick={() => setView("cronograma")} title="Cronograma do dia em lista" style={toggleBtn(view === "cronograma")}>
                <ListBullets size={13} weight={view === "cronograma" ? "duotone" : "regular"} />
                Cronograma
              </button>
            </div>
          )}
          <button
            onClick={() => setNewSlot({ date, startTime: "08:00" })}
            style={{ ...btnPrimary, flex: isMobile ? 1 : "0 0 auto", justifyContent: "center" }}
          >
            <Plus size={14} weight="bold" />
            {isMobile ? "Novo agendamento" : "Novo agendamento"}
          </button>
        </div>
      </div>

      {/* Professional filter chips */}
      <div style={{
        padding: isMobile ? "10px 14px 0" : "14px 24px 0",
        flexShrink: 0,
        display: "flex", gap: 6, overflowX: "auto",
      }}>
        <FilterChip
          label="Todos"
          color="#64748b"
          count={appointments.filter((a) => a.date === date).length}
          active={!profFilter}
          onClick={() => setProfFilter(null)}
        />
        {professionals.map((p) => {
          const count = appointments.filter((a) => a.date === date && a.professionalId === p.id).length;
          return (
            <FilterChip
              key={p.id}
              label={isMobile ? p.name.split(" ")[1] || p.name : p.name}
              subLabel={p.specialty}
              color={p.color}
              count={count}
              active={profFilter === p.id}
              onClick={() => setProfFilter(profFilter === p.id ? null : p.id)}
            />
          );
        })}
      </div>

      {/* Painel multi-profissional (desktop only when active) */}
      {!isMobile && view === "painel" && (
        <div style={{ flex: 1, overflow: "auto", padding: "20px 24px 28px" }}>
          <MultiProView
            appointments={appointments.filter((a) => a.date === date && (!profFilter || a.professionalId === profFilter))}
            professionals={profFilter ? professionals.filter((p) => p.id === profFilter) : professionals}
            patients={patients}
            date={date}
            onEdit={setEditing}
            onCreate={(d) => setNewSlot(d)}
            onReschedule={(id, data) => updateAppointment(id, data)}
          />
        </div>
      )}

      {/* Timeline (cronograma) */}
      {(isMobile || view === "cronograma") ? (
      <div style={{ flex: 1, overflowY: "auto", padding: isMobile ? "16px 14px 24px" : "20px 24px 28px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {HOURS.map((hour) => {
            const items = appointmentsAtHour(hour);
            return (
              <div key={hour} style={{
                display: "grid",
                gridTemplateColumns: isMobile ? "44px 1fr" : "60px 1fr",
                gap: isMobile ? 10 : 14,
                alignItems: "flex-start",
                paddingTop: hour === 8 ? 0 : 8,
              }}>
                <div style={{
                  fontSize: 11, fontWeight: 600, color: "#94a3b8",
                  textAlign: "right", paddingTop: 10,
                  letterSpacing: "0.02em",
                }}>
                  {String(hour).padStart(2, "0")}:00
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 6, position: "relative" }}>
                  {items.length === 0 && (
                    <button
                      onClick={() => setNewSlot({ date, startTime: `${String(hour).padStart(2, "0")}:00` })}
                      style={{
                        height: 36, borderRadius: 10,
                        border: "1px dashed #e2e8f0",
                        background: "transparent",
                        color: "#cbd5e1", fontSize: 11,
                        cursor: "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                        transition: "all 0.12s",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.color = "#94a3b8"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.color = "#cbd5e1"; }}
                    >
                      <Plus size={11} weight="bold" /> Disponível
                    </button>
                  )}
                  <AnimatePresence>
                    {items.map((a) => {
                      const patient = patients.find((p) => p.id === a.patientId);
                      const prof = professionals.find((p) => p.id === a.professionalId);
                      return (
                        <AppointmentCard
                          key={a.id}
                          appointment={a}
                          patientName={patient?.name ?? "—"}
                          professional={prof}
                          onClick={() => setEditing(a)}
                          compact={isMobile}
                        />
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      ) : null}

      <AppointmentModal
        open={!!editing || !!newSlot}
        appointment={editing}
        defaultDate={newSlot?.date}
        defaultTime={newSlot?.startTime}
        defaultProfessionalId={newSlot?.professionalId}
        onClose={() => { setEditing(null); setNewSlot(null); }}
      />
    </div>
  );
}

function FilterChip({ label, subLabel, color, count, active, onClick }: {
  label: string; subLabel?: string; color: string; count: number; active: boolean; onClick: () => void;
}) {
  return (
    <button onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "8px 13px", borderRadius: 11,
      background: active ? "#ffffff" : "#ffffff",
      border: `1px solid ${active ? color : "#e2e8f0"}`,
      cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
      transition: "all 0.12s",
      boxShadow: active ? `0 1px 3px ${color}33` : "none",
    }}>
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: color, flexShrink: 0 }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.15 }}>
        <span style={{ fontSize: 12, fontWeight: active ? 600 : 500, color: active ? "#0f172a" : "#475569" }}>{label}</span>
        {subLabel && <span style={{ fontSize: 9, color: "#94a3b8", marginTop: 1 }}>{subLabel}</span>}
      </div>
      <span style={{
        fontSize: 10, fontWeight: 700, color: active ? color : "#94a3b8",
        background: active ? `${color}15` : "#f1f5f9",
        padding: "1px 7px", borderRadius: 10, marginLeft: 2,
      }}>{count}</span>
    </button>
  );
}

function AppointmentCard({ appointment, patientName, professional, onClick, compact }: {
  appointment: Appointment;
  patientName: string;
  professional?: { name: string; specialty: string; color: string };
  onClick: () => void;
  compact: boolean;
}) {
  const s = STATUS_META[appointment.status];
  const typeLabel = APPOINTMENT_TYPES.find((t) => t.id === appointment.type)?.label ?? appointment.type;
  const profColor = professional?.color ?? "#64748b";

  function endTime() {
    const [h, m] = appointment.startTime.split(":").map(Number);
    const total = h * 60 + m + appointment.duration;
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  }

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      whileHover={{ y: -1 }}
      transition={{ duration: 0.14 }}
      onClick={onClick}
      style={{
        position: "relative", padding: compact ? "11px 13px 11px 16px" : "12px 14px 12px 18px",
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: 12,
        cursor: "pointer", textAlign: "left",
        boxShadow: "0 1px 2px rgba(15,23,42,0.04)",
        overflow: "hidden",
      }}
    >
      <div style={{
        position: "absolute", left: 0, top: 0, bottom: 0, width: 3,
        background: profColor,
      }} />

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4, fontSize: 11, color: "#475569", fontWeight: 600 }}>
            <Clock size={11} weight="bold" />
            {appointment.startTime} – {endTime()}
            <span style={{ color: "#cbd5e1" }}>·</span>
            <span style={{ color: "#94a3b8", fontWeight: 500 }}>{typeLabel}</span>
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: "#0f172a", marginBottom: 4, lineHeight: 1.3 }}>
            {patientName}
          </div>
          {professional && (
            <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#64748b" }}>
              <Stethoscope size={11} color={profColor} />
              <span>{professional.name}</span>
              {!compact && <span style={{ color: "#cbd5e1" }}>·</span>}
              {!compact && <span style={{ color: "#94a3b8" }}>{professional.specialty}</span>}
            </div>
          )}
          {appointment.notes && (
            <div style={{ marginTop: 6, fontSize: 11, color: "#64748b", fontStyle: "italic" }}>
              “{appointment.notes}”
            </div>
          )}
        </div>

        <span style={{
          display: "inline-flex", alignItems: "center", gap: 4,
          padding: "3px 9px", borderRadius: 20,
          background: s.bg, border: `1px solid ${s.border}`,
          color: s.text, fontSize: 10, fontWeight: 600, whiteSpace: "nowrap", flexShrink: 0,
        }}>
          <div style={{ width: 5, height: 5, borderRadius: "50%", background: s.color }} />
          {s.label}
        </span>
      </div>
    </motion.button>
  );
}

const btnIcon: React.CSSProperties = {
  width: 32, height: 32, borderRadius: 10,
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  display: "flex", alignItems: "center", justifyContent: "center",
  color: "#64748b", cursor: "pointer",
};

const btnPrimary: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 6,
  padding: "10px 18px", borderRadius: 12,
  background: "linear-gradient(135deg, #14b8a6, #0d9488)",
  color: "#ffffff", fontSize: 13, fontWeight: 600, cursor: "pointer",
  border: "1px solid #0d9488",
  boxShadow: "0 6px 18px rgba(13,148,136,0.25)",
  whiteSpace: "nowrap", flexShrink: 0,
};

function toggleBtn(active: boolean): React.CSSProperties {
  return {
    display: "flex", alignItems: "center", gap: 6,
    padding: "7px 12px", borderRadius: 8,
    background: active ? "#f0fdfa" : "transparent",
    border: active ? "1px solid #99f6e4" : "1px solid transparent",
    color: active ? "#0f766e" : "#64748b",
    fontSize: 11.5, fontWeight: active ? 600 : 500,
    cursor: "pointer", whiteSpace: "nowrap",
  };
}
