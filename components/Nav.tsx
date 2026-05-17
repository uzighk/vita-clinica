"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarBlank, Users, Heartbeat, Stethoscope, ArrowsClockwise } from "@phosphor-icons/react";
import { useClinica } from "@/hooks/useClinica";
import { useIsMobile } from "@/hooks/useIsMobile";

const nav = [
  { href: "/", label: "Agenda", icon: CalendarBlank, match: (p: string) => p === "/" },
  { href: "/pacientes", label: "Pacientes", icon: Users, match: (p: string) => p.startsWith("/pacientes") },
  { href: "/profissionais", label: "Profissionais", icon: Stethoscope, match: (p: string) => p.startsWith("/profissionais") },
];

export function Nav() {
  const pathname = usePathname();
  const { resetData } = useClinica();
  const isMobile = useIsMobile();

  return (
    <header style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      gap: 10, padding: isMobile ? "10px 14px" : "14px 22px", flexShrink: 0,
      background: "rgba(255,255,255,0.92)",
      backdropFilter: "blur(24px) saturate(160%)",
      WebkitBackdropFilter: "blur(24px) saturate(160%)",
      borderBottom: "1px solid #e2e8f0",
    }}>
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", flexShrink: 0 }}>
        <div style={{
          width: isMobile ? 32 : 34, height: isMobile ? 32 : 34, borderRadius: 11,
          background: "linear-gradient(135deg, #14b8a6, #0d9488)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 6px 16px rgba(13,148,136,0.25)",
        }}>
          <Heartbeat size={17} weight="duotone" color="#ffffff" />
        </div>
        {!isMobile ? (
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", letterSpacing: "-0.01em" }}>Vita</div>
            <div style={{ fontSize: 10, color: "#64748b", marginTop: 1, whiteSpace: "nowrap" }}>Agendamentos para clínicas</div>
          </div>
        ) : (
          <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", letterSpacing: "-0.01em" }}>Vita</div>
        )}
      </Link>

      <nav style={{ display: "flex", gap: 4, alignItems: "center" }}>
        {nav.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <Link
              key={href} href={href}
              title={label}
              style={{
                display: "flex", alignItems: "center", gap: isMobile ? 0 : 7,
                padding: isMobile ? "8px 11px" : "8px 14px", borderRadius: 11,
                background: active ? "#f0fdfa" : "transparent",
                border: active ? "1px solid #99f6e4" : "1px solid transparent",
                color: active ? "#0f766e" : "#64748b",
                fontSize: 12.5, fontWeight: active ? 600 : 500,
                textDecoration: "none", whiteSpace: "nowrap",
              }}
            >
              <Icon size={14} weight={active ? "duotone" : "regular"} color={active ? "#0d9488" : "#64748b"} />
              {!isMobile && label}
              {isMobile && active && <span style={{ marginLeft: 6 }}>{label}</span>}
            </Link>
          );
        })}
        <button
          onClick={() => { if (confirm("Resetar todos os dados (pacientes, profissionais, agendamentos)?")) resetData(); }}
          title="Resetar dados"
          style={{
            marginLeft: 6, width: 32, height: 32, borderRadius: 10,
            background: "#ffffff", border: "1px solid #e2e8f0",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#64748b", cursor: "pointer", flexShrink: 0,
          }}
        >
          <ArrowsClockwise size={12} />
        </button>
      </nav>
    </header>
  );
}
