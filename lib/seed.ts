import { Patient, Professional, Appointment } from "./types";

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const SEED_PROFESSIONALS: Professional[] = [
  { id: "p1", name: "Dra. Larissa Andrade", specialty: "Clínica geral", color: "#0d9488" },
  { id: "p2", name: "Dr. Rodrigo Mendes",   specialty: "Cardiologia",   color: "#3b82f6" },
  { id: "p3", name: "Dra. Camila Souza",    specialty: "Dermatologia",  color: "#a855f7" },
  { id: "p4", name: "Dr. Vinícius Lima",    specialty: "Ortopedia",     color: "#f59e0b" },
];

export const SEED_PATIENTS: Patient[] = [
  { id: "pt1", name: "Ana Souza",       phone: "(11) 99234-5678", email: "ana@email.com",     birthDate: "1985-04-12", notes: "Hipertensa", createdAt: Date.now() - 1000 * 60 * 60 * 24 * 30 },
  { id: "pt2", name: "Carlos Mendes",   phone: "(21) 98765-4321", email: "carlos@email.com",  birthDate: "1972-11-03", notes: "Alergia a dipirona", createdAt: Date.now() - 1000 * 60 * 60 * 24 * 60 },
  { id: "pt3", name: "Fernanda Lima",   phone: "(31) 97654-3210", email: "fernanda@email.com", birthDate: "1990-08-25", notes: "", createdAt: Date.now() - 1000 * 60 * 60 * 24 * 10 },
  { id: "pt4", name: "Roberto Alves",   phone: "(41) 96543-2109", email: "roberto@email.com",  birthDate: "1968-02-17", notes: "Diabético tipo 2", createdAt: Date.now() - 1000 * 60 * 60 * 24 * 90 },
  { id: "pt5", name: "Juliana Costa",   phone: "(51) 95432-1098", email: "juliana@email.com",  birthDate: "1995-06-30", notes: "", createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5 },
  { id: "pt6", name: "Marcos Oliveira", phone: "(11) 94321-0987", email: "marcos@email.com",   birthDate: "1980-09-14", notes: "Acompanhamento pós-cirúrgico", createdAt: Date.now() - 1000 * 60 * 60 * 24 * 20 },
  { id: "pt7", name: "Beatriz Rocha",   phone: "(21) 93210-9876", email: "beatriz@email.com",  birthDate: "2001-12-05", notes: "", createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3 },
];

const T = todayISO();

export const SEED_APPOINTMENTS: Appointment[] = [
  { id: "a1", patientId: "pt1", professionalId: "p1", date: T, startTime: "08:30", duration: 30, type: "consulta",     status: "confirmado", notes: "Retorno pressão arterial", createdAt: Date.now() - 86400000 },
  { id: "a2", patientId: "pt2", professionalId: "p2", date: T, startTime: "09:00", duration: 60, type: "consulta",     status: "agendado",   notes: "", createdAt: Date.now() - 86400000 },
  { id: "a3", patientId: "pt3", professionalId: "p3", date: T, startTime: "10:00", duration: 45, type: "procedimento", status: "confirmado", notes: "Aplicação de toxina", createdAt: Date.now() - 86400000 },
  { id: "a4", patientId: "pt4", professionalId: "p1", date: T, startTime: "11:00", duration: 30, type: "retorno",      status: "agendado",   notes: "", createdAt: Date.now() - 86400000 },
  { id: "a5", patientId: "pt5", professionalId: "p4", date: T, startTime: "14:00", duration: 60, type: "consulta",     status: "agendado",   notes: "Dor no joelho", createdAt: Date.now() - 86400000 },
  { id: "a6", patientId: "pt6", professionalId: "p2", date: T, startTime: "15:30", duration: 30, type: "retorno",      status: "agendado",   notes: "", createdAt: Date.now() - 86400000 },
  { id: "a7", patientId: "pt7", professionalId: "p3", date: T, startTime: "16:30", duration: 30, type: "consulta",     status: "agendado",   notes: "Primeira consulta", createdAt: Date.now() - 86400000 },
];
