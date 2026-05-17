"use client";

import { useState, useEffect } from "react";
import {
  DndContext, DragOverlay, MouseSensor, TouchSensor,
  useSensor, useSensors, useDraggable, useDroppable, pointerWithin,
  type DragStartEvent, type DragEndEvent,
} from "@dnd-kit/core";
import { Clock, Stethoscope } from "@phosphor-icons/react";
import { Appointment, Professional, Patient, STATUS_META, APPOINTMENT_TYPES } from "@/lib/types";

const START_HOUR = 8;
const END_HOUR = 20;
const SLOT_PX = 46;
const SLOTS_PER_HOUR = 2;
const TOTAL_SLOTS = (END_HOUR - START_HOUR) * SLOTS_PER_HOUR;
const TOTAL_HEIGHT = TOTAL_SLOTS * SLOT_PX;

function timeToMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function minToTime(min: number) {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

function minToTop(min: number) {
  return ((min - START_HOUR * 60) / 30) * SLOT_PX;
}

function nowMinutes() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

interface Props {
  appointments: Appointment[];
  professionals: Professional[];
  patients: Patient[];
  date: string;
  onEdit: (a: Appointment) => void;
  onCreate: (data: { date: string; startTime: string; professionalId: string }) => void;
  onReschedule: (id: string, data: { startTime: string; professionalId: string }) => void;
}

export function MultiProView({ appointments, professionals, patients, date, onEdit, onCreate, onReschedule }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [now, setNow] = useState(nowMinutes());

  useEffect(() => {
    const id = setInterval(() => setNow(nowMinutes()), 30_000);
    return () => clearInterval(id);
  }, []);

  const isToday = date === isoFromDate(new Date());
  const showNowLine = isToday && now >= START_HOUR * 60 && now <= END_HOUR * 60;

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
  );

  function handleDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
  }

  function handleDragEnd(e: DragEndEvent) {
    setActiveId(null);
    if (!e.over) return;
    const overId = String(e.over.id);
    // overId format: "drop-{profId}-{slotIndex}"
    if (!overId.startsWith("drop-")) return;
    const parts = overId.slice(5).split("-");
    const slotIndex = Number(parts[parts.length - 1]);
    const profId = parts.slice(0, -1).join("-");
    const newMin = START_HOUR * 60 + slotIndex * 30;
    onReschedule(String(e.active.id), {
      startTime: minToTime(newMin),
      professionalId: profId,
    });
  }

  const activeApp = activeId ? appointments.find((a) => a.id === activeId) ?? null : null;
  const activePatient = activeApp ? patients.find((p) => p.id === activeApp.patientId) : undefined;
  const activeProf = activeApp ? professionals.find((p) => p.id === activeApp.professionalId) : undefined;

  return (
    <DndContext sensors={sensors} collisionDetection={pointerWithin} onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={() => setActiveId(null)}>
      <div style={{
        display: "grid",
        gridTemplateColumns: `64px repeat(${professionals.length}, minmax(180px, 1fr))`,
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: 14,
        overflow: "hidden",
        boxShadow: "0 1px 3px rgba(15,23,42,0.04)",
      }}>
        {/* Empty corner */}
        <div style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", borderRight: "1px solid #e2e8f0" }} />

        {/* Professional headers */}
        {professionals.map((prof) => {
          const count = appointments.filter((a) => a.professionalId === prof.id).length;
          return (
            <div key={prof.id} style={{
              padding: "12px 14px",
              background: "#f8fafc",
              borderBottom: "1px solid #e2e8f0",
              borderRight: "1px solid #e2e8f0",
              display: "flex", alignItems: "center", gap: 10,
            }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: prof.color, flexShrink: 0 }} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {prof.name}
                </div>
                <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 1 }}>{prof.specialty} · {count}</div>
              </div>
            </div>
          );
        })}

        {/* Time column */}
        <div style={{ position: "relative", height: TOTAL_HEIGHT, borderRight: "1px solid #e2e8f0", background: "#f8fafc" }}>
          {Array.from({ length: END_HOUR - START_HOUR }).map((_, i) => {
            const hour = START_HOUR + i;
            return (
              <div key={hour} style={{
                position: "absolute",
                top: i * SLOT_PX * SLOTS_PER_HOUR - 6,
                left: 0, right: 0,
                fontSize: 10, color: "#94a3b8", fontWeight: 600,
                textAlign: "right", paddingRight: 8,
              }}>
                {String(hour).padStart(2, "0")}:00
              </div>
            );
          })}
        </div>

        {/* Professional columns */}
        {professionals.map((prof) => {
          const profAppointments = appointments.filter((a) => a.professionalId === prof.id);
          return (
            <ProColumn
              key={prof.id}
              prof={prof}
              appointments={profAppointments}
              patients={patients}
              date={date}
              activeId={activeId}
              onEdit={onEdit}
              onCreate={onCreate}
              showNowLine={showNowLine}
              now={now}
            />
          );
        })}
      </div>

      <DragOverlay dropAnimation={null}>
        {activeApp && (
          <AppointmentBlockView appointment={activeApp} patientName={activePatient?.name ?? ""} prof={activeProf} dragging />
        )}
      </DragOverlay>
    </DndContext>
  );
}

function ProColumn({ prof, appointments, patients, date, activeId, onEdit, onCreate, showNowLine, now }: {
  prof: Professional;
  appointments: Appointment[];
  patients: Patient[];
  date: string;
  activeId: string | null;
  onEdit: (a: Appointment) => void;
  onCreate: (data: { date: string; startTime: string; professionalId: string }) => void;
  showNowLine: boolean;
  now: number;
}) {
  return (
    <div style={{
      position: "relative",
      height: TOTAL_HEIGHT,
      borderRight: "1px solid #e2e8f0",
      background: `linear-gradient(180deg, ${prof.color}05 0%, transparent 100%)`,
    }}>
      {/* Hour grid lines */}
      {Array.from({ length: END_HOUR - START_HOUR }).map((_, i) => (
        <div key={i} style={{
          position: "absolute", top: i * SLOT_PX * SLOTS_PER_HOUR,
          left: 0, right: 0, height: 1,
          background: "#e2e8f0",
        }} />
      ))}
      {/* Half-hour dashed lines */}
      {Array.from({ length: END_HOUR - START_HOUR }).map((_, i) => (
        <div key={i} style={{
          position: "absolute", top: i * SLOT_PX * SLOTS_PER_HOUR + SLOT_PX,
          left: 0, right: 0, height: 1,
          background: "#f1f5f9",
        }} />
      ))}

      {/* Droppable slots — invisible overlays */}
      {Array.from({ length: TOTAL_SLOTS }).map((_, i) => (
        <DroppableSlot
          key={i}
          slotIndex={i}
          profId={prof.id}
          date={date}
          onCreate={onCreate}
          empty={!appointments.some((a) => {
            const start = timeToMin(a.startTime) - START_HOUR * 60;
            const end = start + a.duration;
            return start <= i * 30 && end > i * 30;
          })}
        />
      ))}

      {/* Now line */}
      {showNowLine && (
        <div style={{
          position: "absolute", top: minToTop(now),
          left: 0, right: 0, zIndex: 5,
          display: "flex", alignItems: "center", pointerEvents: "none",
        }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: "#dc2626", flexShrink: 0, marginLeft: -4,
            boxShadow: "0 0 0 3px rgba(220,38,38,0.18)",
          }} />
          <div style={{ flex: 1, height: 1.5, background: "#dc2626" }} />
        </div>
      )}

      {/* Appointment blocks */}
      {appointments.map((a) => {
        const patient = patients.find((p) => p.id === a.patientId);
        const isDragging = activeId === a.id;
        return (
          <DraggableAppointment
            key={a.id}
            appointment={a}
            patientName={patient?.name ?? "—"}
            prof={prof}
            isDragging={isDragging}
            onClick={() => onEdit(a)}
          />
        );
      })}
    </div>
  );
}

function DroppableSlot({ slotIndex, profId, date, onCreate, empty }: {
  slotIndex: number; profId: string; date: string;
  onCreate: (data: { date: string; startTime: string; professionalId: string }) => void;
  empty: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `drop-${profId}-${slotIndex}` });
  return (
    <div
      ref={setNodeRef}
      onClick={() => empty && onCreate({ date, startTime: minToTime(START_HOUR * 60 + slotIndex * 30), professionalId: profId })}
      style={{
        position: "absolute",
        top: slotIndex * SLOT_PX,
        left: 0, right: 0,
        height: SLOT_PX,
        background: isOver ? "rgba(20,184,166,0.10)" : "transparent",
        border: isOver ? "1.5px dashed #14b8a6" : "none",
        cursor: empty ? "pointer" : "default",
        zIndex: 1,
        transition: "background 0.12s",
      }}
    />
  );
}

function DraggableAppointment({ appointment, patientName, prof, isDragging, onClick }: {
  appointment: Appointment;
  patientName: string;
  prof: Professional;
  isDragging: boolean;
  onClick: () => void;
}) {
  const { setNodeRef, attributes, listeners } = useDraggable({ id: appointment.id });
  const startMin = timeToMin(appointment.startTime);
  const top = minToTop(startMin);
  const height = (appointment.duration / 30) * SLOT_PX - 4;

  return (
    <div
      ref={setNodeRef}
      style={{
        position: "absolute",
        top: top + 2, left: 4, right: 4,
        height,
        zIndex: isDragging ? 0 : 3,
        opacity: isDragging ? 0.3 : 1,
        touchAction: "manipulation",
      }}
      onClick={(e) => { if (!isDragging) onClick(); }}
      {...attributes}
      {...listeners}
    >
      <AppointmentBlockView appointment={appointment} patientName={patientName} prof={prof} />
    </div>
  );
}

function AppointmentBlockView({ appointment, patientName, prof, dragging = false }: {
  appointment: Appointment;
  patientName: string;
  prof?: Professional;
  dragging?: boolean;
}) {
  const s = STATUS_META[appointment.status];
  const typeLabel = APPOINTMENT_TYPES.find((t) => t.id === appointment.type)?.label ?? "";
  const color = prof?.color ?? "#0d9488";

  function endTime() {
    const t = timeToMin(appointment.startTime) + appointment.duration;
    return minToTime(t);
  }

  const tall = appointment.duration >= 45;

  return (
    <div style={{
      height: "100%",
      borderRadius: 8,
      background: dragging ? "#ffffff" : `linear-gradient(135deg, ${color}11, ${color}06)`,
      border: `1px solid ${color}55`,
      borderLeft: `3px solid ${color}`,
      padding: "6px 8px",
      cursor: "grab",
      userSelect: "none",
      overflow: "hidden",
      display: "flex", flexDirection: "column", justifyContent: "space-between",
      boxShadow: dragging ? "0 18px 44px rgba(15,23,42,0.18)" : "none",
      transform: dragging ? "rotate(1.5deg)" : undefined,
    }}>
      <div style={{ minHeight: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 9.5, fontWeight: 600, color: "#475569", marginBottom: 2 }}>
          <Clock size={9} weight="bold" />
          {appointment.startTime}–{endTime()}
        </div>
        <div style={{ fontSize: 12, fontWeight: 600, color: "#0f172a", lineHeight: 1.25, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: tall ? "normal" : "nowrap", display: tall ? "-webkit-box" : "block", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
          {patientName}
        </div>
        {tall && typeLabel && (
          <div style={{ fontSize: 10, color: "#64748b", marginTop: 2 }}>{typeLabel}</div>
        )}
      </div>
      {tall && (
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 3,
          padding: "2px 6px", borderRadius: 8,
          background: s.bg, border: `1px solid ${s.border}`,
          color: s.text, fontSize: 9, fontWeight: 600,
          alignSelf: "flex-start",
        }}>
          <div style={{ width: 4, height: 4, borderRadius: "50%", background: s.color }} />
          {s.label}
        </div>
      )}
    </div>
  );
}

function isoFromDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
