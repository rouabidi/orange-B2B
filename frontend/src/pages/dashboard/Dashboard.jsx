import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

// ── Icônes SVG inline ─────────────────────────────────────────────────────────
const Icon = {
  offre: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
    </svg>
  ),
  marge: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>
    </svg>
  ),
  users: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  catalogue: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="7" height="7"/><rect x="15" y="3" width="7" height="7"/><rect x="15" y="14" width="7" height="7"/><rect x="2" y="14" width="7" height="7"/>
    </svg>
  ),
  ai: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  ),
  logout: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  bell: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  ),
  shield: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF6600" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
};

// ── Labels des rôles (tous les 20 rôles) ──────────────────────────────────────
const ROLE_LABELS = {
  super_admin:            "Super Administrateur",
  directeur_general:      "Directeur Général",
  chef_projet:            "Chef de Projet",
  commercial:             "Commercial B2B",
  avant_vente:            "Avant-Vente",
  responsable_commercial: "Responsable Commercial",
  daf:                    "Directeur Administratif & Financier",
  rssi:                   "RSSI",
  dsi:                    "DSI",
  dpo:                    "DPO",
  drh:                    "DRH",
  responsable_juridique:  "Responsable Juridique",
  admin_reseau:           "Admin Réseau",
  admin_app:              "Admin Application",
  admin_db:               "Admin Base de Données",
  developpeur:            "Développeur",
  testeur:                "Testeur",
  equipe_incidents:       "Équipe Incidents",
  auditeur_org:           "Auditeur Organisationnel",
  auditeur_tech:          "Auditeur Technique",
};

// ── Routes de navigation pour chaque item ────────────────────────────────────
// key "dashboard" → reste sur /dashboard
// key "users"     → navigue vers /admin/users
// les autres → à implémenter plus tard
const NAV_ROUTES = {
  dashboard:  "/dashboard",
  offres:     "/offres",
  catalogue:  "/catalogue",
  marges:     "/marges",
  ia:         "/ia",
  users:      "/admin/users",   // ← lien vers la page gestion utilisateurs
};

const STATS = [
  { label: "Offres générées",    value: "—", sub: "ce mois",         color: "#FF6600", icon: "offre"  },
  { label: "Marge moyenne",      value: "—", sub: "sur offres",      color: "#43A047", icon: "marge"  },
  { label: "Clients actifs",     value: "—", sub: "en portefeuille", color: "#1E88E5", icon: "users"  },
  { label: "Simulations IA",     value: "—", sub: "en attente",      color: "#8E24AA", icon: "ai"     },
];

const NAV_ITEMS = [
  { key: "dashboard",  label: "Tableau de bord",    icon: "marge"     },
  { key: "offres",     label: "Offres B2B",          icon: "offre"     },
  { key: "catalogue",  label: "Catalogue Services",  icon: "catalogue" },
  { key: "marges",     label: "Analyse des marges",  icon: "marge"     },
  { key: "ia",         label: "Recommandations IA",  icon: "ai"        },
  { key: "users",      label: "Utilisateurs",        icon: "users"     },
];

export default function Dashboard() {
  const { user, logout, canGenerateOffre, canViewMarge, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [activeNav, setActiveNav]     = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const roleLabel = ROLE_LABELS[user?.role] ?? user?.role;
  const initials  = `${user?.prenom?.[0] ?? ""}${user?.nom?.[0] ?? ""}`.toUpperCase();

  // ── Gestion du clic sur un item de navigation ─────────────────────────────
  // Si l'item a une route dédiée (ex: /admin/users) → navigate()
  // Sinon → met à jour l'état local activeNav (page en cours de construction)
  const handleNavClick = (itemKey) => {
    const route = NAV_ROUTES[itemKey];
    if (route && route !== "/dashboard") {
      navigate(route);          // ← redirige vers la vraie page
    } else {
      setActiveNav(itemKey);    // ← reste sur le dashboard
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      fontFamily: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
      background: "#f5f5f5",
    }}>

      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside style={{
        width: sidebarOpen ? 240 : 64,
        minHeight: "100vh",
        background: "white",
        borderRight: "1px solid #f0e8e0",
        display: "flex",
        flexDirection: "column",
        transition: "width 0.25s cubic-bezier(.4,0,.2,1)",
        overflow: "hidden",
        flexShrink: 0,
        boxShadow: "2px 0 12px rgba(255,102,0,0.06)",
        position: "relative",
        zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{
          padding: sidebarOpen ? "24px 20px 20px" : "24px 12px 20px",
          borderBottom: "1px solid #fdf0e8",
          display: "flex", alignItems: "center", gap: 10,
        }}>
          <div style={{
            background: "#FF6600", borderRadius: 6,
            width: 36, height: 36,
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0, fontWeight: 800, color: "white", fontSize: 15,
          }}>O</div>
          {sidebarOpen && (
            <div>
              <div style={{ fontWeight: 800, color: "#FF6600", fontSize: 17 }}>orange</div>
              <div style={{ fontSize: 10, color: "#aaa", letterSpacing: "0.08em", textTransform: "uppercase" }}>B2B Platform</div>
            </div>
          )}
        </div>

        {/* Nav items */}
        <nav style={{ flex: 1, padding: "12px 0" }}>
          {NAV_ITEMS.filter(item => item.key !== "users" || isAdmin()).map(item => {
            const active = activeNav === item.key;
            return (
              <button
                key={item.key}
                // ↓ ICI le changement : handleNavClick au lieu de setActiveNav
                onClick={() => handleNavClick(item.key)}
                style={{
                  width: "100%", display: "flex", alignItems: "center",
                  gap: 12, padding: sidebarOpen ? "11px 20px" : "11px 0",
                  justifyContent: sidebarOpen ? "flex-start" : "center",
                  background: active ? "#fff7f0" : "none",
                  border: "none",
                  borderLeft: active ? "3px solid #FF6600" : "3px solid transparent",
                  color: active ? "#FF6600" : "#666",
                  cursor: "pointer",
                  fontSize: 13.5, fontWeight: active ? 600 : 400,
                  transition: "all 0.15s",
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = "#fdf8f5"; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = "none"; }}
              >
                <span style={{ flexShrink: 0 }}>{Icon[item.icon]}</span>
                {sidebarOpen && item.label}
              </button>
            );
          })}
        </nav>

        {/* Collapse button */}
        <button
          onClick={() => setSidebarOpen(v => !v)}
          style={{
            margin: "0 12px 12px", background: "#fff7f0",
            border: "1px solid #ffe0c8", borderRadius: 8,
            padding: "8px", cursor: "pointer", color: "#FF6600",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12,
          }}
        >
          {sidebarOpen ? "◀ Réduire" : "▶"}
        </button>
      </aside>

      {/* ── Main content ──────────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

        {/* Top bar */}
        <header style={{
          background: "white", borderBottom: "1px solid #f0e8e0",
          padding: "0 28px", height: 60,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexShrink: 0,
        }}>
          <div>
            <span style={{ fontWeight: 700, fontSize: 16, color: "#1a1a1a" }}>Tableau de bord</span>
            <span style={{ color: "#ccc", margin: "0 8px" }}>/</span>
            <span style={{ color: "#888", fontSize: 13 }}>
              {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button style={{ background: "none", border: "none", cursor: "pointer", color: "#999", padding: 6, borderRadius: 8, display: "flex", alignItems: "center" }}>
              {Icon.bell}
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 36, height: 36,
                background: "linear-gradient(135deg, #FF6600, #FF9933)",
                borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "white", fontWeight: 700, fontSize: 13,
              }}>
                {initials}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a", lineHeight: 1.3 }}>
                  {user?.prenom} {user?.nom}
                </div>
                <div style={{ fontSize: 11, color: "#FF6600", fontWeight: 500 }}>{roleLabel}</div>
              </div>
            </div>
            <button
              onClick={logout}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                background: "none", border: "1.5px solid #e8e8e8",
                borderRadius: 8, padding: "7px 12px",
                cursor: "pointer", color: "#888", fontSize: 12, fontWeight: 600,
                transition: "all 0.15s",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#FF6600"; e.currentTarget.style.color = "#FF6600"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#e8e8e8"; e.currentTarget.style.color = "#888"; }}
            >
              {Icon.logout} Déconnexion
            </button>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: "28px", overflow: "auto" }}>

          {/* Welcome banner */}
          <div style={{
            background: "linear-gradient(135deg, #FF6600 0%, #FF9933 100%)",
            borderRadius: 16, padding: "28px 32px", marginBottom: 28,
            display: "flex", alignItems: "center", justifyContent: "space-between",
            boxShadow: "0 4px 24px rgba(255,102,0,0.2)",
          }}>
            <div>
              <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 13, marginBottom: 4 }}>Bonjour</div>
              <h1 style={{ color: "white", fontSize: 24, fontWeight: 800, margin: 0 }}>
                {user?.prenom} {user?.nom}
              </h1>
              <div style={{
                marginTop: 8, display: "inline-flex", alignItems: "center",
                gap: 5, background: "rgba(255,255,255,0.2)",
                borderRadius: 20, padding: "4px 12px",
              }}>
                {Icon.shield}
                <span style={{ color: "white", fontSize: 12, fontWeight: 600 }}>{roleLabel}</span>
              </div>
            </div>
            <div style={{ fontSize: 64, opacity: 0.15, fontWeight: 900, color: "white", userSelect: "none" }}>
              B2B
            </div>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16, marginBottom: 28,
          }}>
            {STATS.map((s, i) => (
              <div key={i} style={{
                background: "white", borderRadius: 12, padding: "20px 22px",
                boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderTop: `3px solid ${s.color}`,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 12, color: "#999", marginBottom: 6, fontWeight: 500 }}>{s.label}</div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: "#1a1a1a", lineHeight: 1 }}>{s.value}</div>
                    <div style={{ fontSize: 11, color: "#bbb", marginTop: 4 }}>{s.sub}</div>
                  </div>
                  <div style={{ width: 40, height: 40, background: `${s.color}15`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", color: s.color }}>
                    {Icon[s.icon]}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Actions rapides */}
          <div style={{ background: "white", borderRadius: 12, padding: "24px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: "#1a1a1a", marginBottom: 16 }}>Actions rapides</div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {canGenerateOffre() && (
                <button onClick={() => navigate("/offres")} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  background: "linear-gradient(90deg,#FF6600,#FF8C00)",
                  color: "white", border: "none", borderRadius: 10,
                  padding: "12px 20px", cursor: "pointer", fontWeight: 600, fontSize: 13,
                  boxShadow: "0 3px 12px rgba(255,102,0,0.25)", fontFamily: "inherit",
                }}>
                  {Icon.offre} Nouvelle offre B2B
                </button>
              )}
              {canViewMarge() && (
                <button onClick={() => navigate("/marges")} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  background: "white", color: "#43A047",
                  border: "1.5px solid #43A047", borderRadius: 10,
                  padding: "12px 20px", cursor: "pointer", fontWeight: 600, fontSize: 13,
                  fontFamily: "inherit",
                }}>
                  {Icon.marge} Analyse des marges
                </button>
              )}
              {isAdmin() && (
                <button onClick={() => navigate("/admin/users")} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  background: "white", color: "#1E88E5",
                  border: "1.5px solid #1E88E5", borderRadius: 10,
                  padding: "12px 20px", cursor: "pointer", fontWeight: 600, fontSize: 13,
                  fontFamily: "inherit",
                }}>
                  {Icon.users} Gérer les utilisateurs
                </button>
              )}
              <button style={{
                display: "flex", alignItems: "center", gap: 8,
                background: "white", color: "#8E24AA",
                border: "1.5px solid #8E24AA", borderRadius: 10,
                padding: "12px 20px", cursor: "pointer", fontWeight: 600, fontSize: 13,
                fontFamily: "inherit",
              }}>
                {Icon.ai} Recommandations IA
              </button>
            </div>
          </div>

          {/* Info compte */}
          <div style={{
            background: "#fffaf7", border: "1px solid #ffe0c8",
            borderRadius: 12, padding: "16px 20px",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            {Icon.shield}
            <span style={{ fontSize: 12, color: "#888" }}>
              Connecté en tant que <strong style={{ color: "#FF6600" }}>{user?.email}</strong>
              {" — "}Session sécurisée Orange B2B Platform
            </span>
          </div>
        </main>
      </div>

       <style>{`* { box-sizing: border-box; } button { font-family: inherit; }`}</style>
    </div>
  );
}