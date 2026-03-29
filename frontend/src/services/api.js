const BASE_URL = "/api";

const getToken   = () => sessionStorage.getItem("access_token");
const setToken   = (t) => sessionStorage.setItem("access_token", t);
const setRefresh = (t) => sessionStorage.setItem("refresh_token", t);
const clearAll   = () => {
  sessionStorage.removeItem("access_token");
  sessionStorage.removeItem("refresh_token");
  sessionStorage.removeItem("user");
};

const _request = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };
  const response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers, credentials: "include" });
  if (response.status === 401) { clearAll(); window.location.href = "/login"; return; }
  if (response.status === 423) { const d = await response.json(); throw new Error(d.detail || "Compte verrouillé"); }
  if (response.status === 403) { const d = await response.json(); throw new Error(d.detail || "Accès refusé"); }
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || "Erreur serveur");
  return data;
};

export const authService = {
  _request,
  login: async (email, password) => {
    const data = await _request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    if (data) { setToken(data.access_token); setRefresh(data.refresh_token); sessionStorage.setItem("user", JSON.stringify(data.user)); }
    return data;
  },
  getMe: () => _request("/auth/me"),
  logout: async () => { await _request("/auth/logout", { method: "POST" }); clearAll(); window.location.href = "/login"; },
  isAuthenticated: () => !!getToken(),
  getCurrentUser: () => { const u = sessionStorage.getItem("user"); return u ? JSON.parse(u) : null; },
  hasRole: (roles) => { const u = authService.getCurrentUser(); if (!u) return false; return (Array.isArray(roles) ? roles : [roles]).includes(u.role); },
  canGenerateOffre: () => authService.hasRole(["commercial","avant_vente","responsable_commercial","super_admin"]),
  canViewMarge: () => authService.hasRole(["daf","directeur_general","responsable_commercial","chef_projet","super_admin","auditeur_org","auditeur_tech"]),
};

export const FAMILLES_SERVICE = { data_mobile:"Data Mobile", data_fixe:"Data Fixe / Fibre", microsoft:"Microsoft 365", voip:"VoIP", firewall:"Firewall", wifi_manage:"WiFi Managé", cloud:"Cloud", autre:"Autre" };
export const SECTEURS_CLIENT = { banque:"Banque", medical:"Médical", industrie:"Industrie", education:"Éducation", retail:"Retail", telecom:"Télécom", administration:"Administration", autre:"Autre" };