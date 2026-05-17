"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, PencilSimple, Trash, X, Check, Stethoscope, CalendarBlank, Users } from "@phosphor-icons/react";
import { Nav } from "@/components/Nav";
import { useClinica } from "@/hooks/useClinica";
import { useIsMobile } from "@/hooks/useIsMobile";
import { Professional } from "@/lib/types";

const COLOR_PALETTE = [
  "#0d9488", // teal
  "#3b82f6", // blue
  "#a855f7", // purple
  "#f59e0b", // amber
  "#dc2626", // red
  "#ec4899", // pink
  "#84cc16", // lime
  "#0ea5e9", // sky
  "#f97316", // orange
  "#6366f1", // indigo
];

const EMPTY = { name: "", specialty: "", color: COLOR_PALETTE[0] };

function isoToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function ProfissionaisPage() {
  const { professionals, appointments, addProfessional, updateProfessional, deleteProfessional, loaded } = useClinica();
  const isMobile = useIsMobile();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Professional | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const today = isoToday();

  function openNew() {
    const usedColors = new Set(professionals.map((p) => p.color));
    const firstFree = COLOR_PALETTE.find((c) => !usedColors.has(c)) ?? COLOR_PALETTE[0];
    setEditing(null);
    setForm({ ...EMPTY, color: firstFree });
    setShowForm(true);
  }
  function openEdit(p: Professional) {
    setEditing(p);
    setForm({ name: p.name, specialty: p.specialty, color: p.color });
    setShowForm(true);
  }
  function handleSave() {
    if (!form.name.trim()) return;
    if (editing) updateProfessional(editing.id, form);
    else addProfessional(form);
    setShowForm(false); setForm(EMPTY);
  }

  function profStats(id: string) {
    const profApps = appointments.filter((a) => a.professionalId === id);
    return {
      total: profApps.length,
      today: profApps.filter((a) => a.date === today).length,
      upcoming: profApps.filter((a) => a.date >= today).length,
    };
  }

  if (!loaded) return <div className="bg-clinic" style={{ height: "100vh" }} />;

  return (
    <div className="bg-clinic" style={{ height: "100vh", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <Nav />

      <div style={{
        padding: isMobile ? "14px 14px 0" : "20px 24px 0",
        display: "flex",
        flexDirection: isMobile ? "column" : "row",
        alignItems: isMobile ? "stretch" : "center",
        justifyContent: "space-between",
        gap: isMobile ? 12 : 0,
        flexShrink: 0,
      }}>
        <div>
          <h1 style={{ fontSize: isMobile ? 20 : 22, fontWeight: 700, color: "#0f172a", letterSpacing: "-0.02em" }}>
            Profissionais
          </h1>
          <p style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
            {professionals.length} profissional{professionals.length !== 1 ? "is" : ""} ativo{professionals.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button onClick={openNew} style={{ ...btnPrimary, flex: isMobile ? 1 : "0 0 auto", justifyContent: "center" }}>
          <Plus size={13} weight="bold" />
          Novo profissional
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: isMobile ? "14px 14px 24px" : "20px 24px 28px" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(280px, 1fr))",
          gap: 12,
        }}>
          <AnimatePresence>
            {professionals.map((p) => {
              const stats = profStats(p.id);
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{
                    position: "relative", overflow: "hidden",
                    background: "#ffffff", border: "1px solid #e2e8f0",
                    borderRadius: 14, padding: 16,
                    boxShadow: "0 1px 3px rgba(15,23,42,0.04)",
                  }}
                >
                  <div style={{
                    position: "absolute", left: 0, top: 0, bottom: 0, width: 4,
                    background: p.color,
                  }} />

                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: 1 }}>
                      <div style={{
                        width: 42, height: 42, borderRadius: "50%",
                        background: `${p.color}15`,
                        border: `1.5px solid ${p.color}55`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0,
                      }}>
                        <Stethoscope size={18} weight="duotone" color={p.color} />
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "#0f172a", marginBottom: 2 }}>{p.name}</div>
                        <div style={{ fontSize: 11.5, color: "#64748b" }}>{p.specialty}</div>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 5, flexShrink: 0 }}>
                      {confirmDelete === p.id ? (
                        <>
                          <button onClick={() => { deleteProfessional(p.id); setConfirmDelete(null); }} style={btnIconDanger}>
                            <Check size={12} weight="bold" />
                          </button>
                          <button onClick={() => setConfirmDelete(null)} style={btnIconNeutral}>
                            <X size={12} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => openEdit(p)} style={btnIconNeutral} title="Editar">
                            <PencilSimple size={12} />
                          </button>
                          <button onClick={() => setConfirmDelete(p.id)} style={btnIconNeutral} title="Excluir">
                            <Trash size={12} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <div style={{
                    display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
                    gap: 6, paddingTop: 12, borderTop: "1px solid #f1f5f9",
                  }}>
                    <StatMini icon={CalendarBlank} label="Hoje" value={stats.today} color={p.color} />
                    <StatMini icon={Users} label="Pendentes" value={stats.upcoming} color={p.color} />
                    <StatMini icon={Stethoscope} label="Total" value={stats.total} color={p.color} />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {professionals.length === 0 && (
          <div style={{
            textAlign: "center", padding: "60px 20px",
            border: "1px dashed #e2e8f0", borderRadius: 14,
            color: "#94a3b8", fontSize: 13, background: "#ffffff",
          }}>
            <Stethoscope size={32} weight="duotone" color="#cbd5e1" />
            <div style={{ marginTop: 12 }}>Nenhum profissional cadastrado</div>
            <button onClick={openNew} style={{ ...btnPrimary, marginTop: 16, display: "inline-flex" }}>
              <Plus size={13} weight="bold" /> Cadastrar primeiro
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowForm(false)}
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
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#fff", border: "1px solid #e2e8f0", borderRadius: 18,
                width: "min(460px, calc(100vw - 24px))",
                maxHeight: "calc(100vh - 32px)", overflowY: "auto",
                boxShadow: "0 30px 70px rgba(15,23,42,0.18)",
              }}
            >
              <div style={{ padding: "18px 22px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: "50%",
                    background: `${form.color}15`,
                    border: `1.5px solid ${form.color}55`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <Stethoscope size={16} weight="duotone" color={form.color} />
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>
                    {editing ? "Editar profissional" : "Novo profissional"}
                  </div>
                </div>
                <button onClick={() => setShowForm(false)} style={btnIconNeutral}><X size={13} /></button>
              </div>

              <div style={{ padding: "16px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={lbl}>Nome</label>
                  <input autoFocus placeholder="Dra. Maria Silva" value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })} style={inp} />
                </div>
                <div>
                  <label style={lbl}>Especialidade</label>
                  <input placeholder="Cardiologia, Pediatria..." value={form.specialty}
                    onChange={(e) => setForm({ ...form, specialty: e.target.value })} style={inp} />
                </div>
                <div>
                  <label style={lbl}>Cor de identificação</label>
                  <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 2 }}>
                    {COLOR_PALETTE.map((c) => {
                      const active = form.color === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setForm({ ...form, color: c })}
                          title={c}
                          style={{
                            width: 34, height: 34, borderRadius: 11,
                            background: c,
                            border: active ? "3px solid #ffffff" : "2px solid transparent",
                            outline: active ? `2px solid ${c}` : "1px solid #e2e8f0",
                            cursor: "pointer", flexShrink: 0,
                            transition: "all 0.12s",
                            boxShadow: active ? `0 4px 12px ${c}55` : "none",
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              <div style={{ padding: "0 22px 20px", display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button onClick={() => setShowForm(false)} style={btnSecondary}>Cancelar</button>
                <button onClick={handleSave} style={btnPrimary}>
                  <Check size={13} weight="bold" /> {editing ? "Salvar" : "Cadastrar"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatMini({ icon: Icon, label, value, color }: { icon: typeof Stethoscope; label: string; value: number; color: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 9, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>
        <Icon size={9} color={color} />
        {label}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{value}</div>
    </div>
  );
}

const lbl: React.CSSProperties = {
  fontSize: 10, color: "#64748b",
  textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600,
  marginBottom: 6, display: "block",
};

const inp: React.CSSProperties = {
  width: "100%", padding: "10px 12px",
  background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 9,
  color: "#0f172a", fontSize: 13,
};

const btnPrimary: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 6,
  padding: "9px 18px", borderRadius: 10,
  background: "linear-gradient(135deg, #14b8a6, #0d9488)",
  color: "#ffffff", fontSize: 12.5, fontWeight: 600, cursor: "pointer",
  border: "1px solid #0d9488",
  boxShadow: "0 6px 16px rgba(13,148,136,0.22)",
  whiteSpace: "nowrap", flexShrink: 0,
};

const btnSecondary: React.CSSProperties = {
  background: "#ffffff", color: "#64748b", border: "1px solid #e2e8f0",
  borderRadius: 9, padding: "9px 14px", fontSize: 12.5, cursor: "pointer",
};

const btnIconNeutral: React.CSSProperties = {
  width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
  background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 8,
  cursor: "pointer", color: "#64748b",
};

const btnIconDanger: React.CSSProperties = {
  width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
  background: "#dc2626", border: "none", borderRadius: 8,
  cursor: "pointer", color: "#ffffff",
};
