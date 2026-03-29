import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Dashboard from "./pages/dashboard/Dashboard";
import Login from "./pages/auth/Login";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import UserManagement from "./pages/admin/UserManagement";
// ── Pages à créer plus tard ───────────────────────────────────────────────────
// import UserManagement from "./pages/admin/UserManagement";
// import OffresPage     from "./pages/offres/OffresPage";
// import MargesPage     from "./pages/marges/MargesPage";

// ── Page 403 ──────────────────────────────────────────────────────────────────
function Unauthorized() {
  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      background: "#fff7f0", fontFamily: "'Segoe UI', Arial, sans-serif", gap: 16,
    }}>
      <div style={{
        background: "#FF6600", borderRadius: 6,
        padding: "8px 20px", color: "white", fontWeight: 800, fontSize: 18, letterSpacing: 1,
      }}>
        orange
      </div>
      <div style={{ fontSize: 64, fontWeight: 900, color: "#FF6600", lineHeight: 1 }}>403</div>
      <div style={{ fontSize: 18, fontWeight: 700, color: "#1a1a1a" }}>Accès non autorisé</div>
      <div style={{ fontSize: 13, color: "#999", maxWidth: 320, textAlign: "center" }}>
        Vous n'avez pas les permissions nécessaires pour accéder à cette page.
      </div>
      <a href="/dashboard" style={{
        marginTop: 8, background: "linear-gradient(90deg, #FF6600, #FF8C00)",
        color: "white", textDecoration: "none", borderRadius: 10,
        padding: "10px 24px", fontWeight: 600, fontSize: 13,
        boxShadow: "0 3px 12px rgba(255,102,0,0.25)",
      }}>
        Retour au tableau de bord
      </a>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* ── Racine → login ────────────────────────────────────────── */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* ── Page publique ─────────────────────────────────────────── */}
          <Route path="/login" element={<Login />} />

          {/* ── Dashboard ─────────────────────────────────────────────── */}
          <Route path="/dashboard" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />

          {/* ── Gestion utilisateurs — à décommenter quand la page existe */}
          {/* <Route path="/admin/users" element={
            <PrivateRoute roles={["super_admin", "admin_app", "drh"]}>
              <UserManagement />
            </PrivateRoute>
          } /> */}

          {/* ── Offres B2B — à décommenter quand la page existe ───────── */}
          {/* <Route path="/offres" element={
            <PrivateRoute requireOffre>
              <OffresPage />
            </PrivateRoute>
          } /> */}

          {/* ── Analyse des marges — à décommenter quand la page existe── */}
          {/* <Route path="/marges" element={
            <PrivateRoute requireMarge>
              <MargesPage />
            </PrivateRoute>
          } /> */}

          {/* ── Utilitaires ───────────────────────────────────────────── */}
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* ── 404 → login ───────────────────────────────────────────── */}
          <Route path="*" element={<Navigate to="/login" replace />} />
          <Route path="/admin/users" element={
            <PrivateRoute roles={["admin","admin_app","drh"]}>
              <UserManagement />
            </PrivateRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;