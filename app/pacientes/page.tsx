"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, MagnifyingGlass, PencilSimple, Trash, X, Envelope, Phone, Cake, ChatText, Check, CaretRight } from "@phosphor-icons/react";
import { Nav } from "@/components/Nav";
import { useClinica } from "@/hooks/useClinica";
import { useIsMobile } from "@/hooks/useIsMobile";
import { Patient } from "@/lib/types";

const EMPTY = { name: "", phone: "", email: "", birthDate: "", notes: "" };

const AVATAR_COLORS = [
  { bg: "#ccfbf1", color: "#0d9488" },
  { bg: "#dbeafe", color: "#2563eb" },
  { bg: "#f3e8ff", color: "#9333ea" },
  { bg: "#fef3c7", color: "#d97706" },
  { bg: "#fecaca", color: "#dc2626" },
];

function ageFromBirth(iso: string) {
  if (!iso) return null;
  const b = new Date(iso);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
  return age;
}

export default function PacientesPage() {
  const router = useRouter();
  const { patients, appointments, addPatient, updatePatient, deletePatient, loaded } = useClinica();
  const isMobile = useIsMobile();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const filtered = patients.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase())
  );

  function openNew() { setEditing(null); setForm(EMPTY); setShowForm(true); }
  function openEdit(p: Patient) {
    setEditing(p);
    setForm({ name: p.name, phone: p.phone, email: p.email, birthDate: p.birthDate, notes: p.notes });
    setShowForm(true);
  }

  function handleSave() {
    if (!form.name.trim()) return;
    if (editing) updatePatient(editing.id, form);
    else addPatient(form);
    setShowForm(false); setForm(EMPTY);
  }

  function patientAppointmentCount(id: string) {
    return appointments.filter((a) => a.patientId === id).length;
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
            Pacientes
          </h1>
          <p style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
            {patients.length} paciente{patients.length !== 1 ? "s" : ""} cadastrado{patients.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button onClick={openNew} style={btnPrimary}>
          <Plus size={13} weight="bold" />
          {isMobile ? "Novo" : "Novo paciente"}
        </button>
      </div>

      <div style={{ padding: isMobile ? "12px 14px 0" : "16px 24px 0", flexShrink: 0 }}>
        <div style={{ position: "relative", maxWidth: isMobile ? "100%" : 380 }}>
          <MagnifyingGlass size={13} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder={isMobile ? "Buscar..." : "Buscar por nome, telefone ou email"}
            style={{
              width: "100%", background: "#ffffff", border: "1px solid #e2e8f0",
              borderRadius: 10, padding: "9px 12px 9px 36px", color: "#0f172a", fontSize: 13,
            }}
          />
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: isMobile ? "14px 14px 24px" : "16px 24px 28px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <AnimatePresence>
            {filtered.map((p, i) => {
              const av = AVATAR_COLORS[i % AVATAR_COLORS.length];
              const age = ageFromBirth(p.birthDate);
              const apptCount = patientAppointmentCount(p.id);
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  onClick={() => router.push(`/pacientes/${p.id}`)}
                  whileHover={{ y: -1 }}
                  transition={{ duration: 0.12 }}
                  style={{
                    background: "#ffffff", border: "1px solid #e2e8f0",
                    borderRadius: 12, padding: isMobile ? "14px" : "13px 16px",
                    boxShadow: "0 1px 2px rgba(15,23,42,0.03)",
                    display: "flex",
                    flexDirection: isMobile ? "column" : "row",
                    alignItems: isMobile ? "stretch" : "center",
                    gap: isMobile ? 10 : 16,
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, minWidth: 0 }}>
                    <div style={{
                      width: 38, height: 38, borderRadius: "50%",
                      background: av.bg, flexShrink: 0,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 14, fontWeight: 700, color: av.color,
                    }}>
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#0f172a", marginBottom: 2 }}>{p.name}</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, fontSize: 11, color: "#64748b" }}>
                        {age !== null && <span style={{ display: "flex", alignItems: "center", gap: 3 }}><Cake size={10} /> {age} anos</span>}
                        {p.phone && <span style={{ display: "flex", alignItems: "center", gap: 3 }}><Phone size={10} /> {p.phone}</span>}
                        {!isMobile && p.email && <span style={{ display: "flex", alignItems: "center", gap: 3 }}><Envelope size={10} /> {p.email}</span>}
                      </div>
                      {p.notes && (
                        <div style={{ display: "flex", alignItems: "flex-start", gap: 4, marginTop: 5, fontSize: 11, color: "#94a3b8" }}>
                          <ChatText size={10} style={{ marginTop: 2, flexShrink: 0 }} /> <span>{p.notes}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{
                    display: "flex", alignItems: "center", gap: 8,
                    justifyContent: isMobile ? "space-between" : "flex-end",
                    paddingTop: isMobile ? 8 : 0,
                    borderTop: isMobile ? "1px solid #f1f5f9" : "none",
                  }}>
                    <div style={{
                      padding: "3px 9px", borderRadius: 20,
                      background: "#f0fdfa", border: "1px solid #99f6e4",
                      fontSize: 10, fontWeight: 600, color: "#0f766e",
                      whiteSpace: "nowrap",
                    }}>
                      {apptCount} consulta{apptCount !== 1 ? "s" : ""}
                    </div>

                    <div style={{ display: "flex", gap: 5 }} onClick={(e) => e.stopPropagation()}>
                      {confirmDelete === p.id ? (
                        <>
                          <button onClick={(e) => { e.stopPropagation(); deletePatient(p.id); setConfirmDelete(null); }} style={btnIconDanger}>
                            <Check size={12} weight="bold" />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); setConfirmDelete(null); }} style={btnIconNeutral}>
                            <X size={12} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={(e) => { e.stopPropagation(); openEdit(p); }} style={btnIconNeutral}>
                            <PencilSimple size={12} />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); setConfirmDelete(p.id); }} style={btnIconNeutral}>
                            <Trash size={12} />
                          </button>
                          {!isMobile && <CaretRight size={12} color="#cbd5e1" style={{ marginLeft: 4 }} />}
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "48px 0", color: "#cbd5e1", fontSize: 13 }}>
              Nenhum paciente encontrado
            </div>
          )}
        </div>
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
                <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>
                  {editing ? "Editar paciente" : "Novo paciente"}
                </div>
                <button onClick={() => setShowForm(false)} style={btnIconNeutral}><X size={13} /></button>
              </div>

              <div style={{ padding: "16px 22px", display: "flex", flexDirection: "column", gap: 12 }}>
                <input autoFocus placeholder="Nome completo *" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} style={inp} />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <input placeholder="Telefone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={inp} />
                  <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={inp} />
                </div>
                <input type="date" placeholder="Data de nascimento" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} style={inp} />
                <textarea placeholder="Observações (alergias, condições, etc.)" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} style={{ ...inp, resize: "none", lineHeight: 1.5 }} />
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
