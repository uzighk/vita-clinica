"use client";

import { useState, useEffect, useCallback } from "react";
import { Patient, Professional, Appointment, AppointmentStatus } from "@/lib/types";
import { SEED_PATIENTS, SEED_PROFESSIONALS, SEED_APPOINTMENTS } from "@/lib/seed";

const K_PATIENTS = "vita_patients";
const K_PROFS = "vita_professionals";
const K_APPS = "vita_appointments";

function load<T>(k: string, fb: T): T {
  if (typeof window === "undefined") return fb;
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; }
}

function save(k: string, v: unknown) {
  if (typeof window === "undefined") return;
  localStorage.setItem(k, JSON.stringify(v));
  window.dispatchEvent(new CustomEvent("vita:change", { detail: k }));
}

function uid() { return Math.random().toString(36).slice(2, 10); }

export function useClinica() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(() => {
    setPatients(load(K_PATIENTS, []));
    setProfessionals(load(K_PROFS, []));
    setAppointments(load(K_APPS, []));
  }, []);

  useEffect(() => {
    if (!localStorage.getItem(K_PATIENTS)) save(K_PATIENTS, SEED_PATIENTS);
    if (!localStorage.getItem(K_PROFS)) save(K_PROFS, SEED_PROFESSIONALS);
    if (!localStorage.getItem(K_APPS)) save(K_APPS, SEED_APPOINTMENTS);
    refresh();
    setLoaded(true);

    const onChange = () => refresh();
    window.addEventListener("vita:change", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("vita:change", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [refresh]);

  function commitPatients(next: Patient[]) { save(K_PATIENTS, next); setPatients(next); }
  function commitApps(next: Appointment[]) { save(K_APPS, next); setAppointments(next); }
  function commitProfs(next: Professional[]) { save(K_PROFS, next); setProfessionals(next); }

  function addProfessional(data: Omit<Professional, "id">) {
    const p: Professional = { ...data, id: uid() };
    commitProfs([...professionals, p]);
    return p;
  }
  function updateProfessional(id: string, data: Partial<Professional>) {
    commitProfs(professionals.map((p) => p.id === id ? { ...p, ...data } : p));
  }
  function deleteProfessional(id: string) {
    commitProfs(professionals.filter((p) => p.id !== id));
  }

  function addPatient(data: Omit<Patient, "id" | "createdAt">) {
    const p: Patient = { ...data, id: uid(), createdAt: Date.now() };
    commitPatients([p, ...patients]);
    return p;
  }
  function updatePatient(id: string, data: Partial<Patient>) {
    commitPatients(patients.map((p) => p.id === id ? { ...p, ...data } : p));
  }
  function deletePatient(id: string) {
    commitPatients(patients.filter((p) => p.id !== id));
  }

  function addAppointment(data: Omit<Appointment, "id" | "createdAt">) {
    const a: Appointment = { ...data, id: uid(), createdAt: Date.now() };
    commitApps([...appointments, a]);
    return a;
  }
  function updateAppointment(id: string, data: Partial<Appointment>) {
    commitApps(appointments.map((a) => a.id === id ? { ...a, ...data } : a));
  }
  function deleteAppointment(id: string) {
    commitApps(appointments.filter((a) => a.id !== id));
  }
  function setAppointmentStatus(id: string, status: AppointmentStatus) {
    updateAppointment(id, { status });
  }

  function resetData() {
    commitPatients(SEED_PATIENTS);
    save(K_PROFS, SEED_PROFESSIONALS); setProfessionals(SEED_PROFESSIONALS);
    commitApps(SEED_APPOINTMENTS);
  }

  return {
    patients, professionals, appointments, loaded,
    addPatient, updatePatient, deletePatient,
    addProfessional, updateProfessional, deleteProfessional,
    addAppointment, updateAppointment, deleteAppointment, setAppointmentStatus,
    resetData,
  };
}
