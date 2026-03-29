import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { authService } from "../../services/api";

// ── Appels API utilisateurs ───────────────────────────────────────────────────
const userApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ""))
    ).toString();
    return authService._request(`/users${qs ? "?" + qs : ""}`);
  },
  create: (data) =>
    authService._request("/users", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) =>
    authService._request(`/users/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  toggle: (id) =>
    authService._request(`/users/${id}/toggle`, { method: "PATCH" }),
  remove: (id) =>
    authService._request(`/users/${id}`, { method: "DELETE" }),
};

const ROLE_OPTIONS = [
  { value: "",           label: "Tous les rôles" },
  { value: "admin",      label: "Administrateur" },
  { value: "commercial", label: "Commercial" },
  { value: "daf",        label: "DAF" },
];

const ROLE_LABEL = {
  admin:      "Administrateur",
  commercial: "Commercial",
  daf:        "DAF",
};

const ROLE_COLOR = {
  admin:      "#FF6600",
  commercial: "#1E88E5",
  daf:        "#43A047",
  default:    "#888",
};
const getRoleColor = (role) => ROLE_COLOR[role] || ROLE_COLOR.default;

// ── Icônes ────────────────────────────────────────────────────────────────────
const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);
const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

// ── Composant Modale Formulaire ───────────────────────────────────────────────
function UserModal({ user, onClose, onSave }) {
  const isEdit = !!user?.id;
  const [form, setForm] = useState({
    nom:       user?.nom       || "",
    prenom:    user?.prenom    || "",
    email:     user?.email     || "",
    password:  "",
    role:      user?.role      || "commercial",
    direction: user?.direction || "",
    agence:    user?.agence    || "",
    telephone: user?.telephone || "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.nom || !form.prenom || !form.email || (!isEdit && !form.password)) {
      setError("Tous les champs obligatoires doivent être remplis.");
      return;
    }
    setLoading(true);
    try {
      const payload = { ...form };
      if (isEdit && !payload.password) delete payload.password;
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message || "Erreur lors de la sauvegarde");
    } finally {
      setLoading(false);
    }
  };

  const inp = {
    width: "100%", padding: "9px 12px",
    border: "1.5px solid #e8e8e8", borderRadius: 8,
    fontSize: 13, fontFamily: "inherit",
    background: "#fafafa", color: "#1a1a1a",
    outline: "none", boxSizing: "border-box",
  };
  const lbl = { display: "block", fontSize: 12, fontWeight: 600, color: "#555", marginBottom: 5 };

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(0,0,0,0.35)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 20,
    }}>
      <div style={{
        background: "white", borderRadius: 16, width: "100%", maxWidth: 520,
        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
        maxHeight: "90vh", overflowY: "auto",
      }}>
        {/* Header */}
        <div style={{
          padding: "20px 24px 16px", borderBottom: "1px solid #f0e8e0",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#1a1a1a" }}>
              {isEdit ? "Modifier l'utilisateur" : "Nouvel utilisateur"}
            </div>
            <div style={{ fontSize: 12, color: "#999", marginTop: 2 }}>
              {isEdit ? `Édition de ${user.prenom} ${user.nom}` : "Créer un compte sur la plateforme"}
            </div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#aaa", padding: 4 }}>
            <CloseIcon />
          </button>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} style={{ padding: "20px 24px" }}>
          {error && (
            <div style={{
              background: "#fff5f5", border: "1px solid #ffd0d0",
              borderRadius: 8, padding: "10px 14px", marginBottom: 16,
              fontSize: 12.5, color: "#e53935",
            }}>
              {error}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
            <div>
              <label style={lbl}>Prénom *</label>
              <input style={inp} value={form.prenom} onChange={set("prenom")} placeholder="Karim"/>
            </div>
            <div>
              <label style={lbl}>Nom *</label>
              <input style={inp} value={form.nom} onChange={set("nom")} placeholder="Mansour"/>
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={lbl}>Adresse e-mail *</label>
            <input style={inp} type="email" value={form.email} onChange={set("email")} placeholder="k.mansour@orange.tn"/>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={lbl}>{isEdit ? "Nouveau mot de passe (laisser vide pour ne pas changer)" : "Mot de passe *"}</label>
            <input style={inp} type="password" value={form.password} onChange={set("password")} placeholder={isEdit ? "••••••••" : "Minimum 8 caractères"}/>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={lbl}>Rôle *</label>
            <select style={{ ...inp, cursor: "pointer" }} value={form.role} onChange={set("role")}>
              {ROLE_OPTIONS.filter((r) => r.value).map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
            <div>
              <label style={lbl}>Direction</label>
              <input style={inp} value={form.direction} onChange={set("direction")} placeholder="Dir. Commerciale B2B"/>
            </div>
            <div>
              <label style={lbl}>Agence</label>
              <input style={inp} value={form.agence} onChange={set("agence")} placeholder="Tunis, Sfax..."/>
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={lbl}>Téléphone</label>
            <input style={inp} value={form.telephone} onChange={set("telephone")} placeholder="+216 XX XXX XXX"/>
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button type="button" onClick={onClose} style={{
              padding: "10px 20px", border: "1.5px solid #e8e8e8",
              borderRadius: 8, background: "none", cursor: "pointer",
              fontSize: 13, color: "#666", fontFamily: "inherit",
            }}>
              Annuler
            </button>
            <button type="submit" disabled={loading} style={{
              padding: "10px 24px",
              background: loading ? "#ffb380" : "linear-gradient(90deg,#FF6600,#FF8C00)",
              color: "white", border: "none", borderRadius: 8,
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: 13, fontWeight: 700, fontFamily: "inherit",
            }}>
              {loading ? "Sauvegarde…" : isEdit ? "Enregistrer" : "Créer le compte"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Composant principal UserManagement ───────────────────────────────────────
export default function UserManagement() {
  const { user: me } = useAuth();

  const [users, setUsers]               = useState([]);
  const [total, setTotal]               = useState(0);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState("");
  const [roleFilter, setRoleFilter]     = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [modal, setModal]               = useState(null);
  const [toDelete, setToDelete]         = useState(null);
  const [toast, setToast]               = useState(null);

  // ── Injection CSS (évite le bug removeChild causé par <style> dans le JSX) ──
  useEffect(() => {
    const id = "um-styles";
    if (document.getElementById(id)) return;
    const el = document.createElement("style");
    el.id = id;
    el.textContent = `
      @keyframes slideIn {
        from { opacity: 0; transform: translateX(20px); }
        to   { opacity: 1; transform: translateX(0); }
      }
    `;
    document.head.appendChild(el);
    return () => { document.getElementById(id)?.remove(); };
  }, []);

  // ── Charger les utilisateurs ──────────────────────────────────────────────
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await userApi.list({ search, role: roleFilter, is_active: statusFilter });
      setUsers(data.users);
      setTotal(data.total);
    } catch (err) {
      showToast(err.message || "Erreur de chargement", "error");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    const t = setTimeout(fetchUsers, 300);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  // ── Toast ─────────────────────────────────────────────────────────────────
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── CRUD ──────────────────────────────────────────────────────────────────
  const handleSave = async (formData) => {
    if (modal.mode === "create") {
      await userApi.create(formData);
      showToast("Utilisateur créé avec succès");
    } else {
      await userApi.update(modal.user.id, formData);
      showToast("Utilisateur modifié avec succès");
    }
    fetchUsers();
  };

  const handleToggle = async (u) => {
    try {
      await userApi.toggle(u.id);
      showToast(`${u.prenom} ${u.nom} ${u.is_active ? "désactivé" : "activé"}`);
      fetchUsers();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleDelete = async () => {
    try {
      await userApi.remove(toDelete.id);
      showToast(`${toDelete.prenom} ${toDelete.nom} supprimé`);
      setToDelete(null);
      fetchUsers();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const inputStyle = {
    padding: "8px 12px", border: "1.5px solid #e8e8e8",
    borderRadius: 8, fontSize: 13, fontFamily: "inherit",
    background: "white", color: "#1a1a1a", outline: "none",
  };

  return (
    <div style={{ padding: "28px", fontFamily: "'Segoe UI','Helvetica Neue',Arial,sans-serif", boxSizing: "border-box" }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 20, right: 20, zIndex: 2000,
          background: toast.type === "error" ? "#e53935" : "#43A047",
          color: "white", borderRadius: 10, padding: "12px 20px",
          fontSize: 13, fontWeight: 600,
          boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
          animation: "slideIn .2s ease",
        }}>
          {toast.msg}
        </div>
      )}

      {/* Modale formulaire */}
      {modal && (
        <UserModal
          user={modal.user || null}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {/* Modale confirmation suppression */}
      {toDelete && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 1000,
          background: "rgba(0,0,0,0.35)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{
            background: "white", borderRadius: 14, padding: "28px 32px",
            maxWidth: 380, textAlign: "center",
            boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
          }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>⚠️</div>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>
              Supprimer ce compte ?
            </div>
            <div style={{ fontSize: 13, color: "#888", marginBottom: 20 }}>
              {toDelete.prenom} {toDelete.nom} ({toDelete.email}) sera supprimé définitivement.
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button onClick={() => setToDelete(null)} style={{
                padding: "9px 20px", border: "1.5px solid #e8e8e8",
                borderRadius: 8, background: "none", cursor: "pointer",
                fontSize: 13, fontFamily: "inherit",
              }}>Annuler</button>
              <button onClick={handleDelete} style={{
                padding: "9px 20px", background: "#e53935",
                color: "white", border: "none", borderRadius: 8,
                cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit",
              }}>Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* En-tête */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#1a1a1a", margin: 0 }}>
            Gestion des utilisateurs
          </h1>
          <div style={{ fontSize: 13, color: "#999", marginTop: 4 }}>
            {total} compte{total > 1 ? "s" : ""} enregistré{total > 1 ? "s" : ""}
          </div>
        </div>
        <button
          onClick={() => setModal({ mode: "create" })}
          style={{
            display: "flex", alignItems: "center", gap: 7,
            background: "linear-gradient(90deg,#FF6600,#FF8C00)",
            color: "white", border: "none", borderRadius: 10,
            padding: "11px 20px", cursor: "pointer",
            fontSize: 13, fontWeight: 700, fontFamily: "inherit",
            boxShadow: "0 3px 12px rgba(255,102,0,0.25)",
          }}
        >
          <PlusIcon /> Nouvel utilisateur
        </button>
      </div>

      {/* Filtres */}
      <div style={{
        background: "white", borderRadius: 12, padding: "16px 20px",
        marginBottom: 20, display: "flex", gap: 12, flexWrap: "wrap",
        boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
      }}>
        <div style={{ position: "relative", flex: "1 1 220px" }}>
          <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#aaa" }}>
            <SearchIcon />
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher nom ou email…"
            style={{ ...inputStyle, paddingLeft: 34, width: "100%", boxSizing: "border-box" }}
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          style={{ ...inputStyle, flex: "1 1 180px", cursor: "pointer" }}
        >
          {ROLE_OPTIONS.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ ...inputStyle, flex: "1 1 140px", cursor: "pointer" }}
        >
          <option value="">Tous les statuts</option>
          <option value="true">Actifs</option>
          <option value="false">Inactifs</option>
        </select>
      </div>

      {/* Tableau */}
      <div style={{
        background: "white", borderRadius: 12,
        boxShadow: "0 1px 6px rgba(0,0,0,0.06)", overflow: "hidden",
      }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: "#aaa", fontSize: 14 }}>
            Chargement…
          </div>
        ) : users.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "#aaa", fontSize: 14 }}>
            Aucun utilisateur trouvé
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #f0e8e0" }}>
                {["Utilisateur", "Rôle", "Agence", "Dernier login", "Statut", "Actions"].map((h) => (
                  <th key={h} style={{
                    padding: "12px 16px", textAlign: "left",
                    fontSize: 12, fontWeight: 600, color: "#999",
                    letterSpacing: "0.04em", textTransform: "uppercase",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr
                  key={u.id}
                  style={{ borderBottom: "1px solid #fafafa", opacity: u.is_active ? 1 : 0.55, transition: "background 0.1s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#fffaf7")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  {/* Utilisateur */}
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: "50%",
                        background: `${getRoleColor(u.role)}22`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontWeight: 700, fontSize: 13, color: getRoleColor(u.role), flexShrink: 0,
                      }}>
                        {u.prenom?.[0]}{u.nom?.[0]}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a1a" }}>
                          {u.prenom} {u.nom}
                          {u.id === me?.id && (
                            <span style={{
                              marginLeft: 6, fontSize: 10,
                              background: "#FF660022", color: "#FF6600",
                              borderRadius: 4, padding: "1px 5px",
                            }}>vous</span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: "#999" }}>{u.email}</div>
                      </div>
                    </div>
                  </td>

                  {/* Rôle */}
                  <td style={{ padding: "14px 16px" }}>
                    <span style={{
                      background: `${getRoleColor(u.role)}18`, color: getRoleColor(u.role),
                      borderRadius: 6, padding: "3px 10px", fontSize: 12, fontWeight: 600,
                    }}>
                      {ROLE_LABEL[u.role] || u.role}
                    </span>
                  </td>

                  {/* Agence */}
                  <td style={{ padding: "14px 16px", fontSize: 13, color: "#666" }}>
                    {u.agence || "—"}
                  </td>

                  {/* Dernier login */}
                  <td style={{ padding: "14px 16px", fontSize: 12, color: "#999" }}>
                    {u.last_login
                      ? new Date(u.last_login).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })
                      : "Jamais connecté"}
                  </td>

                  {/* Statut */}
                  <td style={{ padding: "14px 16px" }}>
                    <button
                      onClick={() => handleToggle(u)}
                      disabled={u.id === me?.id}
                      title={u.id === me?.id ? "Vous ne pouvez pas modifier votre propre statut" : ""}
                      style={{
                        background: u.is_active ? "#E8F5E9" : "#FFEBEE",
                        color: u.is_active ? "#2E7D32" : "#C62828",
                        border: "none", borderRadius: 6,
                        padding: "4px 12px", fontSize: 12, fontWeight: 600,
                        cursor: u.id === me?.id ? "not-allowed" : "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      {u.is_active ? "Actif" : "Inactif"}
                    </button>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        onClick={() => setModal({ mode: "edit", user: u })}
                        style={{
                          display: "flex", alignItems: "center", gap: 5,
                          padding: "6px 12px", border: "1.5px solid #e8e8e8",
                          borderRadius: 7, background: "none", cursor: "pointer",
                          fontSize: 12, color: "#555", fontFamily: "inherit", transition: "all 0.15s",
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#FF6600"; e.currentTarget.style.color = "#FF6600"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e8e8e8"; e.currentTarget.style.color = "#555"; }}
                      >
                        <EditIcon /> Modifier
                      </button>
                      {u.id !== me?.id && (
                        <button
                          onClick={() => setToDelete(u)}
                          style={{
                            display: "flex", alignItems: "center", gap: 5,
                            padding: "6px 12px", border: "1.5px solid #ffd0d0",
                            borderRadius: 7, background: "none", cursor: "pointer",
                            fontSize: 12, color: "#e53935", fontFamily: "inherit", transition: "all 0.15s",
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = "#fff5f5"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = "none"; }}
                        >
                          <TrashIcon /> Supprimer
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}