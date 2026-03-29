import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authService } from "../services/api";

// ── Création du contexte ──────────────────────────────────────────────────────
const AuthContext = createContext(null);

// ── Provider — entoure toute l'application ───────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // ── Au démarrage — restaurer la session depuis sessionStorage ──────────────
  useEffect(() => {
    const token       = sessionStorage.getItem("access_token");
    const storedUser  = sessionStorage.getItem("user");

    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
        setLoading(false);
      } catch {
        sessionStorage.clear();
        setLoading(false);
      }
    } else if (token) {
      authService
        .getMe()
        .then((userData) => {
          setUser(userData);
          sessionStorage.setItem("user", JSON.stringify(userData));
        })
        .catch(() => {
          sessionStorage.removeItem("access_token");
          sessionStorage.removeItem("refresh_token");
          sessionStorage.removeItem("user");
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const data = await authService.login(email, password);
    setUser(data.user);
    return data;
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  // ── Helpers rôles ─────────────────────────────────────────────────────────
  const hasRole = useCallback(
    (roles) => {
      if (!user) return false;
      const allowed = Array.isArray(roles) ? roles : [roles];
      return allowed.includes(user.role);
    },
    [user]
  );

  // Seul l'admin gère la plateforme
  const isAdmin = useCallback(
    () => hasRole(["admin"]),
    [hasRole]
  );

  // Commercial + Admin peuvent créer des offres
  const canGenerateOffre = useCallback(
    () => hasRole(["commercial", "admin"]),
    [hasRole]
  );

  // DAF + Commercial + Admin peuvent voir les marges
  const canViewMarge = useCallback(
    () => hasRole(["daf", "commercial", "admin"]),
    [hasRole]
  );

  // Commercial + DAF + Admin peuvent valider des offres
  const canValidateOffre = useCallback(
    () => hasRole(["commercial", "daf", "admin"]),
    [hasRole]
  );

  // ── Valeur exposée ────────────────────────────────────────────────────────
  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
    hasRole,
    isAdmin,
    canGenerateOffre,
    canViewMarge,
    canValidateOffre,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// ── Hook personnalisé ─────────────────────────────────────────────────────────
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return context;
};